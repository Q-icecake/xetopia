import test from 'node:test';
import assert from 'node:assert/strict';
import {HorrorModel} from '../src/horror-model.ts';
import {FEEL} from '../src/feel.ts';
const input={left:false,right:false,jump:false,up:false,down:false,attack:false};
const step=(w,n=1,keys={})=>{for(let i=0;i<n;i++)w.step(1/120,{...input,...keys});};
function button(){
  const w=new HorrorModel();w.floor=2;Object.assign(w.player,{x:636,y:374});
  return w;
}
for(const [frames,ok] of [[323,false],[324,true],[360,true],[396,true],[397,false]]){
  test('bell accepts the fixed inclusive interval, frame '+frames,()=>{
    const w=button();step(w,frames);assert.equal(w.bridge,false);assert(w.stopBell());assert.equal(w.bridge,ok);
    assert.equal(w.player.hp,4);assert.equal(w.snapshot().bell.phase,'result');assert(!w.stopBell());
    assert.equal(w.feel.marks.filter(m=>m.kind==='tick').length,3);
    assert.match(w.bellLine,ok?/딱 맞았어/:frames<360?/일찍/:/늦게/);
    step(w,96);assert.equal(w.bellPhase,ok?'open':'count');if(ok){w.restartMap();assert(w.bridge);}
  });
}
test('misses three and six each demonstrate one real-time rhythm, never grant a wider target',()=>{
  const w=button();
  for(let miss=1;miss<=7;miss++){
    while(w.buttonMs<2600)step(w);
    assert(w.stopBell());assert(!w.bridge);assert.equal(w.bellMisses,miss);step(w,96);
    if(miss===3||miss===6){
      assert.equal(w.bellPhase,'demo');step(w,359);assert(!w.stopBell());assert.match(w.bellLine,/여섯 번째/);
      const snap=w.snapshot();snap.bell.demoMs=-1;assert(w.bellDemoMs>2900);step(w);
    }
    assert.equal(w.bellPhase,'count');assert.equal(w.player.hp,4);
  }
  while(w.buttonMs<FEEL.targetMs)step(w);assert(w.stopBell());assert(w.bridge);
});
test('walking off or jumping cancels counting, reveal and demonstration without losing a heart',()=>{
  for(const phase of ['count','result','demo']){
    const w=button();step(w,121);
    if(phase!=='count'){for(let i=0;i<(phase==='demo'?3:1);i++){w.stopBell();if(phase==='demo')step(w,96);}}
    assert.equal(w.bellPhase,phase);const x=w.player.x;step(w,1,{right:true,jump:true});assert(w.player.x>x);
    assert.equal(w.bellPhase,'idle');assert.equal(w.buttonMs,0);assert(!w.stopBell());assert.equal(w.player.hp,4);
  }
});
