import test from 'node:test';
import assert from 'node:assert/strict';
import {Opening, showOpening} from '../src/film-player.ts';

function session(stored = null) {
  const writes = [];
  const film = new Opening(() => ({
    getItem(key) { assert.equal(key, 'xetopia.film.V00.seen'); return stored; },
    setItem(key, value) { writes.push([key, value]); }
  }));
  assert.equal(film.inspect().state, 'idle');
  film.start();
  return {film, writes};
}

test('first view ignores button and Escape, only ended records a complete view once', () => {
  const {film,writes} = session();
  for (const reason of ['button','escape']) assert.equal(film.finish('skipped',reason),false);
  assert.equal(film.inspect().state,'waiting');
  film.playing(); film.waiting(); film.playing();
  assert.equal(film.inspect().state,'playing');
  assert.deepEqual(writes,[]);
  assert.ok(film.finish('ended','ended'));
  assert.equal(film.finish('ended','ended'),false);
  assert.deepEqual(writes,[['xetopia.film.V00.seen','1']]);
});
for (const reason of ['button','escape']) test('repeat view skips via '+reason, () => {
  const {film,writes} = session('1');
  assert.equal(film.inspect().skipAllowed,true);
  assert.ok(film.finish('skipped',reason));
  assert.deepEqual(film.inspect(),{state:'skipped',reason,seenBefore:true,skipAllowed:false});
  assert.deepEqual(writes,[]);
});
test('media failure releases the gate and ignores late ended events', () => {
  const {film,writes} = session();
  assert.ok(film.finish('failed','media-error'));
  film.playing();
  assert.equal(film.active,false);
  assert.equal(film.finish('ended','ended'),false);
  assert.deepEqual(writes,[]);
});
test('a blocked sessionStorage getter or write permits first-view completion', () => {
  const denied = () => {throw new DOMException('denied','SecurityError');};
  for (const access of [denied,()=>({getItem:denied,setItem:denied})]) {
    const film = new Opening(access);
    film.start();
    assert.equal(film.inspect().skipAllowed,false);
    assert.ok(film.finish('ended','ended'));
    assert.equal(film.active,false);
  }
});

// Exercise the actual media listeners and watchdog with a visible clock and a
// play() that can stay pending. No decoding or wall-clock sleeps are needed.
function mounted(t, hidden = false) {
  t.mock.timers.enable({apis: ['Date', 'setTimeout']});
  const box = () => ({left: 0, top: 0, width: 960, height: 600});
  const button = () => Object.assign(new EventTarget(), {hidden: true, focus() {}});
  const play = button(), skip = button(), viewport = {
    getBoundingClientRect: box, classList: {remove() {}, replace() {}}
  };
  let calls = 0;
  const media = Object.assign(new EventTarget(), {
    currentTime: 0, pause() {}, play() { calls++; return new Promise(() => {}); }
  });
  const nodes = {'video': media, '[data-film-play]': play, '[data-film-skip]': skip};
  const layer = Object.assign(button(), {style: {}, parentElement: viewport, querySelector: s => nodes[s]});
  const doc = Object.assign(new EventTarget(), {hidden, querySelector: () => layer});
  const win = Object.assign(new EventTarget(), {setTimeout, clearTimeout, performance: {now: Date.now}});
  const globals = {window: win, document: doc, ResizeObserver: class {observe() {} disconnect() {}}};
  for (const [name, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, {configurable: true, value});
    t.after(() => { if (previous) Object.defineProperty(globalThis, name, previous); else delete globalThis[name]; });
  }
  const {film} = session();
  showOpening(film, {getBoundingClientRect: box}, () => {});
  return {win, media, play, film, attempts: () => calls, tick: ms => t.mock.timers.tick(ms),
    visibility(value) { doc.hidden = value; doc.dispatchEvent(new Event('visibilitychange')); }};
}

test('a pending play gets the same manual control at 2000 visible ms, click retries', t => {
  const m = mounted(t);
  m.tick(1500); // Loading time does not consume the first-frame allowance.
  m.media.dispatchEvent(new Event('loadeddata'));
  m.tick(1999); assert.equal(m.play.hidden, true);
  m.tick(1); assert.equal(m.play.hidden, false);
  m.tick(11000); assert.equal(m.film.inspect().state, 'waiting');
  m.play.dispatchEvent(new Event('click'));
  assert.equal(m.attempts(), 2);
  assert.equal(m.play.hidden, true);
  assert.equal(m.film.inspect().skipAllowed, false);
  m.media.currentTime = .1;
  m.media.dispatchEvent(new Event('playing'));
  m.media.dispatchEvent(new Event('timeupdate'));
  m.tick(2000);
  assert.equal(m.film.inspect().state, 'playing');
  assert.equal(m.play.hidden, true);
});

test('media time at the deadline proves startup even before a timeupdate is delivered', t => {
  const m = mounted(t);
  m.media.dispatchEvent(new Event('loadeddata'));
  m.media.currentTime = .12;
  m.tick(2000);
  assert.equal(m.play.hidden, true);
  m.tick(9999); assert.equal(m.film.active, true);
  m.tick(1); assert.equal(m.film.inspect().reason, 'stalled');
});

test('only hidden tabs suspend startup and preserve the unused visible time', t => {
  const m = mounted(t, true);
  assert.equal(m.attempts(), 0);
  m.media.dispatchEvent(new Event('loadeddata'));
  m.tick(12000); assert.equal(m.play.hidden, true);
  m.visibility(false);
  assert.equal(m.attempts(), 1);
  m.tick(900); m.win.dispatchEvent(new Event('blur'));
  m.tick(300); m.visibility(true); m.tick(12000);
  assert.equal(m.play.hidden, true);
  m.visibility(false); m.tick(799); assert.equal(m.play.hidden, true);
  m.tick(1); assert.equal(m.play.hidden, false);
  assert.equal(m.attempts(), 2);
});
