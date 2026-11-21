import test from 'node:test';import assert from 'node:assert/strict';import {HorrorModel} from '../src/horror-model.ts';import {HORROR_QUESTIONS} from '../../minigames/horror-questions.mjs';import {evaluateChoice} from '../../minigames/choice.mjs';
const frame=(w,i={})=>w.step(1/120,{left:false,right:false,jump:false,up:false,down:false,attack:false,...i});
const until=(w,p,i={},limit=3000)=>{for(let n=0;n<limit;n++){frame(w,i);if(p())return;}throw Error(JSON.stringify(w.snapshot()));};
const move=(w,x)=>{const right=w.player.x<x;until(w,()=>right?w.player.x>=x:w.player.x<=x,right?{right:true}:{left:true});};
const jump=(w,input,landing)=>{frame(w,{...input,jump:true});until(w,()=>w.support===landing,input,240);};
test('full horror physics route covers three moving platforms, timed bridge, two wind floors, ladder and quizzes',()=>{
  const w=new HorrorModel();move(w,140);until(w,()=>w.raft.x<175&&w.raft.dir===1);move(w,230);assert.equal(w.support,'raft');until(w,()=>w.raft.x>=275);move(w,348);jump(w,{right:true},'lift');move(w,460);jump(w,{right:true},'raft2');until(w,()=>w.raft2.x>=590);move(w,738);assert(w.keys.key1);
  move(w,850);jump(w,{},'stair1');jump(w,{},'stair2');jump(w,{},'floor2');assert.equal(w.floor,2);move(w,840);assert(w.beginQuiz('first'));w.finishQuiz('first',true);
  move(w,636);jump(w,{},'button');until(w,()=>w.buttonMs>=3000);assert(!w.bridge);assert(w.stopBell());assert(w.bridge);assert.equal(w.buttonMs,3000);move(w,190);until(w,()=>w.floor===3&&w.wind===null);assert.equal(w.player.y,298);move(w,234);assert(w.keys.key2);
  for(const x of [365,575]){move(w,x);for(let i=0;i<3;i++){frame(w,{attack:true});for(let n=0;n<46;n++)frame(w);}}
  assert(w.enemies.every(e=>e.hp===0));move(w,866);until(w,()=>w.floor===4,{up:true});assert.equal(w.player.y,188);
  until(w,()=>w.floor===3,{down:true});assert.equal(w.player.y,298);until(w,()=>w.floor===4,{up:true});
  move(w,345);assert(w.beginQuiz('second'));w.finishQuiz('second',true);move(w,190);until(w,()=>w.floor===5&&w.wind===null);assert.equal(w.player.y,78);
  move(w,880);assert(w.useExit());assert.equal(w.solvedCount,2);
});
test('button must be continuously held; 3-4 transition cannot be bypassed by jump or falling',()=>{
  const w=new HorrorModel();w.floor=2;w.player.x=636;w.player.y=374;for(let i=0;i<240;i++)frame(w);assert(w.buttonMs<3000);frame(w,{right:true});for(let i=0;i<30;i++)frame(w,{right:true});assert.equal(w.buttonMs,0);
  w.floor=3;w.player.x=250;w.player.y=298;frame(w,{jump:true});for(let i=0;i<120;i++)frame(w);assert.equal(w.floor,3);
  w.floor=4;w.player.x=145;w.player.y=188;for(let i=0;i<300;i++)frame(w,{left:true});assert.equal(w.floor,4);assert.equal(w.player.x,140);assert.equal(w.player.y,188);
});
test('enemies keep HP3, all damage costs one heart, death clears keys and preserves verified puzzles',()=>{
  const w=new HorrorModel();assert(w.enemies.every(e=>e.hp===3));w.damage(1,false);assert.equal(w.player.hp,3);w.damage(1,false);assert.equal(w.player.hp,3);w.invincibleMs=0;w.damage(1,false);assert.equal(w.player.hp,2);w.quiz.first=true;w.keys.key1=true;w.bridge=true;w.invincibleMs=0;w.damage(1,false);assert.equal(w.player.hp,1);w.invincibleMs=0;w.damage(1,false);assert.equal(w.player.hp,4);assert(w.quiz.first&&!w.keys.key1&&w.bridge);
});
test('two correct answers gate boss; normal enemies are not an added completion condition',()=>{
  const w=new HorrorModel();w.floor=5;w.player.x=880;w.player.y=78;w.keys={key1:true,key2:true};assert.equal(w.useExit(),false);w.quiz.first=true;assert.equal(w.useExit(),false);w.quiz.second=true;assert(w.useExit());assert(w.enemies.every(e=>e.hp===3));
  for(const p of Object.values(HORROR_QUESTIONS)){assert.equal(p.options.filter(o=>evaluateChoice(p,o.id).solved).length,1);assert.equal(evaluateChoice(p,null).solved,false);}
  assert.equal((3+10)%12,1);assert.equal(3/(2+3),3/5);
});
test('image inventory has three platforms three moving spikes and two independent pendulums; pause freezes them',()=>{const w=new HorrorModel();assert.equal(w.platforms.filter(p=>['raft','raft2','lift'].includes(p.id)).length,3);assert.equal(w.spikes.length,3);assert.equal(w.pendulums.length,2);const before=w.snapshot();for(let i=0;i<100;i++)frame(w);assert.notDeepEqual(w.spikes,before.spikes);assert.notDeepEqual(w.pendulums,before.pendulums);w.pause();const paused=w.snapshot();for(let i=0;i<120;i++)frame(w,{right:true});assert.deepEqual(w.snapshot(),paused);});
