import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import routes from '../../media/film/s1/music.json' with {type:'json'};
import {createAudioRuntime, filmMixAt, filmVideoLevel} from '../../audio/runtime.mjs';
import {EVENTS} from '../../audio/events.mjs';
import {FakeClock,FakeContext,settle} from '../../../game-audio-staging/tests/fakes.mjs';

const event = sound=>Object.values(EVENTS).find(e=>e.bus==='bgm'&&e.soundId===sound)?.id;
const close = (a,b)=>assert.ok(Math.abs(a-b)<1e-6);
function rig(){
  const clock=new FakeClock(), context=new FakeContext(clock);
  const r=createAudioRuntime({clock,contextFactory:()=>context,autoBind:false,trace:true,
    fetcher:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})});
  return {clock,context,r};
}

test('all 25 cue sheets and the release duration agree with the runtime table',async()=>{
  assert.equal(Object.keys(routes).length,25);
  for(const cue of Object.values(routes)){
    const original=JSON.parse(await readFile(new URL('../../../'+cue.source,import.meta.url),'utf8'));
    assert.equal(cue.length,original.frames);
    assert.equal(cue.releaseFrames,15);
    assert.ok(cue.videoGainDb<=0&&Number.isFinite(cue.videoGainDb));
    if(cue.entry){
      assert.equal(cue.before,null); assert.equal(cue.after,'B09');
      assert.match(original.musicRoute,/1575f.*1710f.*−10 dB/);
      assert.match(original.beds.find(b=>b.id==='K5-B09').treatment,/15f/);
      assert.deepEqual(cue.entry,[1575,1710]);
      assert.equal(filmMixAt(cue,1575).gain,0);
      close(filmMixAt(cue,1642.5).gain,10**(-10/20)/2);
      close(filmMixAt(cue,1710).gain,10**(-10/20));
    }else{
      for(const key of ['before','after','center','frames','start','end'])assert.equal(cue[key],original.music[key]);
      assert.deepEqual(cue.duck,original.duck);
      for(const [frame,db] of cue.duck)close(filmMixAt(cue,frame).db,db);
      assert.ok(cue.gainByHalfSecond.every(db=>Number.isFinite(db)&&db<=0));
      close(filmVideoLevel(cue,0),filmVideoLevel(cue,cue.periodSeconds));
      close(filmVideoLevel(cue,.25),(cue.gainByHalfSecond[0]+cue.gainByHalfSecond[1])/2);
    }
    assert.ok(event(cue.after));
  }
});

for(const cue of Object.values(routes))test(cue.id+' uses the media frame, equal-power center and continuous destination',async()=>{
  const {r,clock,context}=rig();await r.unlock();
  if(cue.before)await r.play(event(cue.before),'previous');
  const previous=r.inspect().voices[0]?.voice;
  await r.play('A04','amb');await r.play('W06','tail');
  await r.preload([event(cue.after)]);
  if(cue.before && cue.before!==cue.after){
    r.stopScene('previous');
    void r.play(event(cue.after),'next');
  }
  r.beginFilm(cue);await settle();
  assert.ok(!r.inspect().pauseReasons.includes('film'));
  if(previous)assert.ok(r.inspect().voices.some(v=>v.voice===previous));
  clock.advance(220);await settle();
  assert.equal(r.inspect().film.frame,0);
  assert.equal(r.inspect().filmGains.amb,0);assert.equal(r.inspect().filmGains.sfx,0);
  assert.ok(!r.inspect().voices.some(v=>v.scene==='tail'));
  assert.equal(await r.play('W06','new-effect'),false);
  const center=cue.entry?.[1]??cue.center??0;
  await r.pause('blur');r.filmFrame(center/30);clock.advance(800);
  assert.equal(r.inspect().film.frame,0);
  await r.resume('blur');
  r.filmFrame(center/30);await settle();
  const point=r.trace().filter(e=>e.kind==='film-frame').at(-1);
  assert.equal(point.frame,center);
  if(cue.before&&cue.before!==cue.after){
    close(point.beforeGain,Math.SQRT1_2);close(point.afterGain,Math.SQRT1_2);
  }
  close(r.inspect().filmGains.bgm,filmMixAt(cue,center).gain);
  r.filmFrame((cue.length-1)/30);r.endFilm();
  void r.play(event(cue.after),'actual-next-owner');
  clock.advance(499);assert.ok(r.inspect().film.releasing);
  clock.advance(1);await settle();
  assert.equal(r.inspect().film,null);assert.equal(r.inspect().filmGains.bgm,1);
  const target=r.inspect().voices.find(v=>v.soundId===cue.after);
  assert.equal(target.voice,r.trace().find(e=>e.kind==='film-release').voice);
  assert.equal(target.scene,'actual-next-owner');assert.equal(r.inspect().filmGains.amb,1);
  assert.ok(!context.sources.every(s=>s.stopped));await r.dispose();
});

test('early skip or media failure completes a pending handoff in 15 unpaused frames',async()=>{
  for(const cue of [routes.V00,routes.V05]){
    const {r,clock}=rig();await r.unlock();await r.preload([event(cue.after)]);
    if(cue.before)await r.play(event(cue.before),'previous');
    r.beginFilm(cue);r.endFilm();r.endFilm();
    clock.advance(100);await r.pause('hidden');clock.advance(5000);
    assert.ok(r.inspect().film.releasing);await r.resume('hidden');
    clock.advance(400);await settle();
    assert.equal(r.inspect().film,null);assert.equal(r.inspect().filmGains.bgm,1);
    assert.equal(r.inspect().voices.filter(v=>v.soundId===cue.after).length,1);await r.dispose();
  }
});

test('a 200 ms fade silences existing effects and respects a bell that cancelled the horror ambience',async()=>{
  const {r,context,clock}=rig();await r.unlock();
  await r.play('M04','world:horror');await r.play('A03','world:horror:amb');
  await r.play('W06','old-impact');r.after('world:horror',700,'W06');
  r.beginFilm(routes.V16);
  assert.ok(context.gains.filter(node=>node.gain.calls.some(([k,v,t])=>k==='ramp'&&v===0&&Math.abs(t-.2)<1e-8)).length>=2);
  clock.advance(199);assert.ok(r.inspect().voices.some(v=>v.scene==='old-impact'));
  clock.advance(1);assert.ok(!r.inspect().voices.some(v=>v.scene==='old-impact'));
  r.stopScene('world:horror:amb');r.endFilm();clock.advance(600);await settle();
  assert.ok(!r.inspect().voices.some(v=>v.eventId==='A03'||v.scene==='old-impact'));
  assert.equal(r.trace().filter(e=>e.kind==='start'&&e.eventId==='W06').length,1);
  await r.play('A03','world:horror:amb');
  assert.ok(r.inspect().voices.some(v=>v.eventId==='A03'));await r.dispose();
});
