import test from 'node:test';
import assert from 'node:assert/strict';
import cues from '../../media/film/s1/music.json' with {type:'json'};
import {createAudioRuntime} from '../../audio/runtime.mjs';
import {FakeClock, FakeContext, deferred, settle} from '../../../game-audio-staging/tests/fakes.mjs';
import {FilmDirector} from '../src/film-director.ts';

const ids = ['P06','W10','P07','X03'];
const world = 'world:gyaru';
const response = () => ({ok:true, arrayBuffer:async()=>new ArrayBuffer(1)});
async function setup(options = {}) {
  const clock = new FakeClock(), ctx = new FakeContext(clock);
  const r = createAudioRuntime({clock,contextFactory:()=>ctx,autoBind:false,trace:true,fetcher:response,...options});
  await r.unlock();
  return {r,clock,ctx};
}
const entries = (r,kind) => r.trace().filter(e=>e.kind===kind);
const replays = r => entries(r,'return-replay');
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-7);
async function restore(r,clock) {
  r.endFilm(); clock.advance(499); assert.ok(r.inspect().film.releasing);
  clock.advance(1); await settle(); assert.equal(r.inspect().film,null);
}

test('recent returns fade in eight milliseconds and retain native timing after the release',async()=>{
  const {r,clock,ctx}=await setup(); await r.preload(ids);
  await r.play('P06',world); clock.advance(20); await r.play('W10',world);
  clock.advance(10); r.heartFeedback('heart:gained','transition:heart','',world);
  await r.play('P07',world); await settle();
  const native=entries(r,'start').filter(e=>ids.includes(e.eventId));
  clock.advance(12); r.beginFilm(cues.V02);
  assert.ok(ctx.gains.some(g=>g.gain.calls.some(([k,v,t])=>k==='ramp'&&v===0&&Math.abs(t-ctx.currentTime-.008)<1e-7)));
  clock.advance(8);
  assert.ok(!r.inspect().voices.some(v=>ids.includes(v.eventId)));
  await r.play('P07',world); // A duplicate cannot double the reward.
  await restore(r,clock);
  const played=replays(r);
  assert.deepEqual(played.map(e=>e.eventId),ids);
  for (let i=0;i<ids.length;i++) {
    near(played[i].audioTime-played[0].audioTime,native[i].audioTime-native[0].audioTime);
    assert.ok(played[i].at>=entries(r,'film-restored')[0].at);
  }
  near(played[3].audioTime-played[2].audioTime,.150);
  clock.advance(31);
  assert.equal(entries(r,'duck').at(-1).db,-6);
  clock.advance(10000);
  for(const e of played) assert.equal(entries(r,'return-stop').find(v=>v.voice===e.voice)?.natural,true);
  await r.dispose();
});

test('pending decode, delayed timer, in-film request and heart microtask share the same return queue',async()=>{
  const gate=deferred(); const {r,clock}=await setup({fetcher:async()=>{await gate.promise;return response();}});
  const pending=r.play('P06',world);
  r.after(world,40,'W10');
  clock.advance(10); r.beginFilm(cues.V04);
  clock.advance(50); r.heartFeedback('heart:gained','transition:heart','',world);
  await r.play('P07',world); await settle(); gate.resolve(); await pending;
  assert.equal(entries(r,'start').filter(e=>ids.includes(e.eventId)).length,0);
  await restore(r,clock);
  const played=replays(r);
  assert.deepEqual(played.map(e=>e.eventId),ids);
  for(const [i,delta] of [0,.04,.06,.21].entries())near(played[i].audioTime-played[0].audioTime,delta);
  await r.dispose();
});

test('a completed or older-than-300ms voice and ordinary effects do not replay',async()=>{
  const {r,clock}=await setup(); await r.play('P06',world); clock.advance(30000);
  await r.play('W10',world); clock.advance(301);
  await r.play('W06',world); r.after(world,250,'W06'); r.beginFilm(cues.V02);
  assert.equal(await r.play('W06',world),false);
  clock.advance(199); assert.ok(r.inspect().voices.some(v=>v.eventId==='W06'));
  clock.advance(1); assert.ok(!r.inspect().voices.some(v=>v.eventId==='W06'));
  await restore(r,clock);
  assert.equal(replays(r).length,0);
  assert.equal(entries(r,'start').filter(e=>e.eventId==='W06').length,1);
  await r.dispose();
});

test('opening a chest and dodging in the boss arena preserve the ordinary 200ms effects policy',async()=>{
  const {r,clock}=await setup();
  await r.play('W10','puzzle:open');await r.play('X03','boss:evade');r.beginFilm(cues.V03);
  clock.advance(199);assert.equal(r.inspect().voices.filter(v=>ids.includes(v.eventId)).length,2);
  clock.advance(1);await restore(r,clock);
  assert.equal(replays(r).length,0);await r.dispose();
});

for(const id of ['V05','V10','V15','V20','V21'])test(id+' drops both sides of a map boundary',async()=>{
  const {r,clock}=await setup(); await r.play('P07',world); r.beginFilm(cues.V02);
  r.endFilm(); clock.advance(200); r.beginFilm(cues[id]); await r.play('X03',world);
  await restore(r,clock); assert.equal(replays(r).length,0); await r.dispose();
});

test('restart, map change and page hide invalidate held rewards and pending work',async()=>{
  for(const cause of ['restart','map-change','pagehide']){
    const {r,clock}=await setup(); await r.preload(ids); await r.play('P07',world);
    r.heartFeedback('heart:gained','transition:heart','',world); r.beginFilm(cues.V04);
    if(cause==='pagehide')await r.dispose();
    else {r.discardReturns(); await restore(r,clock);}
    clock.advance(1000);await settle(); assert.equal(replays(r).length,0); await r.dispose();
  }
});

test('overlapping release, mute, pause and lost focus keep one batch until the last active release',async()=>{
  const {r,clock}=await setup(); await r.preload(ids); await r.play('P06',world);
  r.beginFilm(cues.V02); r.endFilm(); clock.advance(300); r.beginFilm(cues.V04);
  await r.pause('game'); await r.pause('blur'); await r.play('P07',world);
  r.mute('master',true);r.endFilm();clock.advance(5000);
  await r.resume('game');clock.advance(800);assert.equal(replays(r).length,0);
  await r.resume('blur');clock.advance(499);assert.equal(replays(r).length,0);
  clock.advance(1);await settle();
  assert.deepEqual(replays(r).map(e=>e.eventId),['P06','P07']);
  assert.equal(r.inspect().effectiveGains.sfx,0);
  r.mute('master',false);clock.advance(3000);assert.equal(replays(r).length,2);await r.dispose();
});

test('a seen device film leaves immediate return playback on the normal path',async()=>{
  const {r}=await setup();
  const session=new FilmDirector();
  session.request('V02',true).finish('ended','ended');
  await r.play('P07',world);
  if(session.request('V02',true)) r.beginFilm(cues.V02);
  assert.equal(r.inspect().film,null);
  assert.equal(entries(r,'start').filter(e=>e.eventId==='P07').length,1);
  assert.equal(replays(r).length,0);await r.dispose();
});

test('pagehide during a cold replay invalidates the decoder and does not leave a timer',async()=>{
  const win=new EventTarget(),gate=deferred();
  const {r,clock}=await setup({window:win,document:new EventTarget(),autoBind:true,
    fetcher:async()=>{await gate.promise;return response();}});
  r.beginFilm(cues.V04);await r.play('P07',world);
  r.endFilm();clock.advance(500);win.dispatchEvent(new Event('pagehide'));
  gate.resolve();await settle();clock.advance(2000);
  assert.ok(r.inspect().disposed);assert.equal(replays(r).length,0);assert.equal(r.inspect().timers,0);
});

test('a map reset cancels a native heart source still scheduled after reward release',async()=>{
  const {r,clock}=await setup();await r.preload(ids);
  r.beginFilm(cues.V04);await r.play('P07',world);r.after(world,150,'X03');await restore(r,clock);
  const heart=replays(r).find(e=>e.eventId==='X03');assert.ok(heart);
  r.discardReturns();
  const stop=entries(r,'return-stop').find(e=>e.voice===heart.voice);
  assert.ok(stop&&!stop.natural&&stop.audioTime<heart.audioTime);
  await r.dispose();
});

test('a wall-clock restore cannot start a return before the native release endpoint',async()=>{
  const {r,clock,ctx}=await setup();
  Object.defineProperty(ctx,'currentTime',{get:()=>clock.now()*.00098});
  await r.preload(ids);r.beginFilm(cues.V02);await r.play('P07',world);
  await restore(r,clock);
  const end=entries(r,'film-release')[0].rampEndAudio;
  assert.ok(entries(r,'film-restored')[0].atAudio<end);
  near(replays(r)[0].audioTime,end);await r.dispose();
});
