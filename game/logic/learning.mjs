import { CORNER_CELLS, RING_CELLS, countDigits, validateSolvedGrid } from './rules.mjs';
import {VideoProof,validVideoProof} from './video-proof.mjs';

// Independent copy of proposed fixture002. Never uses the live question's solution.
export const LEARNING_GRID = Object.freeze([
  [8,9,6,5,1,7,4,3,2], [7,4,1,2,3,8,6,5,9], [2,5,3,4,9,6,8,7,1],
  [9,1,8,3,6,4,7,2,5], [3,2,5,8,7,1,9,4,6], [4,6,7,9,5,2,1,8,3],
  [5,8,4,6,2,9,3,1,7], [6,7,2,1,8,3,5,9,4], [1,3,9,7,4,5,2,6,8],
].map(Object.freeze));
export const BLANKS = Object.freeze([[4,0],[3,4],[7,7]].map(Object.freeze));
export const UNITS = Object.freeze([
  Array.from({length:9}, (_,r) => [r,0]),
  Array.from({length:9}, (_,c) => [3,c]),
  Array.from({length:9}, (_,i) => [6+Math.floor(i/3),6+i%3]),
].map(unit => Object.freeze(unit.map(Object.freeze))));
export const LINE_IDS = Object.freeze(['r0','r1','r7','r8','c0','c1','c7','c8']);
export const BOX_IDS = Object.freeze([0,1,2,3,5,6,7,8]);
export const STRIPS = Object.freeze(['top','bottom','left','right']);
export const key = (r,c) => `${r},${c}`;
export const COUNT_KEYS = Object.freeze([...CORNER_CELLS, ...RING_CELLS].filter(([r,c]) => LEARNING_GRID[r][c] === 9).map(([r,c]) => key(r,c)));
export const PREDICTED_COUNT = countDigits(LEARNING_GRID, RING_CELLS)[2];
const values = BLANKS.map(([r,c]) => LEARNING_GRID[r][c]);
const emptyProof = () => ({ step:0, lines:[], boxes:[], removed:[] });
const initial = () => ({ version:1, view:'learn', status:'in-progress', step:0, filled:[null,null,null], selected:false, marks:[], prediction:null, proof:emptyProof() });
const uniqueSubset = (list, allowed) => Array.isArray(list) && list.length <= allowed.length && new Set(list).size === list.length && list.every(v => allowed.includes(v));
export const stripAt = (r,c) => r < 2 ? 'top' : r > 6 ? 'bottom' : c < 2 ? 'left' : c > 6 ? 'right' : null;
export const trainingValid = validateSolvedGrid(LEARNING_GRID).ok && UNITS.every((unit,i) => unit.filter(([r,c]) => BLANKS.some(([a,b]) => a === r && b === c)).length === 1 && unit.some(([r,c]) => r === BLANKS[i][0] && c === BLANKS[i][1]));

function validSaved(s) {
  if (!s || s.version !== 1 || !['learn','main','proof'].includes(s.view) || !['in-progress','completed','skipped'].includes(s.status) || !Number.isInteger(s.step) || s.step < 0 || s.step > 5 || !Array.isArray(s.filled) || s.filled.length !== 3 || !s.filled.every((v,i) => v === null || v === values[i]) || typeof s.selected !== 'boolean' || !uniqueSubset(s.marks,COUNT_KEYS) || !(s.prediction === null || Number.isInteger(s.prediction) && s.prediction >= 0 && s.prediction <= 4)) return false;
  if (s.filled.some((v,i) => i < Math.min(s.step,3) && v !== values[i] || i > s.step && v !== null)) return false;
  if (s.step < 3 && s.marks.length || s.step < 4 && s.prediction !== null || s.step >= 4 && s.marks.length !== COUNT_KEYS.length || s.step === 5 && s.prediction !== PREDICTED_COUNT) return false;
  if (s.view === 'learn' && (s.status !== 'in-progress' || s.step === 5) || s.view !== 'learn' && s.status === 'in-progress' || s.status === 'completed' && s.step !== 5) return false;
  const p = s.proof;
  return p && Number.isInteger(p.step) && p.step >= 0 && p.step <= 3 && uniqueSubset(p.lines,LINE_IDS) && uniqueSubset(p.boxes,BOX_IDS) && uniqueSubset(p.removed,STRIPS) &&
    (p.step === 0 ? p.boxes.length === 0 && p.removed.length === 0 : p.lines.length === 8) &&
    (p.step < 2 ? p.removed.length === 0 : p.boxes.length === 8) && (p.step !== 3 || p.removed.length === 4);
}

/** Educational state only. It cannot return a game result or change puzzle answers. */
export class LearningFlow {
  constructor(saved = null, legacy = false, videoLesson = false) {
    this.videoLesson = videoLesson || saved?.version === 2;
    const videoSaved = this.videoLesson && saved?.version===2 && validVideoProof(saved.proof,LEARNING_GRID) && validSaved({...saved,version:1,proof:emptyProof()});
    this.data = videoSaved || validSaved(saved) ? structuredClone(saved) : initial();
    if (legacy) { this.data.view = 'main'; this.data.status = 'skipped'; }
    if(this.videoLesson){this.data.version=2;this.data.proof=new VideoProof(LEARNING_GRID,videoSaved?saved.proof:null).snapshot();this.data.lessonComplete=videoSaved&&saved.lessonComplete===true;this.data.proofRequired=videoSaved&&saved.proofRequired===true;}
  }
  get view() { return this.data.view; }
  get ready() {
    const s = this.data;
    if (s.view === 'learn') return s.step < 3 ? s.filled[s.step] === values[s.step] : s.step === 3 ? s.marks.length === COUNT_KEYS.length : s.step === 4 && s.prediction === PREDICTED_COUNT;
    if (s.view === 'proof') return this.videoLesson ? new VideoProof(LEARNING_GRID,s.proof).ready : s.proof.step === 0 ? s.proof.lines.length === 8 : s.proof.step === 1 ? s.proof.boxes.length === 8 : s.proof.step === 2 && s.proof.removed.length === 4;
    return false;
  }
  snapshot() { return structuredClone(this.data); }
  counts() {
    const selected = new Set(this.data.marks);
    return { corner: CORNER_CELLS.filter(([r,c]) => selected.has(key(r,c))).length, ring: RING_CELLS.filter(([r,c]) => selected.has(key(r,c))).length };
  }
  act(action, value) {
    const s = this.data, p = s.proof;
    const no = (reason = 'inactive', extra = {}) => ({ changed:false, ok:false, reason, ...extra });
    const yes = () => ({ changed:true, ok:true });
    if(this.videoLesson){
      if(action==='skip'&&s.view==='learn'&&!s.lessonComplete)return no();
      if(action==='proof-back'&&s.view==='proof'&&s.proofRequired)return no();
      if(action==='replay'&&s.view==='main'){this.data={...initial(),version:2,proof:structuredClone(p),lessonComplete:s.lessonComplete,proofRequired:false};return yes();}
      if(action==='proof-open'&&s.view==='main'){s.view='proof';s.proofRequired=false;if(p.step===8)s.proof=new VideoProof(LEARNING_GRID).snapshot();return yes();}
      if(s.view==='proof'&&action!=='proof-back'){
        if(action==='proof-reset'){s.proof=new VideoProof(LEARNING_GRID).snapshot();return yes();}
        const flow=new VideoProof(LEARNING_GRID,p),result=flow.act(action,value);s.proof=flow.snapshot();
        if(s.proof.step===8){s.lessonComplete=true;s.proofRequired=false;s.view='main';}
        return result;
      }
    }
    if (action === 'replay' && s.view === 'main') { this.data = { ...initial(), proof:structuredClone(p) }; return yes(); }
    if (action === 'proof-open' && s.view === 'main') { s.view = 'proof'; return yes(); }
    if (action === 'proof-back' && s.view === 'proof') { s.view = 'main'; return yes(); }
    if (action === 'skip' && s.view === 'learn') { s.status = 'skipped'; s.view = 'main'; return yes(); }
    if (action === 'advance' && this.ready) {
      if (s.view === 'learn') {
        s.step++; s.selected = false;
        if (s.step === 5) { s.status = 'completed'; s.view = 'main'; if(this.videoLesson&&!s.lessonComplete){s.view='proof';s.proofRequired=true;s.proof=new VideoProof(LEARNING_GRID).snapshot();} }
      } else p.step++;
      return yes();
    }
    if (s.view === 'learn') {
      if (action === 'select' && s.step < 3 && s.filled[s.step] === null) { s.selected = true; return yes(); }
      if (action === 'digit' && s.step < 3 && s.filled[s.step] === null) {
        if (!s.selected) return no('select');
        if (!Number.isInteger(value) || value < 1 || value > 9) return no('digit');
        const unit = UNITS[s.step], target = BLANKS[s.step];
        const duplicates = unit.filter(([r,c]) => (r !== target[0] || c !== target[1]) && LEARNING_GRID[r][c] === value);
        if (duplicates.length) return no('duplicate', { duplicates, value });
        // In each teaching unit exactly one digit is absent; do not rely on a UI answer key.
        const present = new Set(unit.filter(([r,c]) => r !== target[0] || c !== target[1]).map(([r,c]) => LEARNING_GRID[r][c]));
        if (present.size !== 8 || present.has(value)) return no('unit');
        s.filled[s.step] = value; return yes();
      }
      if (action === 'mark' && s.step === 3) {
        if (!COUNT_KEYS.includes(value)) return no('other-digit', { cell:value });
        s.marks = s.marks.includes(value) ? s.marks.filter(k => k !== value) : [...s.marks,value];
        return yes();
      }
      if (action === 'predict' && s.step === 4 && Number.isInteger(value) && value >= 0 && value <= 4) {
        s.prediction = value; return { changed:true, ok:value === PREDICTED_COUNT, reason:value === PREDICTED_COUNT ? null : 'prediction' };
      }
    }
    if (s.view === 'proof') {
      if (action === 'proof-reset') { s.proof = emptyProof(); return yes(); }
      const toggle = (field, allowed) => {
        if (!allowed.includes(value)) return no('region');
        p[field] = p[field].includes(value) ? p[field].filter(k => k !== value) : [...p[field],value]; return yes();
      };
      if (action === 'proof-line' && p.step === 0) return toggle('lines',LINE_IDS);
      if (action === 'proof-box' && p.step === 1) return toggle('boxes',BOX_IDS);
      if (action === 'proof-remove' && p.step === 2 && STRIPS.includes(value) && !p.removed.includes(value)) { p.removed.push(value); return yes(); }
    }
    return no();
  }
  weights(kind) {
    const p = this.data.proof;
    return Array.from({length:9}, (_,r) => Array.from({length:9}, (_,c) => {
      const raw = kind === 'lines' ? Number(p.lines.includes(`r${r}`)) + Number(p.lines.includes(`c${c}`)) : Number(p.boxes.includes(Math.floor(r/3)*3+Math.floor(c/3)));
      return raw - Number(p.removed.includes(stripAt(r,c)));
    }));
  }
}
