import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {evaluateAkari,enumerateAkari,whiteCells} from '../../minigames/akari.mjs';
import {akariAdapter,akariGuidance,validateAkariResult} from '../../minigames/akari-ui.mjs';import {BoardSession} from '../../minigames/board-session.mjs';
const p=JSON.parse(await readFile(new URL('../../minigames/data/akari-main.json',import.meta.url))),backup=JSON.parse(await readFile(new URL('../../minigames/data/akari-backup.json',import.meta.url)));
test('submitted main and backup each have exactly their claimed unique solution',()=>{for(const q of [p,backup]){const found=enumerateAkari(q);assert.equal(found.whiteCells,q.whiteCellCount);assert.equal(found.solutions.length,1);assert.deepEqual(found.solutions[0],q.oneSolution);assert(evaluateAkari(q,found.solutions[0]).solved);}});
test('every one of 131072 main-board selections agrees with independent bit-mask exhaustive solution search',()=>{
  const found=enumerateAkari(p),cells=whiteCells(p),solutions=new Set(found.solutions.map(s=>JSON.stringify(s)));
  for(let mask=0;mask<2**cells.length;mask++){const bulbs=cells.filter((_,i)=>mask&(1<<i));assert.equal(evaluateAkari(p,bulbs).solved,solutions.has(JSON.stringify(bulbs)));}
});
test('walls block light, numbers count orthogonal neighbors, conflicts identify both lamps and overlaps are allowed',()=>{
  const r=evaluateAkari(p,[[0,0],[0,1]]);assert.deepEqual(r.conflicts,['0,0','0,1']);assert.equal(r.lit.includes('0,3'),false);assert.equal(r.walls.find(w=>w.cell.join(',')==='2,1').actual,0);
  const zeros=evaluateAkari(p,[[1,1]]);assert.equal(zeros.walls.find(w=>w.cell.join(',')==='2,1').actual,1);assert.equal(zeros.solved,false);
  assert(evaluateAkari({puzzleId:'test-only',board:[['.','.'],['.','.']]},[[0,0],[1,1]]).solved);
  for(const bulbs of [[[0,2]],[[0,0],[0,0]],[[10,10]],null])assert.equal(evaluateAkari(p,bulbs).ok,false);
});
test('guidance repairs arbitrary bulbs by real input, preserving submission as a separate condition',()=>{
  const cells=whiteCells(p),samples=[[],cells,p.oneSolution,[[0,0],[0,4],[1,1]]];
  for(const bulbs of samples){const s=new BoardSession(p,akariAdapter,{stageId:'ice',slotId:'ice.light_console',attemptId:'a'});bulbs.forEach(c=>s.toggle(c.join(',')));s.guide();let n=0;while(akariGuidance(p,s.selection)){assert(n++<24);s.toggle(akariGuidance(p,s.selection).id);}assert(s.evaluate().solved);assert.equal(s.close().outcome,'cancelled');}
});
test('Akari host checks actual rule evidence and attempt identity; fake feedback is not restored',()=>{
  const ctx={stageId:'ice',slotId:'ice.light_console',attemptId:'a'},s=new BoardSession(p,akariAdapter,ctx);p.oneSolution.forEach(c=>s.toggle(c.join(',')));s.submit();const result=s.close();assert(validateAkariResult(p,ctx,result));assert.equal(validateAkariResult(p,{...ctx,attemptId:'b'},result),false);assert.equal(validateAkariResult(p,ctx,{...result,answerEvidence:{bulbs:[[0,0]]}}),false);
  const next=new BoardSession(p,akariAdapter,ctx,{snapshot:{...s.getSnapshot(),selection:['0,0'],submitted:true}});assert.equal(next.submitted,false);assert.equal(akariAdapter.evaluate(p,['01,02']).ok,false);
});
