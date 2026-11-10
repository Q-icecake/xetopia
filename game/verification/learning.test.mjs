import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LearningFlow, LEARNING_GRID, BLANKS, UNITS, LINE_IDS, BOX_IDS, STRIPS, COUNT_KEYS, PREDICTED_COUNT, trainingValid, stripAt, key } from '../logic/learning.mjs';
import { CORNER_CELLS, RING_CELLS, validateSolvedGrid, countDigits } from '../logic/rules.mjs';
import { diagramWeights } from '../logic/guide.mjs';
import { SudokuSession } from '../logic/session.mjs';
const { puzzles } = JSON.parse(readFileSync(new URL('../data/puzzles.proposed.json',import.meta.url)));
const context = { stageId:'qa',slotId:'qa.sudoku',attemptId:'one' };
const fills = flow => { for (const [r,c] of BLANKS) { flow.act('select'); flow.act('digit',LEARNING_GRID[r][c]); flow.act('advance'); } };
const counted = flow => { fills(flow); COUNT_KEYS.forEach(k=>flow.act('mark',k)); flow.act('advance'); };
const proof = flow => { flow.act('skip'); flow.act('proof-open'); LINE_IDS.forEach(id=>flow.act('proof-line',id)); flow.act('advance'); BOX_IDS.forEach(id=>flow.act('proof-box',id)); flow.act('advance'); };

test('teaching fixture is a valid independent copy of 002 with one missing digit in each unit', () => {
  assert.equal(trainingValid,true); assert.equal(validateSolvedGrid(LEARNING_GRID).ok,true);
  assert.deepEqual(LEARNING_GRID,puzzles[1].solution); assert.notDeepEqual(LEARNING_GRID,puzzles[0].solution);
  assert.deepEqual(BLANKS,[[4,0],[3,4],[7,7]]);
  UNITS.forEach((unit,i)=>{
    const present = unit.filter(([r,c])=>!BLANKS.some(([a,b])=>r===a&&c===b)).map(([r,c])=>LEARNING_GRID[r][c]);
    assert.equal(present.length,8);
    const missing = Array.from({length:9},(_,n)=>n+1).filter(n=>!present.includes(n));
    assert.deepEqual(missing,[[3],[6],[9]][i]);
  });
});

test('a blank must be selected; wrong values expose real conflicts and never commit', () => {
  const f = new LearningFlow();
  assert.equal(f.act('digit',3).reason,'select');
  f.act('select');
  for (const invalid of [0,10,1.5,NaN,'3',true,null]) assert.equal(f.act('digit',invalid).changed,false);
  for (const value of [1,2,4,5,6,7,8,9]) {
    const result = f.act('digit',value);
    assert.equal(result.reason,'duplicate');
    assert.equal(result.duplicates.length,1);
    const [r,c] = result.duplicates[0]; assert.equal(LEARNING_GRID[r][c],value); assert.equal(c,0);
    assert.deepEqual(f.data.filled,[null,null,null]);
  }
  assert.equal(f.act('advance').changed,false);
});

test('three successful fills advance only on the transition signal, no repeat input', () => {
  const f = new LearningFlow();
  for (const [i,value] of [3,6,9].entries()) {
    f.act('select'); assert.equal(f.act('digit',value).ok,true);
    assert.equal(f.data.step,i); assert.equal(f.ready,true);
    assert.equal(f.act('digit',value).changed,false);
    assert.equal(f.act('advance').changed,true); assert.equal(f.data.selected,false);
    assert.equal(f.act('advance').changed,false);
  }
  assert.equal(f.data.step,3); assert.equal(f.view,'learn');
});

test('counting accepts only visible nines, toggles marks, and needs every location', () => {
  const f = new LearningFlow(); fills(f);
  assert.equal(f.act('mark','0,0').changed,false);
  f.act('mark',COUNT_KEYS[0]); f.act('mark',COUNT_KEYS[0]); assert.equal(f.data.marks.length,0);
  for (const k of COUNT_KEYS.slice(0,-1)) f.act('mark',k);
  assert.equal(f.ready,false);
  f.act('mark',COUNT_KEYS.at(-1)); assert.equal(f.ready,true);
  assert.deepEqual(f.counts(),{corner:3,ring:3});
  f.act('mark',COUNT_KEYS.at(-1)); assert.equal(f.ready,false);
  assert.equal(f.act('advance').changed,false);
});

test('prediction uses the fixture count, reveals only after correct choice, and does not solve the main game', () => {
  const f = new LearningFlow(); counted(f);
  assert.equal(PREDICTED_COUNT,countDigits(LEARNING_GRID,RING_CELLS)[2]); assert.equal(PREDICTED_COUNT,1);
  for (const wrong of [0,2,3,4]) { f.act('predict',wrong); assert.equal(f.ready,false); assert.equal(f.act('advance').changed,false); }
  f.act('predict',1); assert.equal(f.ready,true); assert.equal(f.view,'learn');
  f.act('predict',0); assert.equal(f.ready,false);
  f.act('predict',1); f.act('advance');
  assert.equal(f.view,'main'); assert.equal(f.data.status,'completed');
  const s = new SudokuSession(puzzles[0],context);
  s.learning = f; assert.equal(s.submit().solved,false); assert.equal(s.complete(),null);
  assert.deepEqual(Object.values(s.answers),[null,null,null]);
});

test('skip is available in every educational stage and replay starts with three blanks', () => {
  for (let step=0; step<5; step++) {
    const f = new LearningFlow();
    for (let i=0; i<Math.min(step,3); i++) { f.act('select'); f.act('digit',[3,6,9][i]); f.act('advance'); }
    if (step===4) { COUNT_KEYS.forEach(k=>f.act('mark',k)); f.act('advance'); }
    assert.equal(f.act('skip').changed,true); assert.equal(f.view,'main'); assert.equal(f.data.status,'skipped');
    f.act('replay'); assert.equal(f.view,'learn'); assert.deepEqual(f.data.filled,[null,null,null]);
  }
});

test('saved accepted input can resume its pending transition without another fill', () => {
  const f = new LearningFlow(); f.act('select'); f.act('digit',3);
  const saved = f.snapshot(), restored = new LearningFlow(saved);
  saved.filled[0] = null; assert.equal(restored.data.filled[0],3); assert.equal(restored.ready,true);
  restored.act('advance'); assert.equal(restored.data.step,1);
});

test('every teaching checkpoint including toggles, wrong prediction and completion restores', () => {
  const f = new LearningFlow();
  const same = () => assert.deepEqual(new LearningFlow(f.snapshot()).snapshot(),f.snapshot());
  same(); f.act('select'); same();
  for (const n of [3,6,9]) { f.act('select'); f.act('digit',n); same(); f.act('advance'); same(); }
  for (const k of COUNT_KEYS) { f.act('mark',k); same(); }
  f.act('advance'); f.act('predict',0); same(); f.act('predict',1); same(); f.act('advance'); same();
});

test('malformed learning fields reset safely while legacy mode enters main directly', () => {
  const base = new LearningFlow().snapshot();
  for (const patch of [{version:9},{step:99},{filled:[3,6,9]},{marks:['0,0']},{marks:[COUNT_KEYS[0],COUNT_KEYS[0]]},{view:'main'},{status:'completed'},{proof:{step:3,lines:[],boxes:[],removed:[]}}]) {
    assert.deepEqual(new LearningFlow({...base,...patch}).snapshot(),base);
  }
  assert.equal(new LearningFlow(null,true).view,'main');
});

test('line and box selection count correct areas, including double-counted corners', () => {
  const f = new LearningFlow(); f.act('skip'); f.act('proof-open');
  assert.equal(f.act('proof-line','r4').changed,false);
  f.act('proof-line','r0'); assert.equal(f.weights('lines')[0].reduce((a,b)=>a+b),9);
  f.act('proof-line','c0'); assert.equal(f.weights('lines')[0][0],2);
  f.act('proof-line','c0'); assert.equal(f.weights('lines')[0][0],1);
  LINE_IDS.filter(id=>id!=='r0').forEach(id=>f.act('proof-line',id));
  assert.deepEqual(f.weights('lines'),diagramWeights('lines'));
  f.act('advance'); assert.equal(f.act('proof-box',4).changed,false);
  BOX_IDS.forEach(id=>f.act('proof-box',id));
  assert.deepEqual(f.weights('boxes'),diagramWeights('boxes'));
});

test('four disjoint erased strips remove one layer from both calculations', () => {
  const f = new LearningFlow(); proof(f);
  for (const name of STRIPS) {
    const beforeA=f.weights('lines'), beforeB=f.weights('boxes');
    assert.equal(f.act('proof-remove',name).changed,true);
    assert.equal(f.act('proof-remove',name).changed,false);
    for(let r=0;r<9;r++) for(let c=0;c<9;c++) {
      const delta=Number(stripAt(r,c)===name);
      assert.equal(f.weights('lines')[r][c],beforeA[r][c]-delta);
      assert.equal(f.weights('boxes')[r][c],beforeB[r][c]-delta);
    }
  }
  assert.deepEqual(f.weights('lines'),diagramWeights('corners'));
  assert.deepEqual(f.weights('boxes'),diagramWeights('ring'));
  assert.equal(f.weights('lines').flat().reduce((a,b)=>a+b),16);
  assert.equal(f.weights('boxes').flat().reduce((a,b)=>a+b),16);
  f.act('advance'); assert.equal(f.data.proof.step,3); assert.equal(f.view,'proof');
});

test('proof checkpoints, back/reopen and independent snapshots retain exact work', () => {
  const f = new LearningFlow(); f.act('skip'); f.act('proof-open');
  const same = () => assert.deepEqual(new LearningFlow(f.snapshot()).snapshot(),f.snapshot());
  LINE_IDS.forEach(id=>{f.act('proof-line',id);same();}); f.act('advance'); same();
  BOX_IDS.forEach(id=>{f.act('proof-box',id);same();}); f.act('advance'); same();
  STRIPS.forEach(id=>{f.act('proof-remove',id);same();}); f.act('advance'); same();
  f.act('proof-back'); assert.equal(f.view,'main'); f.act('proof-open'); same();
  const saved=f.snapshot(); saved.proof.lines.length=0; assert.equal(f.data.proof.lines.length,8);
  f.act('proof-reset'); assert.equal(f.data.proof.step,0); assert.equal(f.data.proof.removed.length,0);
});

test('learning completion and full proof never emit a result or increment hint usage', () => {
  const results=[];
  const s=new SudokuSession(puzzles[0],context,{onEnd:r=>results.push(r)});
  for(const n of [3,6,9]) { s.interact('select'); s.interact('digit',n); s.interact('advance'); }
  COUNT_KEYS.forEach(k=>s.interact('mark',k)); s.interact('advance'); s.interact('predict',1); s.interact('advance');
  s.choose(5,0); s.interact('proof-open');
  LINE_IDS.forEach(id=>s.interact('proof-line',id)); s.interact('advance');
  BOX_IDS.forEach(id=>s.interact('proof-box',id)); s.interact('advance');
  STRIPS.forEach(id=>s.interact('proof-remove',id)); s.interact('advance');
  assert.equal(results.length,0); assert.equal(s.hintStage,0); assert.equal(s.hintsUsed,0);
  assert.deepEqual(s.answers,{'1':null,'3':null,'5':0});
  assert.equal(s.submit().solved,false); s.close(); assert.equal(results[0].outcome,'cancelled');
});
