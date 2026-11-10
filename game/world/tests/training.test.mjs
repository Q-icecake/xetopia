import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { WorldModel, DEVICE, GATE } from '../src/model.ts';
import { SudokuBridge } from '../src/bridge.ts';
import { SudokuSession } from '../../logic/session.mjs';
import { countDigits, RING_CELLS } from '../../logic/rules.mjs';

const puzzle=JSON.parse(await readFile(new URL('../../data/puzzles.proposed.json',import.meta.url))).puzzles[0];
const idle={left:false,right:false,jump:false};
const walk=(world,input,seconds)=>{for(let i=0;i<Math.round(seconds*120);i++)world.step(1/120,{...idle,...input,jump:input.jump&&i===0});};
const rig=()=>{
  const world=new WorldModel();world.player.x=DEVICE.x-14;
  let session,done,context,destroyCount=0;
  const bridge=new SudokuBridge(world,puzzle,{},(_container,options,callback)=>{
    context=options;done=callback;
    session=new SudokuSession(puzzle,options,{snapshot:options.snapshot,onEnd:callback});
    return {getSnapshot:()=>session.getSnapshot(),destroy:()=>{destroyCount++;session.destroy();}};
  },()=>{});
  return {world,bridge,get session(){return session},get done(){return done},get context(){return context},get destroyCount(){return destroyCount}};
};
const answer=session=>{session.interact('skip');const counts=countDigits(puzzle.solution,RING_CELLS);for(const d of puzzle.targetDigits)session.choose(d,counts[d]);return session.submit();};

test('motion is bounded, jump lands, locked gate cannot be crossed',()=>{
  const w=new WorldModel();walk(w,{jump:true},.2);assert(w.player.y<440);walk(w,{},1);assert.equal(w.player.y,440);
  walk(w,{right:true},5);assert.equal(w.player.x,GATE.x-w.player.w);assert.equal(w.gateOpen,false);
});
test('interaction needs actual proximity and cannot open twice',()=>{
  const w=new WorldModel();assert.equal(w.beginPuzzle(),false);w.player.x=DEVICE.x-14;
  assert.equal(w.beginPuzzle(),true);assert.equal(w.beginPuzzle(),false);
});
test('puzzle and pause freeze world clock, movement, damage and moving platform',()=>{
  const w=new WorldModel();w.player.x=DEVICE.x-14;w.beginPuzzle();const before=w.snapshot();
  walk(w,{right:true,jump:true},4);w.hurt(4);assert.deepEqual(w.snapshot(),before);
  w.finishPuzzle(false);w.pause();const paused=w.snapshot();walk(w,{left:true},3);assert.deepEqual(w.snapshot(),paused);
});
test('unanswered close restores safe position without opening gate',()=>{
  const r=rig();r.bridge.open();r.session.close();assert.equal(r.world.mode,'world');assert.equal(r.world.gateOpen,false);
  assert.equal(r.world.player.x,r.world.safe.x);assert.equal(r.bridge.results[0].outcome,'cancelled');assert.equal(r.destroyCount,1);
});
test('partial education and answers survive a new mount, assistance does not solve',()=>{
  const r=rig();r.bridge.open();r.session.interact('select');r.session.interact('digit',3);r.session.close();
  r.bridge.open();assert.equal(r.session.learning.data.filled[0],3);r.session.interact('skip');r.session.choose(5,0);
  r.session.hint();r.session.hint();r.session.hint();r.session.close();r.bridge.open();
  assert.equal(r.session.answers[5],0);assert.equal(r.session.hintStage,3);assert.equal(r.world.gateOpen,false);
});
test('mismatched identity or false answer evidence never opens the gate',()=>{
  const r=rig();r.bridge.open();const other=new SudokuSession(puzzle,{stageId:'wrong',slotId:'wrong',attemptId:'wrong'});
  answer(other);const result=other.complete();r.done(result,other.getSnapshot());assert.equal(r.world.gateOpen,false);
  r.done({...result,...r.context,answerEvidence:{...result.answerEvidence,counts:{1:0,3:0,5:0}}},other.getSnapshot());assert.equal(r.world.gateOpen,false);
});
test('verified submit and feedback close apply the result once',()=>{
  const r=rig();r.bridge.open();assert.equal(answer(r.session).solved,true);assert.equal(r.world.gateOpen,false);
  const savedCallback=r.done;const result=r.session.close();savedCallback(result,r.session.getSnapshot());
  assert.equal(r.world.gateOpen,true);assert.equal(r.world.solvedCount,1);assert.equal(r.bridge.results.length,1);
  assert.equal(r.bridge.open(),false);assert.equal(r.destroyCount,1);
});
test('correct but unsubmitted answers cannot unlock on close',()=>{
  const r=rig();r.bridge.open();r.session.interact('skip');const counts=countDigits(puzzle.solution,RING_CELLS);
  for(const d of puzzle.targetDigits)r.session.choose(d,counts[d]);r.session.close();assert.equal(r.world.gateOpen,false);
});
test('external cleanup stores feedback but emits no completion; stale callback ignored',()=>{
  const r=rig();r.bridge.open();answer(r.session);const old=r.done, oldContext=r.context;
  r.bridge.suspend();assert.equal(r.bridge.results.length,0);assert.equal(r.world.gateOpen,false);
  r.bridge.open();assert.notEqual(r.context.attemptId,oldContext.attemptId);assert.equal(r.session.state,'solved-feedback');
  const stale=new SudokuSession(puzzle,oldContext);answer(stale);old(stale.complete(),stale.getSnapshot());assert.equal(r.world.gateOpen,false);
  r.session.complete();assert.equal(r.world.gateOpen,true);assert.equal(r.bridge.results.length,1);
});
test('destroy is idempotent and permanently rejects new mounts',()=>{
  const r=rig();r.bridge.open();r.bridge.destroy();r.bridge.destroy();assert.equal(r.destroyCount,1);
  assert.equal(r.bridge.results.length,0);assert.equal(r.bridge.open(),false);
});
test('exit requires unlocked gate and physical proximity',()=>{
  const w=new WorldModel();w.player.x=852;assert.equal(w.useExit(),false);
  w.player.x=DEVICE.x-14;w.beginPuzzle();w.finishPuzzle(true);assert.equal(w.useExit(),false);
  walk(w,{right:true},2.5);assert.equal(w.useExit(),true);assert.equal(w.completed,true);
});
test('death and safe restart preserve earned gate; repeated hits respect invulnerability',()=>{
  const w=new WorldModel();w.player.x=DEVICE.x-14;w.beginPuzzle();w.finishPuzzle(true);
  w.hurt(4);w.hurt(4);assert.equal(w.player.hp,4);walk(w,{},1.1);w.hurt(4);
  assert.equal(w.player.hp,8);assert.equal(w.gateOpen,true);assert.equal(w.solvedCount,1);
});
test('snapshots are defensive copies',()=>{
  const r=rig();r.bridge.open();const snap=r.bridge.inspect();snap.context.stageId='forged';
  const w=r.world.snapshot();w.player.hp=0;assert.equal(r.world.player.hp,8);assert.equal(r.bridge.inspect().context.stageId,'training');
});
