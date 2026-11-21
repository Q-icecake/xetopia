import test from 'node:test';import assert from 'node:assert/strict';import {IslandModel} from '../src/island-model.ts';import {Campaign} from '../src/campaign.ts';
import {TERRACE_QUESTIONS} from '../../minigames/terrace-questions.mjs';import {evaluateChoice} from '../../minigames/choice.mjs';
const frame=(w,i={})=>w.step(1/120,{left:false,right:false,jump:false,...i});
const until=(w,p,i={},limit=3600)=>{for(let j=0;j<limit;j++){frame(w,i);if(p())return;}throw Error(JSON.stringify(w.snapshot()));};
const move=(w,x)=>until(w,()=>Math.abs(w.player.x-x)<2,{left:w.player.x>x,right:w.player.x<x});
const jump=(w,y)=>{frame(w,{jump:true});until(w,()=>w.player.grounded&&Math.abs(w.player.y+40-y)<1);};
test('three floors are reached with input only; log carries player, keys unlock separate chests',()=>{
 const w=new IslandModel();move(w,330);until(w,()=>w.log.x<=345&&w.log.dir===1);move(w,365);assert.equal(w.support,'log');until(w,()=>w.log.x>=500);move(w,710);assert(w.keys.key1);move(w,850);
 jump(w,506);jump(w,464);jump(w,422);frame(w,{jump:true});until(w,()=>w.player.x<=818,{left:true});until(w,()=>w.player.grounded&&w.floor===2);
 move(w,336);assert(w.beginQuiz('first'));const before=w.snapshot();for(let i=0;i<100;i++)frame(w,{right:true,attack:true});assert.deepEqual(w.snapshot(),before);
 w.finishQuiz('first',false);assert(!w.powerRestored);assert(w.beginQuiz('first'));w.finishQuiz('first',true);assert(!w.powerRestored);
 move(w,174);assert(w.keys.key2);move(w,90);jump(w,338);jump(w,296);jump(w,254);frame(w,{jump:true});until(w,()=>w.player.x>=145,{right:true});until(w,()=>w.player.grounded&&w.floor===3);
 move(w,351);assert(w.beginPuzzle());w.finishPuzzle(true);assert(w.powerRestored);assert(!w.bridgeReady);until(w,()=>w.bridgeReady);move(w,878);assert(w.useExit());assert.equal(w.solvedCount,2);
});
test('all answer combinations, key requirements, safe respawn and single award',()=>{
 for(const a of [false,true])for(const b of [false,true]){const w=new IslandModel();w.quiz={first:a,second:b};w.keys={key1:true,key2:true};w.bridgeMs=600;w.player.x=878;w.player.y=172;assert.equal(w.useExit(),a&&b);}
 const w=new IslandModel();w.player.x=336;w.player.y=340;assert(!w.beginQuiz('first'));w.keys.key1=true;assert(w.beginQuiz('first'));assert(w.finishQuiz('first',true));assert(!w.finishQuiz('first',true));w.keys.key2=true;w.quiz.second=true;w.bridgeMs=600;w.player.hp=1;w.invincibleMs=0;w.damage(1,true);assert.equal(w.player.hp,4);assert(w.bridgeReady);assert.deepEqual(w.keys,{key1:false,key2:false});
});
test('two distinct swings defeat rocks; pause freezes hazards and physics',()=>{
 const w=new IslandModel();w.player.x=465;w.player.y=340;w.player.facing=1;frame(w,{attack:true});for(let i=0;i<20;i++)frame(w);assert.equal(w.enemies[0].hp,1);for(let i=0;i<30;i++)frame(w);frame(w,{attack:true});assert.equal(w.enemies[0].hp,0);
 w.pause();const state=w.snapshot();for(let i=0;i<100;i++)frame(w,{right:true,jump:true});assert.deepEqual(w.snapshot(),state);
});
test('approved temporary questions have unique mathematically checked answers',()=>{
 assert.equal((6/2+4),7);assert.equal(-8+3*4,4);
 for(const p of Object.values(TERRACE_QUESTIONS)){assert.equal(p.options.filter(o=>evaluateChoice(p,o.id).solved).length,1);assert(evaluateChoice(p,'4').solved);}
});
test('main story only advances from completed Gyaru; island starts with independent answers',()=>{const c=new Campaign();assert(!c.advance());c.gyaru.completed=true;c.gyaru.mode='finished';assert(c.advance());assert.equal(c.current.stageId,'island');assert.equal(c.island.solvedCount,0);assert(!c.advance());});
