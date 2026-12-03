import test from 'node:test';
import assert from 'node:assert/strict';
import {BossGame,CFG,stageForHP} from '../../boss/model.mjs';

const dt=1/120;
function gameAt(hp){
  const g=new BossGame();g.start();g.b.hp=hp;g.p.x=g.b.x-55;g.p.face=1;g.enter('recover');return g;
}
function swing(g){g.attack();g.step(dt);}
function tick(g,count){for(let i=0;i<count;i++)g.step(dt);}

test('30–21, 20–11 and 10–1 select three stages; an actual hit at either threshold summons just two',()=>{
  assert.deepEqual([30,21,20,11,10,1].map(stageForHP),[1,1,2,2,3,3]);
  for(const hp of [21,11]){
    const g=gameAt(hp);swing(g);
    assert.equal(g.b.hp,hp-1);assert.equal(g.phase,'stagger');assert.equal(g.minions.length,2);
    assert(g.shielded);assert.equal(new Set(g.minions.map(m=>m.x)).size,2);
    const at=g.minions.map(m=>m.x);tick(g,117);
    assert.equal(g.phase,'stagger');assert.deepEqual(g.hazards,[]);assert.deepEqual(g.minions.map(m=>m.x),at);
    tick(g,4);assert.equal(g.phase,'warn');assert.equal(g.minions.length,2);
  }
});

test('a charged Q crossing 20 still deals two, clears previous attacks and cannot skip the stagger',()=>{
  const g=gameAt(21);assert(g.fire());tick(g,8);
  assert.equal(g.b.hp,19);assert.equal(g.mathHits,1);assert.equal(g.phase,'stagger');
  assert.equal(g.shots.length,0);assert.equal(g.hazards.length,0);assert.equal(g.minions.length,2);
});

test('the minion shield blocks F and Q even in recovery; each separate F defeat charges exactly one',()=>{
  const g=gameAt(21);swing(g);g.enter('recover');
  g.fire();tick(g,10);assert.equal(g.mathHits,0);assert.equal(g.light,0);assert.equal(g.b.hp,20);
  g.p.cool=0;swing(g);assert.equal(g.b.hp,20);assert.equal(g.light,0);
  for(const remaining of [1,0]){
    const m=g.minions[0];g.p.x=m.x-53;g.p.face=1;g.p.cool=0;swing(g);
    assert.equal(g.minions.length,remaining);assert.equal(g.light,2-remaining);assert.equal(g.shielded,remaining>0);
    tick(g,15);assert.equal(g.light,2-remaining);
  }
  g.p.x=g.b.x-55;g.p.cool=0;swing(g);assert.equal(g.b.hp,19);
});

test('a slow shadow respects the four-heart contact rule and one-second invulnerability',()=>{
  const g=gameAt(21);swing(g);g.enter('warn');const m=g.minions[0],before=m.x;
  g.step(dt);assert(Math.abs(m.x-before)<=49*dt);
  g.p.x=m.x;g.p.swing=0;g.step(dt);assert.equal(g.p.hp,3);assert.equal(g.lastHit.cause,'minion');
  tick(g,60);assert.equal(g.p.hp,3);
});

test('every floor warning leaves five whole safe tiles, including a reachable neighbour on both edges',()=>{
  for(let tile=0;tile<8;tile++){
    const g=gameAt(20);g.p.x=(tile+.5)*CFG.tileWidth-15;g.cycle=0;g.enter('warn');
    assert.equal(g.pattern,'floor');assert(g.timer>=1.2);const marked=[...g.floorTiles];
    assert.equal(new Set(marked).size,3);assert(marked.includes(tile));assert(g.supported(g.p.x+15));
    g.enter('attack');
    const safe=Array.from({length:8},(_,i)=>i).filter(i=>g.supported((i+.5)*CFG.tileWidth));
    assert.equal(safe.length,5);assert(safe.some(i=>Math.abs(i-tile)===1));
    tick(g,8);assert(g.p.y+g.p.h>CFG.floor);assert.equal(g.p.hp,4);
    tick(g,30);assert.equal(g.p.hp,3);assert.equal(g.lastHit.cause,'floor');assert(g.supported(g.p.x+15));
    g.enter('recover');assert.equal(g.floorTiles.length,0);assert.equal(g.timer,2);
  }
});

test('stage three gives both attacks a warning, a half-second break, then the full counter window',()=>{
  const g=gameAt(10);g.enter('warn');assert.equal(g.pattern,'wave');assert.equal(g.timer,1.2);
  g.advancePhase();assert.equal(g.phase,'attack');g.advancePhase();assert.equal(g.phase,'gap');
  assert(g.timer>=.4);assert.equal(g.hazards.length,0);g.advancePhase();
  assert.equal(g.phase,'warn');assert.equal(g.pattern,'spikes');assert(g.timer>=1.2);
  g.advancePhase();g.advancePhase();assert.equal(g.phase,'recover');assert.equal(g.timer,2);
  g.advancePhase();g.advancePhase();assert.equal(g.comboPart,0);assert.equal(g.pattern,'spikes');
});

test('only the last unshielded counter wins; restart restores all four hearts, the arena and two lights',()=>{
  const g=gameAt(1);swing(g);assert.equal(g.b.hp,0);assert.equal(g.state,'won');
  g.start();assert.equal(g.b.hp,30);assert.equal(g.light,2);assert.equal(g.p.hp,4);assert.equal(g.stage,1);
  assert.deepEqual(g.minions,[]);assert.deepEqual(g.floorTiles,[]);assert.equal(g.shielded,false);
});
