import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudioRuntime, BUS_PARENTS} from '../../audio/runtime.mjs';
import {EVENTS} from '../../audio/events.mjs';
import {FakeClock, FakeContext, FakeTarget, settle, deferred} from '../../../game-audio-staging/tests/fakes.mjs';

function fixture(options = {}) {
  const clock = new FakeClock(), context = new FakeContext(clock), urls = [];
  const runtime = createAudioRuntime({clock, contextFactory: () => context, autoBind: false,
    baseUrl: 'http://localhost/audio/', canPlayType: () => 'probably', random: () => 0,
    fetcher: async url => {urls.push(url); return {ok: true, arrayBuffer: async () => new ArrayBuffer(1)};}, ...options});
  return {clock, context, urls, runtime};
}

test('no eager context/assets; unlock drops old SFX and keeps only latest music per bus', async () => {
  const {runtime: r, context: c, urls} = fixture();
  assert.equal(r.inspect().contextState, 'uncreated');
  assert.equal(await r.play('P01'), false);
  await r.play('M01', 'old'); await r.play('M03', 'new'); await r.play('A02', 'new');
  assert.equal(urls.length, 0); await r.unlock();
  assert.deepEqual(r.inspect().voices.map(v => v.eventId).sort(), ['A02', 'M03']);
  assert.equal(c.sources.length, 2); await r.dispose();
});
test('prepared loop files loop natively, without wall-clock restart', async () => {
  for (const id of ['M01', 'M05', 'A01', 'A02', 'A04']) {
    const {runtime: r, context: c, clock, urls} = fixture(); await r.unlock(); await r.play(id);
    assert.equal(c.sources[0].loop, true); assert.match(urls[0], /_loop\.ogg$/);
    clock.advance(30000); assert.equal(c.sources.length, 1); await r.dispose();
  }
});
test('B02/B04/B06/B15 play to end then wait exactly 1.5 seconds', async () => {
  for (const id of ['M02', 'M03', 'M04', 'M06']) {
    const {runtime: r, context: c, clock} = fixture(); await r.unlock(); await r.play(id);
    assert.equal(c.sources[0].loop, false); clock.advance(1000); assert.equal(c.sources.length, 1);
    clock.advance(1499); assert.equal(c.sources.length, 1); clock.advance(1); assert.equal(c.sources.length, 2); await r.dispose();
  }
});
test('S61 waits 8–25 seconds initially and after full natural tail; never loops', async () => {
  for (const [random, wait] of [[() => 0, 8000], [() => 1, 25000]]) {
    const {runtime: r, context: c, clock} = fixture({random}); await r.unlock(); await r.play('A03');
    clock.advance(wait - 1); assert.equal(c.sources.length, 0); clock.advance(1); assert.equal(c.sources.length, 1);
    assert.equal(c.sources[0].loop, false); clock.advance(1000 + wait - 1); assert.equal(c.sources.length, 1);
    clock.advance(1); assert.equal(c.sources.length, 2); await r.dispose();
  }
});
test('same music keeps position, transfers scene ownership; transition fades over 0.8 seconds', async () => {
  const {runtime: r, context: c, clock} = fixture(); await r.unlock(); await r.play('M03', 'ice');
  clock.advance(300); await r.play('M07', 'ending'); r.stopScene('ice');
  assert.equal(c.sources.length, 1); assert.equal(c.sources[0].stopped, false);
  await r.play('M01', 'gyaru'); assert.equal(c.sources.length, 2);
  assert.equal(r.inspect().voices.filter(v => v.retiring).length, 1);
  assert(c.sources[0].connections[0].gain.calls.some(call => call[0] === 'ramp' && call[1] === 0 && call[2] === 1.1));
  clock.advance(799); assert.equal(c.sources[0].stopped, false);
  clock.advance(1); assert.equal(r.inspect().voices.length, 1); await r.dispose();
});
test('audio position and gap countdown freeze during pause, with independent pause reasons', async () => {
  const {runtime: r, context: c, clock} = fixture(); await r.unlock(); await r.play('M02');
  clock.advance(400); await r.pause(); const at = c.currentTime; clock.advance(5000);
  assert.equal(c.currentTime, at); await r.pause('hidden'); await r.resume(); assert.equal(c.state, 'suspended');
  await r.resume('hidden'); clock.advance(600); assert.equal(c.sources.length, 1);
  clock.advance(500); await r.pause(); clock.advance(9000); await r.resume();
  clock.advance(999); assert.equal(c.sources.length, 1); clock.advance(1); assert.equal(c.sources.length, 2); await r.dispose();
});
test('stopScene cancels queued, active and interval work, preserving another scene', async () => {
  const {runtime: r, context: c, clock} = fixture(); await r.play('M05', 'puzzle'); r.stopScene('puzzle');
  await r.unlock(); assert.equal(c.sources.length, 0);
  await r.play('M01', 'world'); await r.play('A03', 'puzzle'); await r.play('P01', 'puzzle'); r.stopScene('puzzle');
  clock.advance(50000); assert.deepEqual(r.inspect().voices.map(v => v.scene), ['world']); await r.dispose();
});
test('same-sound aliases share cooldown and voice limit, even during asynchronous fetch', async () => {
  const gate = deferred(); const {runtime: r, clock, context: c} = fixture({fetcher: async () => {await gate.promise;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};}});
  await r.unlock(); const first = r.play('W13'); assert.equal(await r.play('X07'), false);
  clock.advance(80); const second = r.play('W13'); clock.advance(80); assert.equal(await r.play('X07'), false);
  gate.resolve(); assert.equal(await first, true); assert.equal(await second, true); assert.equal(c.sources.length, 2);
  clock.advance(1000); assert.equal(await r.play('X07'), true); await r.dispose();
});
test('zero-argument input API rejects correctness, cells and option objects', async () => {
  const {runtime: r, context: c, clock} = fixture(); await r.unlock(); const puzzle = r.scene('puzzle');
  assert.equal(puzzle.input.length, 0);
  for (const forbidden of [true, false, {correct: true}, {cell: 1}, 3, 'solved']) assert.equal(await puzzle.input(forbidden), false);
  assert.equal(c.sources.length, 0); assert.equal(await puzzle.input(), true); clock.advance(100);
  assert.equal(await puzzle.input(), true); assert.equal(c.sources[0].buffer, c.sources[1].buffer);
  assert.equal(await r.play('P01', {correct: true}), false); await r.dispose();
});
test('unsupported OGG uses MP3; OGG decode failure falls back and all failures stay contained', async () => {
  const a = fixture({canPlayType: () => ''}); await a.runtime.unlock(); await a.runtime.play('P01');
  assert.match(a.urls[0], /\.mp3$/); assert.equal(a.urls.length, 1); await a.runtime.dispose();
  const b = fixture(); let calls = 0; b.context.decodeAudioData = async () => {if (++calls === 1) throw Error('bad ogg');return {duration:1};};
  await b.runtime.unlock(); assert.equal(await b.runtime.play('P01'), true); assert.equal(b.urls.length, 2);
  assert.equal(b.runtime.inspect().diagnostics.length, 1); await b.runtime.dispose();
  const d = fixture({fetcher: async () => {throw Error('missing');}, logger: () => {throw Error('logger');}});
  await d.runtime.unlock(); assert.equal(await d.runtime.play('P01'), false); assert.equal(d.runtime.inspect().pendingEffects, 0); await d.runtime.dispose();
});
test('preload only requested scene IDs, deduplicates sound IDs, bounds decoded cache', async () => {
  const {runtime: r, urls, context: c} = fixture({maxCachedBuffers: 2});
  await r.preload(['W13', 'X07', 'unknown']); assert.equal(urls.length, 1); assert.equal(c.sources.length, 0);
  await r.preload(['W01','W02']); assert.equal(urls.length, 3); assert.equal(r.inspect().cachedSounds.length, 2); await r.dispose();
});
test('cache pressure between boss attempts keeps the native impact start synchronous', async () => {
  const {runtime, urls, context} = fixture({maxCachedBuffers: 4});
  await runtime.unlock();
  await runtime.preload(['X08', 'X10', 'W02', 'P03', 'X05', 'W01']);
  const fetchCount = urls.length;
  const playing = runtime.play('X08', 'boss:retry');
  assert.equal(context.sources.length, 1);
  assert.equal(urls.length, fetchCount);
  assert.equal(await playing, true);
  assert(runtime.inspect().cachedSounds.length <= 4);
  await runtime.dispose();
});
test('late SFX load cannot play after scene close or pause/resume', async () => {
  for (const action of ['stop', 'pause']) {
    const gate = deferred(); const {runtime:r,context:c} = fixture({fetcher:async()=>{await gate.promise;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};}});
    await r.unlock(); const pending = r.play('P01','puzzle');
    if(action==='stop')r.stopScene('puzzle');else{await r.pause();await r.resume();}
    gate.resolve(); assert.equal(await pending,false);assert.equal(c.sources.length,0);await r.dispose();
  }
});
test('out-of-order music loads honor latest request and cancelled scenes', async () => {
  const gates = new Map(); const {runtime:r,context:c} = fixture({fetcher:async url=>{const gate=deferred();gates.set(url,gate);await gate.promise;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};}});
  await r.unlock();const first=r.play('M01','a'),second=r.play('M02','b'); await settle();
  [...gates.values()][1].resolve();assert.equal(await second,true);[...gates.values()][0].resolve();assert.equal(await first,false);
  assert.equal(c.sources.length,1);assert.equal(r.inspect().voices[0].eventId,'M02');await r.dispose();
});
test('same pending background request does not create duplicate voices', async () => {
  const gate=deferred(); const {runtime:r,context:c}=fixture({fetcher:async()=>{await gate.promise;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};}});
  await r.unlock(); const first=r.play('M01'),second=r.play('M01');gate.resolve();await Promise.all([first,second]);assert.equal(c.sources.length,1);await r.dispose();
});
test('bus routing starts at 0 dB, UI obeys SFX; master mute preserves volume', async () => {
  const {runtime:r,context:c}=fixture();await r.unlock();
  assert(Object.values(r.inspect().buses).every(b=>b.db===0&&!b.muted));
  assert.deepEqual(BUS_PARENTS,{master:null,bgm:'master',amb:'master',sfx:'master',ui:'sfx'});
  assert.equal(c.gains[4].connections[0],c.gains[3]);r.setVolume('master',-12);r.mute('master');assert.equal(c.gains[0].gain.value,0);
  r.mute('master',false);assert.equal(c.gains[0].gain.value,10**(-12/20));assert.equal(r.setVolume('sfx',NaN),false);await r.dispose();
});
test('lifecycle unlock keys/click/touch; blur + hidden do not clear external manual pause', async () => {
  const doc=new FakeTarget(),win=new FakeTarget();const {runtime:r,context:c}=fixture({autoBind:true,document:doc,window:win});
  doc.emit('keydown',{repeat:true});await settle();assert.equal(c.resumes,0);
  doc.emit('touchstart');await settle();assert.equal(r.inspect().unlocked,true);
  await r.pause();const resumes=c.resumes;doc.emit('click');await settle();assert.equal(c.resumes,resumes);
  win.emit('blur');doc.hidden=true;doc.emit('visibilitychange');await settle();
  doc.hidden=false;doc.emit('visibilitychange');win.emit('focus');await settle();assert.equal(c.state,'suspended');
  await r.resume();assert.equal(c.state,'running');await r.dispose();assert.equal(doc.count+win.count,0);
});
test('interval pause, crossfade pause and dispose leave no scheduled work', async () => {
  const {runtime:r,context:c,clock}=fixture();await r.unlock();await r.play('A03');clock.advance(3000);await r.pause();clock.advance(10000);await r.resume();
  clock.advance(4999);assert.equal(c.sources.length,0);clock.advance(1);assert.equal(c.sources.length,1);
  await r.play('M01');await r.play('M05');clock.advance(200);await r.pause();clock.advance(10000);assert.equal(r.inspect().voices.length,3);
  await r.resume();clock.advance(600);assert.equal(r.inspect().voices.length,2);await r.dispose();assert.equal(clock.jobs.size,0);
  assert.equal(await r.play('M01'),false);assert.equal(await r.unlock(),false);
});
test('missing Web Audio is silent and nonfatal', async () => {
  const {runtime:r}=fixture({contextFactory:()=>{throw Error('unsupported');}});
  assert.equal(await r.unlock(),false);assert.equal(await r.play('P01'),false);assert.equal((await r.preload(['P01']))[0].loaded,false);await r.dispose();
});
test('catalog policy covers all prescribed mode families', () => {
  assert.equal(Object.values(EVENTS).filter(e=>e.mode==='loop').length,5);
  assert.equal(Object.values(EVENTS).filter(e=>e.mode==='gap').length,5);
  assert.equal(Object.values(EVENTS).filter(e=>e.mode==='interval').length,1);
});
test('rapid A to B to A transition reuses fading A without duplicate sound or restart', async () => {
  const {runtime:r,context:c,clock}=fixture();await r.unlock();await r.play('M01','a');clock.advance(100);
  const original=c.sources[0];await r.play('M05','b');clock.advance(200);await r.play('M01','a2');
  assert.equal(c.sources.length,2);assert.equal(original.stopped,false);
  assert.equal(r.inspect().voices.filter(v=>v.soundId==='B09').length,1);
  r.stopScene('a');clock.advance(800);assert.equal(original.stopped,false);assert.equal(r.inspect().voices.length,1);await r.dispose();
});
test('pending background decode resumes after pause and cannot survive disposed scene',async()=>{
  for(const stop of [false,true]){
    const gate=deferred();const {runtime:r,context:c}=fixture({fetcher:async()=>{await gate.promise;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};}});
    await r.unlock();const pending=r.play('M01','world');await r.pause();if(stop)r.stopScene('world');gate.resolve();assert.equal(await pending,false);
    await r.resume();assert.equal(c.sources.length,stop?0:1);await r.dispose();
  }
});
