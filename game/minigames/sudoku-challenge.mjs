import {validateSolvedGrid,CORNER_CELLS,RING_CELLS,countDigits} from '../logic/rules.mjs';
export const CHALLENGE_VERSION='ring-remaining-count/1';
export const SUDOKU_CHALLENGE={
 puzzleId:'kanghee-ring-challenge-001',rulesVersion:CHALLENGE_VERSION,
 provenance:'Provisional CP13 challenge. Independent valid grid 37 from locally verified 1000-grid corpus; not team-final content.',
 solution:[[7,1,4,3,8,2,5,9,6],[8,6,9,4,5,7,1,2,3],[5,3,2,9,1,6,4,7,8],[4,7,8,2,6,9,3,1,5],[6,2,1,5,4,3,9,8,7],[3,9,5,1,7,8,2,6,4],[2,5,6,8,3,1,7,4,9],[1,8,3,7,9,4,6,5,2],[9,4,7,6,2,5,8,3,1]],
 revealed:[[2,2],[5,6],[2,6],[2,5]],
 questions:[{id:'total-nine',scope:'total',digits:[9]},{id:'remaining-two',scope:'hidden',digits:[2]},{id:'remaining-one-three',scope:'hidden',digits:[1,3]}]
};
export function validateChallengePuzzle(p){
 if(!p||p.rulesVersion!==CHALLENGE_VERSION||typeof p.puzzleId!=='string'||!validateSolvedGrid(p.solution).ok||!Array.isArray(p.revealed)||!Array.isArray(p.questions)||!p.questions.length)return {ok:false};
 const ring=RING_CELLS.map(c=>c.join(',')),shown=p.revealed.map(c=>Array.isArray(c)?c.join(','):'invalid');
 if(new Set(shown).size!==shown.length||shown.some(c=>!ring.includes(c))||new Set(p.questions.map(q=>q.id)).size!==p.questions.length)return {ok:false};
 const corner=countDigits(p.solution,CORNER_CELLS),all=countDigits(p.solution,RING_CELLS),visible=countDigits(p.solution,p.revealed),expected={};
 if(Object.keys(all).some(d=>all[d]!==corner[d]))return {ok:false};
 for(const q of p.questions){if(!/^[a-z-]+$/.test(q.id)||!['total','hidden'].includes(q.scope)||!Array.isArray(q.digits)||q.digits.length<1||q.digits.length>2||new Set(q.digits).size!==q.digits.length||q.digits.some(d=>!Number.isInteger(d)||d<1||d>9))return {ok:false};expected[q.id]=q.digits.reduce((n,d)=>n+corner[d]-(q.scope==='hidden'?visible[d]:0),0);}
 return {ok:true,expected};
}
export function evaluateSudokuChallenge(p,selection){
 const checked=validateChallengePuzzle(p);if(!checked.ok||!Array.isArray(selection))return {ok:false,solved:false};const answers={};
 for(const entry of selection){if(typeof entry!=='string')return {ok:false,solved:false};const [id,raw,...extra]=entry.split(':'),q=p.questions.find(q=>q.id===id);if(!q||extra.length||Object.hasOwn(answers,id)||!/^[0-8]$/.test(raw)||Number(raw)>q.digits.length*4)return {ok:false,solved:false};answers[id]=Number(raw);}
 return {ok:true,solved:p.questions.every(q=>answers[q.id]===checked.expected[q.id]),answers};
}
export const sudokuChallengeAdapter={moduleId:'kanghee-sudoku',version:CHALLENGE_VERSION,evaluate:evaluateSudokuChallenge,evidence:selection=>({counts:Object.fromEntries(selection.map(s=>{const[k,v]=s.split(':');return [k,Number(v)];}))}),selection:e=>e?.counts&&typeof e.counts==='object'&&!Array.isArray(e.counts)?Object.entries(e.counts).map(([k,v])=>k+':'+v):null};
