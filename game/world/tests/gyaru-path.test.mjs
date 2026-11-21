import test from 'node:test';
import assert from 'node:assert/strict';
import { GyaruModel } from '../src/gyaru-model.ts';
const idle={left:false,right:false,jump:false,up:false,down:false,attack:false};
const frame=(w,buttons={})=>w.step(1/120,{...idle,...buttons});
const until=(w,predicate,buttons={},limit=1800)=>{for(let i=0;i<limit;i++){frame(w,buttons);if(predicate())return;}throw Error('Route timed out: '+JSON.stringify(w.snapshot()));};
const move=(w,x)=>{const right=w.player.x<x;until(w,()=>right?w.player.x>=x:w.player.x<=x,right?{right:true}:{left:true});};
const jump=(w,dir,landing)=>{frame(w,{jump:true,...dir});until(w,()=>w.support===landing,dir,240);};

test('the full Gyaru physical route is playable without teleporting or skipping a device',()=>{
  const w=new GyaruModel();move(w,600);jump(w,{right:true},'floor1b');assert.equal(w.player.hp,4);
  move(w,848);assert(w.keys.key1);move(w,724);jump(w,{left:true},'floor1a');move(w,500);jump(w,{},'stair');jump(w,{left:true},'floor2');
  move(w,286);assert(w.lift.activated);move(w,90);until(w,()=>w.lift.state==='top'&&w.support==='lift');
  assert.equal(w.player.y+w.player.h,408);move(w,386);
  assert(w.beginQuiz('riddle'));const before=w.snapshot();for(let i=0;i<120;i++)frame(w,{right:true});assert.deepEqual(w.snapshot(),before);
  w.finishQuiz('riddle',true);move(w,846);until(w,()=>w.player.y===260,{up:true});
  assert.equal(w.enemies.length,4);
  for(const x of [580,475,370,265]){move(w,x);for(let i=0;i<2;i++){frame(w,{attack:true});for(let t=0;t<46;t++)frame(w);}}
  assert(w.allEnemiesDefeated);move(w,100);assert(w.keys.key2);move(w,80);jump(w,{},'upper-step1');jump(w,{},'upper-step2');jump(w,{right:true},'upper');
  until(w,()=>w.stone.x===672,{right:true});
  jump(w,{right:true},'stone');assert(w.stone.moved&&w.stone.used);jump(w,{right:true},'ledge');move(w,812);
  assert(w.beginPuzzle());w.finishPuzzle(true);move(w,900);assert(w.useExit());assert(w.completed);
});
test('lava respawns safely; invulnerability prevents repeated damage and solved flags survive',()=>{
  const w=new GyaruModel();until(w,()=>w.player.hp<4,{right:true});assert.equal(w.player.hp,3);assert.equal(w.player.x,w.safe.x);
  w.damage(1,true);assert.equal(w.player.hp,3);w.quiz.riddle=true;w.restartMap();assert.equal(w.player.hp,4);assert(w.quiz.riddle);
});
test('one swing cannot defeat a 2HP enemy; a new swing is required',()=>{
  const w=new GyaruModel();w.player.x=130;w.player.y=260;w.player.grounded=true;
  frame(w,{attack:true});for(let i=0;i<28;i++)frame(w);assert.equal(w.enemies[0].hp,1);
  for(let i=0;i<20;i++)frame(w);frame(w,{attack:true});assert.equal(w.enemies[0].hp,0);
  assert.equal(w.keys.key2,false);assert.equal(w.allEnemiesDefeated,false);
});
test('keys and unsolved/partial quizzes never satisfy the exit gate',()=>{
  const w=new GyaruModel();w.player.x=900;w.player.y=64;w.keys={key1:true,key2:true};w.stone.used=true;w.enemies.forEach(e=>e.hp=0);
  assert.equal(w.useExit(),false);w.quiz.riddle=true;assert.equal(w.useExit(),false);
  w.quiz.math=true;assert.equal(w.useExit(),true);
});
