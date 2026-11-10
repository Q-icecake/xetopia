import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {evaluateGrid,enumerateGrid,validateGrid} from '../../minigames/power-grid.mjs';
import {gridAdapter,gridGuidance,validateGridResult} from '../../minigames/grid-ui.mjs';
import {BoardSession} from '../../minigames/board-session.mjs';
const p=JSON.parse(await readFile(new URL('../../minigames/data/power-grid.json',import.meta.url)));
const ctx={stageId:'island',slotId:'island.power_console',attemptId:'a'};
test('all 512 road sets agree with an independent disjoint-set connectivity check',()=>{
  for(let mask=0;mask<512;mask++){
    const roads=p.edges.filter((_,i)=>mask&(1<<i)),parent=Object.fromEntries(p.nodes.map(n=>[n.id,n.id]));
    const root=x=>parent[x]===x?x:root(parent[x]);for(const e of roads)parent[root(e.a)]=root(e.b);
    const connected=p.nodes.every(n=>root(n.id)===root('P')),cost=roads.reduce((n,e)=>n+e.cost,0),r=evaluateGrid(p,roads.map(e=>e.id));
    assert.equal(r.cost,cost);assert.equal(r.connected,connected);assert.equal(r.solved,connected&&cost<=12);
  }
  const found=enumerateGrid(p);assert.equal(found.combinations,512);assert.equal(found.minimumCost,12);assert.deepEqual(found.solutions,[['AC','BD','CD','DE','PA']]);
});
test('disconnected cheap sets and connected expensive sets fail; invalid data and duplicate roads reject',()=>{
  assert.equal(evaluateGrid(p,['AC','CD','DE']).connected,false);const expensive=evaluateGrid(p,['PA','PB','AC','CD','DE']);assert(expensive.connected);assert.equal(expensive.solved,false);assert.equal(expensive.cost,15);
  for(const selection of [['PA','PA'],['bad'],null])assert.equal(evaluateGrid(p,selection).ok,false);
  assert.equal(validateGrid({...p,nodes:p.nodes.filter(n=>n.id!=='P')}),false);
});
test('rule validator accepts all four solutions of a synthetic equal-cost ring, not only one answer',()=>{
  const q={puzzleId:'test-only',budget:3,nodes:['P','A','B','C'].map(id=>({id})),edges:[['P','A'],['A','B'],['B','C'],['C','P']].map(([a,b],i)=>({id:String(i),a,b,cost:1}))};assert.equal(enumerateGrid(q).solutions.length,4);
});
test('guidance can repair every selection through actual toggles and never solves without submit',()=>{
  for(let mask=0;mask<512;mask++){const s=new BoardSession(p,gridAdapter,ctx);for(let i=0;i<9;i++)if(mask&(1<<i))s.toggle(p.edges[i].id);s.guide();
    let n=0;while(gridGuidance(s.selection)){assert(n++<10);s.toggle(gridGuidance(s.selection).id);}assert(s.evaluate().solved);assert.equal(s.submitted,false);assert.equal(s.close().outcome,'cancelled');}
});
test('snapshot, active time, hint accounting, wrong answers and reset preserve distinct lifecycle state',()=>{
  let t=0;const s=new BoardSession(p,gridAdapter,ctx,{now:()=>t});s.setActive(true);t=100;s.hint();s.toggle('PA');s.submit();assert.equal(s.submitted,false);s.setActive(false);t=1100;assert.equal(s.getSnapshot().activeMs,100);s.reset();assert.equal(s.hintStage,1);const snap=s.getSnapshot();s.close();
  const next=new BoardSession(p,gridAdapter,{...ctx,attemptId:'b'},{snapshot:snap,now:()=>t});assert.equal(next.hintStage,1);assert.equal(next.hintsUsed,0);assert.equal(next.getSnapshot().activeMs,100);next.guide();for(const id of p.oneOptimalAnswer)next.toggle(id);next.submit();const result=next.close();assert.equal(result.assistanceUsed,'guided');assert(validateGridResult(p,{...ctx,attemptId:'b'},result));assert.equal(validateGridResult(p,ctx,result),false);
});
test('verified feedback returns once; destroy and stale/forged results never award',()=>{
  const results=[];const s=new BoardSession(p,gridAdapter,ctx,{onEnd:r=>results.push(r)});p.oneOptimalAnswer.forEach(id=>s.toggle(id));s.submit();s.submit();const snap=s.getSnapshot();const result=s.close();s.close();assert.equal(results.length,1);
  assert.equal(validateGridResult(p,ctx,{...result,answerEvidence:{selectedEdgeIds:['PA']}}),false);
  const next=new BoardSession(p,gridAdapter,ctx,{snapshot:snap,onEnd:r=>results.push(r)});assert(next.submitted);next.destroy();next.close();assert.equal(results.length,1);
  const forged=new BoardSession(p,gridAdapter,ctx,{snapshot:{...snap,selection:['PA']}});assert.equal(forged.submitted,false);
});
