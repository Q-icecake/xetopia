import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { CORNER_CELLS, RING_CELLS, validateSolvedGrid, countDigits, validatePuzzle, parseCount, validateAnswer } from '../logic/rules.mjs';
const data = JSON.parse(readFileSync(new URL('../data/puzzles.proposed.json', import.meta.url), 'utf8'));
const boards = JSON.parse(readFileSync(new URL('./grids.1000.json', import.meta.url), 'utf8'));
const clone = v => structuredClone(v);
const tests = [];
function check(name, run) { run(); tests.push({ name, status: 'passed' }); }
check('regions: 16 each, disjoint, exact coordinates', () => {
  assert.equal(CORNER_CELLS.length, 16); assert.equal(RING_CELLS.length, 16);
  const all = [...CORNER_CELLS, ...RING_CELLS].map(p => p.join(','));
  assert.equal(new Set(all).size, 32);
  assert.deepEqual(CORNER_CELLS, data.corners); assert.deepEqual(RING_CELLS, data.ring);
});
check('1000 complete valid grids: all 9 digit counts equal', () => {
  assert.equal(boards.length, 1000);
  for (const grid of boards) {
    assert.equal(validateSolvedGrid(grid).ok, true);
    assert.deepEqual(countDigits(grid, CORNER_CELLS), countDigits(grid, RING_CELLS));
  }
});
check('all four proposed fixtures valid', () => data.puzzles.forEach(p => assert.equal(validatePuzzle(p).ok, true)));
check('all exact answers accepted', () => data.puzzles.forEach(p => assert.equal(validateAnswer(p, p.expectedCounts).solved, true)));
check('every single-field wrong count rejected', () => {
  for (const p of data.puzzles) for (const digit of p.targetDigits) for (let n=0;n<=4;n++) {
    const answer={...p.expectedCounts,[digit]:n};
    assert.equal(validateAnswer(p,answer).solved,n===p.expectedCounts[digit]);
  }
});
check('each proposed puzzle: all 5^3 legal input combinations, unique count vector', () => {
  for (const p of data.puzzles) {
    let solved=0;
    for(let a=0;a<=4;a++) for(let b=0;b<=4;b++) for(let c=0;c<=4;c++) {
      const answer=Object.fromEntries(p.targetDigits.map((n,i)=>[n,[a,b,c][i]]));
      if(validateAnswer(p,answer).solved) solved++;
    }
    assert.equal(solved,1);
  }
});
check('empty input is not zero', () => ['', ' ', null, undefined].forEach(v => assert.equal(parseCount(v).ok, false)));
check('0 is accepted and represented in proposed fixture', () => {
  assert.deepEqual(parseCount('0'),{ok:true,value:0});
  assert.ok(data.puzzles.some(p=>Object.values(p.expectedCounts).includes(0)));
});
check('4 is accepted and represented in proposed fixture', () => {
  assert.deepEqual(parseCount(4),{ok:true,value:4});
  assert.ok(data.puzzles.some(p=>Object.values(p.expectedCounts).includes(4)));
});
check('decimal, exponent, sign, boolean and out-of-range rejected', () => {
  for(const v of ['1.0','1e0','+1','-1',true,false,NaN,Infinity,1.5,5,-1]) assert.equal(parseCount(v).ok,false);
});
check('strict numeric strings accepted', () => ['0','1','2','3','4',' 2 '].forEach(v=>assert.equal(parseCount(v).ok,true)));
check('missing and extra input keys rejected', () => {
  const p=data.puzzles[0]; assert.equal(validateAnswer(p,{}).solved,false);
  assert.equal(validateAnswer(p,{...p.expectedCounts,other:2}).solved,false);
});
check('wrong shape and corrupt complete grid rejected', () => {
  assert.equal(validateSolvedGrid([[1]]).ok,false);
  const g=clone(data.puzzles[0].solution); g[0][0]=g[0][1];
  assert.equal(validateSolvedGrid(g).ok,false);
});
check('Latin square without valid 3x3 boxes rejected', () => {
  const g=Array.from({length:9},(_,r)=>Array.from({length:9},(_,c)=>(r+c)%9+1));
  assert.equal(validateSolvedGrid(g).reason,'boxes');
});
check('corrupted stored answer key rejected', () => {
  const p=clone(data.puzzles[0]); p.expectedCounts[p.targetDigits[0]]=(p.expectedCounts[p.targetDigits[0]]+1)%5;
  assert.equal(validatePuzzle(p).reason,'answer_key');
});
check('duplicate targets rejected', () => {
  const p=clone(data.puzzles[0]); p.targetDigits[1]=p.targetDigits[0]; assert.equal(validatePuzzle(p).reason,'targets');
});
check('unsupported mode and hidden corner policy rejected', () => {
  const p=clone(data.puzzles[0]); p.mode='sudoku-fill'; assert.equal(validatePuzzle(p).reason,'unsupported_rules');
  p.mode='ring-total-count';p.displayPolicy.corners='hidden'; assert.equal(validatePuzzle(p).reason,'display_policy');
});
check('validation does not mutate input', () => {
  const p=data.puzzles[0], before=JSON.stringify(p);validateAnswer(p,p.expectedCounts);assert.equal(JSON.stringify(p),before);
});
const report={status:'passed',testGroups:tests.length,distinctValidCompletedGrids:boards.length,
  proposedPuzzles:data.puzzles.length,answerVectorsEnumerated:125*data.puzzles.length,tests,
  notTested:['browser UI','mount/unmount','host callbacks','resume behavior','human playtime'],
  note:'Pure math/data rules only. Count-vector uniqueness is not full-grid uniqueness.'};
writeFileSync(new URL('./js-report.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
