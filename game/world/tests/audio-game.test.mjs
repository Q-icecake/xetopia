import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudioRuntime} from '../../audio/runtime.mjs';
import {FakeClock,FakeContext,settle} from '../../../game-audio-staging/tests/fakes.mjs';
import {IslandModel} from '../src/island-model.ts';

function fixture(){
  const clock=new FakeClock(),context=new FakeContext(clock);
  const runtime=createAudioRuntime({autoBind:false,trace:true,clock,contextFactory:()=>context,fetcher:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})});
  return {runtime,clock,context};
}
test('cached impacts start synchronously and duplicate signals do not double the sound',async()=>{
  const {runtime:r,context:c}=fixture();await r.unlock();await r.preload(['W04']);
  r.signal('hit:enemy','world:island');r.signal('hit:enemy','world:island');
  assert.equal(c.sources.length,1);assert.equal(c.sources[0].started,true);await r.dispose();
});
test('success tail survives puzzle close, ducks the BGM and releases in 400 ms',async()=>{
  const {runtime:r,context:c,clock}=fixture();await r.unlock();await r.play('P04','puzzle:a');
  r.stopScene('puzzle:a');assert.equal(c.sources[0].stopped,false);
  assert.equal(r.inspect().duckGain,10**(-6/20));clock.advance(1000);
  assert(c.gains.some(n=>n.gain.calls.some(([type,value,t])=>type==='ramp'&&value===1&&t===1.4)));
  assert.equal(r.inspect().voices.length,0);await r.dispose();
});
test('warning fades on the attack clock and cancelled pending sounds never start',async()=>{
  const {runtime:r,context:c,clock}=fixture();await r.unlock();await r.play('X02','boss-warning:1:0');
  r.stopScene('boss-warning:1:0',{fadeSeconds:.12});
  assert(c.sources[0].connections[0].gain.calls.some(([k,v,t])=>k==='ramp'&&v===0&&t===.12));
  clock.advance(120);assert(c.sources[0].stopped);
  r.after('puzzle:old',120,'W06');r.stopScene('puzzle:old');clock.advance(120);await settle();assert.equal(c.sources.length,1);
  await r.dispose();
});
test('an unavailable optional model observer cannot change physics',()=>{
  const a=new IslandModel(),b=new IslandModel();b.onSound=()=>{throw Error('no device');};
  for(let n=0;n<160;n++){const keys={left:false,right:true,jump:n===0,attack:n===0,up:false,down:false};a.step(1/120,keys);b.step(1/120,keys);}
  assert.deepEqual(a.snapshot(),b.snapshot());
});
