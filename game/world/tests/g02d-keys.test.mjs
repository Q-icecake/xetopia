import test from 'node:test';
import assert from 'node:assert/strict';
import {KeyLocks,keyForDevice} from '../src/key-locks.ts';
import {GyaruModel} from '../src/gyaru-model.ts';
import {IslandModel} from '../src/island-model.ts';
import {IceModel} from '../src/ice-model.ts';
import {HorrorModel} from '../src/horror-model.ts';

const fresh=()=>({key1:false,key2:false});
test('all eight chests and devices map to the matching numeral without treating gates or bells as locks',()=>{
  for(const n of ['first','riddle'])assert.equal(keyForDevice(n),'key1');
  for(const n of ['math','second','akari','grid'])assert.equal(keyForDevice(n),'key2');
  for(const n of ['exit','bell',null])assert.equal(keyForDevice(n),null);
});
test('only the matching key unlocks its badge; first use takes 600 ms, later uses 300 ms, within R8',()=>{
  const locks=new KeyLocks(),keys=fresh();let mounted=0;
  locks.bind(keys,fresh());const open=()=>{mounted++;return true;};
  assert.equal(locks.state('key1'),'locked');locks.start('key1',false,open);assert.equal(locks.pending,null);
  for(const [slot,ms,n] of [['key1',600,1],['key2',300,2]]){
    keys[slot]=true;assert.equal(locks.state(slot),'ready');
    locks.start(slot,false,open);assert.equal(locks.state(slot),'opening');assert.equal(locks.pending.duration,ms);
    locks.start(slot,false,open);locks.advance(ms-1);assert.equal(mounted,n-1);locks.advance(1);
    assert.equal(mounted,n);assert.equal(locks.state(slot),'open');assert(keys[slot]);assert(ms<=1500);
  }
  locks.start('key1',false,open);assert.equal(mounted,3);assert.equal(locks.pending,null);
  locks.bind({key1:true,key2:false},fresh());locks.start('key1',false,open);assert.equal(locks.pending.duration,300);
});
test('reduced motion mounts in the input call; cancel, failed mount and map restart cannot spend a key',()=>{
  const locks=new KeyLocks();let opened=0;const next={key1:true,key2:true};
  locks.bind(next,fresh());locks.start('key1',false,()=>{opened++;return true;});locks.advance(299);locks.cancel();
  locks.advance(1000);assert.equal(opened,0);assert.equal(locks.state('key1'),'ready');
  locks.start('key1',true,()=>false);assert.equal(locks.state('key1'),'ready');
  locks.start('key1',true,()=>{opened++;return true;});assert.equal(opened,1);assert.equal(locks.pending,null);
  locks.start('key2',false,()=>{opened++;return true;});locks.bind(fresh(),{key1:true,key2:false});locks.advance(1000);
  assert.equal(opened,1);assert.equal(locks.state('key2'),'locked');assert.equal(locks.state('key1'),'open');
});
test('each live map still validates position and ownership independently of the display and puzzle result',()=>{
  for(const [Model,kind,x,y,floor] of [[GyaruModel,'riddle',386,368,2],[IslandModel,'first',336,340,2],
      [IceModel,'first',336,340,2],[HorrorModel,'first',854,408,2]]){
    const w=new Model(),locks=new KeyLocks();w.player.x=x;w.player.y=y;w.floor=floor;
    assert.equal(w.nearby(),kind);assert(!w.beginQuiz(kind));locks.bind(w.keys,fresh());
    w.keys.key1=true;locks.start('key1',false,()=>w.beginQuiz(kind));locks.advance(599);assert.equal(w.mode,'world');
    locks.advance(1);assert.equal(w.mode,'puzzle');assert(w.keys.key1);assert.equal(w.solvedCount,0);
    assert(w.finishQuiz(kind,false));assert.equal(w.solvedCount,0);assert(!w.useExit());
    w.restartMap();locks.bind(w.keys,fresh());assert.deepEqual(w.keys,fresh());assert.equal(locks.state('key1'),'locked');
  }
});
