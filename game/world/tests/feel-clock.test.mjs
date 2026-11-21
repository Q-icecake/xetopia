import test from 'node:test';
import assert from 'node:assert/strict';
import {FEEL,FeelClock} from '../src/feel.ts';
import {GyaruModel} from '../src/gyaru-model.ts';
import {IceModel} from '../src/ice-model.ts';
import {IslandModel} from '../src/island-model.ts';
import {HorrorModel} from '../src/horror-model.ts';
import {BossGame} from '../../boss/model.mjs';

const idle={left:false,right:false,jump:false,up:false,down:false,attack:false};
test('one clock freezes icicles, moving floors, bell and boss phase without catch-up',()=>{
  for(const w of [new GyaruModel(),new IslandModel(),new IceModel(),new HorrorModel(),new BossGame()]){
    if(w instanceof HorrorModel){w.floor=2;Object.assign(w.player,{x:636,y:374});}
    if(w instanceof BossGame)w.start();
    const update=dt=>w.step(dt,idle);
    w.feel.frame(100,update);
    const state=()=>w instanceof BossGame?[w.time,w.timer,w.b.x,w.p.inv]:[w.elapsedMs,w.icicles,w.raft,w.buttonMs,w.log,w.lift,w.invincibleMs];
    const before=structuredClone(state());
    w.feel.cue('player',0,0,-1,'player',1);
    w.feel.frame(FEEL.player.stop-1,update);assert.deepEqual(state(),before);assert.equal(w.feel.remaining,1);
    assert(w.feel.actor('player',false).flash);
    w.feel.frame(1,update);assert.deepEqual(state(),before);
    w.feel.frame(1000/120,update);assert.notDeepEqual(state(),before);
    const ms=w instanceof BossGame?(w.time-before[0])*1000:w.elapsedMs-before[0];
    assert(Math.abs(ms-1000/120)<1e-6);
  }
});
test('simultaneous hits keep the longest stop, reduced motion keeps an outline and zero displacement',()=>{
  const f=new FeelClock();f.cue('bossQ',10,10,1,'boss',20);f.cue('player',5,10,-1,'player',1);
  assert.equal(f.remaining,100);assert.deepEqual(f.shake(true),{x:0,y:0});
  assert.equal(f.actor('player',false).recoil,-8);assert.equal(f.actor('boss',true).outline,true);
  assert.deepEqual(f.actor('player',true,975),{flash:false,outline:true,recoil:0,alpha:1});
  assert(f.actor('player',false,950).alpha<.5);
  f.frame(120,()=>{});assert.equal(f.actor('player',false).recoil,0);
  assert.equal(f.actor('boss',false).flash,false);
});
test('contacts push only living enemies within patrol and support; player collisions keep their position',()=>{
  for(const w of [new GyaruModel(),new IslandModel(),new IceModel(),new HorrorModel()]){
    const e=w.enemies[0],bound=w instanceof GyaruModel?24:w instanceof HorrorModel?20:22;
    e.x=e.home+bound-3;w.feel.strike(e,1,bound,w.platforms);assert.equal(e.x,e.home+bound);
    assert(w.platforms.some(s=>Math.abs(e.y+e.h-s.y)<1&&e.x+e.w/2>=s.x&&e.x+e.w/2<=s.x+s.w));
    const at={x:w.player.x,y:w.player.y};w.damage(1,false,'enemy',e.id,e);
    assert.deepEqual({x:w.player.x,y:w.player.y},at);assert.equal(w.player.hp,3);
    const hp=w.player.hp;w.damage(1,false,'enemy',e.id,e);assert.equal(w.player.hp,hp);
  }
  const f=new FeelClock(),e={id:'edge',x:30,y:0,w:10,h:10,hp:2,home:30,flash:0};
  f.strike(e,1,30,[{x:0,y:10,w:40,h:10},{x:45,y:10,w:80,h:10}]);assert.equal(e.x,30);
  f.strike(e,1,30,[]);assert.equal(e.x,30);assert.equal(f.last('kill').target,'edge');
});
test('ice caps entry and preserves acceleration, braking, drag, launch velocity and jump height',()=>{
  const w=new IceModel();w.player.x=380;
  const at=(input,n=1)=>{for(let i=0;i<n;i++)w.step(1/120,{...idle,...input});};
  at({right:true});assert.equal(w.player.vx,5);at({right:true},23);assert.equal(w.player.vx,120);
  at({left:true});assert.equal(w.player.vx,112.5);at({});assert.equal(w.player.vx,110.5);
  w.player.vx=180;at({right:true,jump:true});const y=w.player.y;assert.equal(w.player.vx,120);
  at({right:true},10);assert.equal(w.player.vx,120);
  const ground=new IceModel();ground.step(1/120,{...idle,right:true,jump:true});
  assert.equal(ground.player.y,y);assert.equal(ground.player.vx,180);
  assert(w.icicles.every(h=>h.y+h.h<400));assert.equal(w.platforms.find(p=>p.id==='start').y,548);
});
test('real inputs cross the slow ice and all three icicle lanes without taking damage',()=>{
  const w=new IceModel(),step=(input={})=>w.feel.frame(1000/120,dt=>w.step(dt,{...idle,...input}));
  const until=(condition,input={})=>{for(let i=0;i<2000;i++){step(input);if(condition())return;}assert.fail('route timed out');};
  const move=x=>{const right=w.player.x<x;until(()=>right?w.player.x>=x:w.player.x<=x,{left:!right,right});};
  move(850);assert(w.keys.key1);assert.equal(w.player.hp,4);
  for(const height of [506,464,422]){step({jump:true});until(()=>w.player.grounded&&w.player.y+40===height);}
  step({jump:true});move(818);until(()=>w.floor===2&&w.player.grounded);
  const passed=[];
  for(const id of [2,1,0]){
    const x=w.icicles[id].x;move(x+32);
    let last=w.icicles[id].y;
    until(()=>{const y=w.icicles[id].y,clear=y+70<330&&y<last;last=y;return clear;});
    move(x-31);assert.equal(w.player.hp,4);passed.push(w.icicles[id].id);
  }
  assert.deepEqual(passed,['icicle-2','icicle-1','icicle-0']);
});
