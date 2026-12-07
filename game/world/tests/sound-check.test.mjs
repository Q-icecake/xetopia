import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as audio from '../../audio/link.mjs';
import {createAudioRuntime,filmMixAt,filmVideoLevel} from '../../audio/runtime.mjs';
import {filmMusic} from '../src/film-catalog.ts';
import {waitForSoundCheck} from '../src/sound-check.ts';
import {FakeClock,FakeContext} from '../../../game-audio-staging/tests/fakes.mjs';

function ui(t) {
  class Element extends EventTarget {
    attrs = new Map(); disabled = false; hidden = false; value = '';
    classList = {toggle() {}};
    setAttribute(k,v) { this.attrs.set(k,v); }
    removeAttribute(k) { this.attrs.delete(k); }
    focus() { document.activeElement = this; }
  }
  const doc = new EventTarget(), win = new EventTarget();
  doc.querySelectorAll = () => [];
  win.matchMedia = () => ({matches:false});
  for (const [name, object] of [['window',win],['document',doc]]) {
    const old = Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{value:object,configurable:true});
    t.after(()=>{ if(old) Object.defineProperty(globalThis,name,old); else delete globalThis[name]; });
  }
  if (audio.filmMuted()) audio.toggleMute();
  const elements = Object.fromEntries(['[data-listen]','[data-start]','[data-silent]','input','output',
    '.sound-status','.sound-sample'].map(key => [key,new Element()]));
  const root = new Element();
  root.querySelector = k => elements[k];
  root.querySelectorAll = () => [];
  const key = code => { const e=Object.assign(new Event('keydown',{cancelable:true}),{code}); win.dispatchEvent(e); return e; };
  return {root,elements,key};
}
test('gate waits indefinitely for a click and consumes world and Escape input',async t => {
  const {root,elements,key} = ui(t); let started = false;
  const waiting = waitForSoundCheck(root).then(()=>{ started=true; });
  assert.equal(document.activeElement,elements['[data-start]']);
  for (const code of ['KeyD','KeyE','KeyF','KeyQ','KeyP','Escape']) assert.ok(key(code).defaultPrevented);
  await Promise.resolve(); assert.equal(started,false); assert.equal(root.hidden,false);
  elements['[data-start]'].dispatchEvent(new Event('click')); await waiting;
  assert.ok(root.hidden && started);
});
test('Space toggles an in-flight audition; M disables preview and Enter starts silently',async t => {
  const {root,elements,key}=ui(t), wait=waitForSoundCheck(root), listen=elements['[data-listen]'];
  key('Space'); assert.equal(listen.attrs.get('aria-pressed'),'true');
  key('Space'); assert.equal(listen.attrs.get('aria-pressed'),'false');
  key('KeyM'); assert.ok(listen.disabled); assert.equal(elements['[data-start]'].textContent,'소리 없이 시작하기');
  key('Space'); assert.equal(listen.attrs.get('aria-pressed'),'false');
  key('KeyM'); assert.ok(!listen.disabled);
  elements['[data-silent]'].dispatchEvent(new Event('click')); assert.ok(listen.disabled);
  key('Enter'); await wait; assert.ok(root.hidden && audio.filmMuted());
  audio.toggleMute();
});
test('every slider step applies the squared scale; mute restores the selected gain',async () => {
  const clock=new FakeClock(),ctx=new FakeContext(clock);
  const r=createAudioRuntime({contextFactory:()=>ctx,autoBind:false});
  await r.unlock();
  for(let value=0;value<=100;value+=10){
    const gain=(value/100)**2;
    assert.equal(audio.volumeGain(value),gain); r.setMasterScale(gain);
    assert.equal(ctx.gains[0].gain.value,gain); assert.equal(r.inspect().effectiveGains.master,gain);
    r.mute('master',true); assert.equal(ctx.gains[0].gain.value,0);
    r.mute('master',false); assert.equal(ctx.gains[0].gain.value,gain);
  }
  assert.equal(20*Math.log10(ctx.gains[0].gain.value),0); await r.dispose();
});
test('session value survives module reload, with a unity default and bounded input',async t => {
  const slots=new Map(), saved=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
    getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)}});
  t.after(()=>{if(saved)Object.defineProperty(globalThis,'sessionStorage',saved);else delete globalThis.sessionStorage;});
  const a=await import('../../audio/link.mjs?volume-session-one');
  assert.equal(a.gameVolume(),100);a.setGameVolume(49);
  const b=await import('../../audio/link.mjs?volume-session-two');
  assert.equal(b.gameVolume(),50);assert.equal(b.filmVolume(-8.36),audio.filmUnityGain(-8.36)*.25);
  assert.equal(b.filmVolume(4),.25);
  for(const [input,expected] of [[NaN,100],[-10,0],[120,100]])assert.equal(b.volumePercent(input),expected);
});
test('audition uses the actual opening cue, music playhead and media gain; creates no campaign voices',async () => {
  const clock=new FakeClock(),ctx=new FakeContext(clock);
  const r=createAudioRuntime({contextFactory:()=>ctx,autoBind:false,fetcher:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})});
  const cue=filmMusic.V00, second=60;
  assert.equal(r.inspect().contextState,'uncreated');assert.equal(r.inspect().film,null);
  const mix=await r.soundCheckSources('http://localhost/movie',cue,second,new AbortController().signal);
  const game=filmMixAt(cue,second*30);
  assert.equal(mix.musicGain,game.gain);assert.equal(mix.musicOffset,second-game.start/30);
  assert.equal(mix.filmDb,filmVideoLevel(cue,0));assert.equal(mix.filmDb,r.beginFilm(cue));
  assert.equal(r.inspect().pendingBackgrounds.length,0);
  await r.dispose();
});
test('only the existing developer entries bypass the gate; V00 and the world are created after it',async () => {
  const source=await readFile(new URL('../src/story-main.ts',import.meta.url),'utf8');
  const guard=source.indexOf("await waitForSoundCheck(");
  assert.ok(guard>0);
  assert.match(source,/if\(!segmentReview&&!firstActionPreview\)\{\s*await waitForSoundCheck\(/);
  assert.ok(source.indexOf(".src=filmFile('V00')")>guard);
  assert.ok(source.indexOf("films.request('V00')")>guard);
  assert.ok(source.indexOf('new Phaser.Game(')>guard);
  assert.ok(source.indexOf('audio.enterMap(')>guard);
  assert.match(source,/reviewStage==='island'\|\|reviewStage==='ice'\|\|reviewStage==='horror'/);
  assert.match(source,/location\.pathname==='\/checkpoints\/cp23-p3\/'&&new URLSearchParams\(location\.search\)\.get\('firstAction'\)==='gyaru'/);
});
