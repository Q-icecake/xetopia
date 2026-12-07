import test from 'node:test';
import assert from 'node:assert/strict';
import {showFilm} from '../src/film-player.ts';
import {FilmDirector} from '../src/film-director.ts';
import {filmIds, firstViewRequired} from '../src/film-catalog.ts';

function session() {
  const director = new FilmDirector();
  assert.equal(director.inspect().V00.state,'idle');
  return {director,film:director.request('V00')};
}

test('first view ignores button and Escape, only ended records a complete view once', () => {
  const {film,director} = session();
  for (const reason of ['button','escape']) assert.equal(film.finish('skipped',reason),false);
  assert.equal(film.inspect().state,'waiting');
  film.playing(); film.waiting(); film.playing();
  assert.equal(film.inspect().state,'playing');
  assert.equal(director.request('V01'),null);
  assert.ok(film.finish('ended','ended'));
  assert.equal(film.finish('ended','ended'),false);
  assert.equal(director.request('V00'),null);
});
for (const reason of ['button','escape']) test('repeat view skips via '+reason, () => {
  const {film:first,director} = session();
  first.finish('ended','ended');
  const film=director.request('V00',false);
  assert.equal(film.inspect().skipAllowed,true);
  assert.ok(film.finish('skipped',reason));
  assert.deepEqual(film.inspect(),{state:'skipped',reason,seenBefore:true,skipAllowed:false});
  assert.equal(session().film.inspect().skipAllowed,false);
});
test('media failure releases the gate and ignores late ended events', () => {
  const {film,director} = session();
  assert.ok(film.finish('failed','media-error'));
  film.playing();
  assert.equal(film.active,false);
  assert.equal(film.finish('ended','ended'),false);
  assert.equal(director.request('V00',false).seenBefore,false);
});
test('every cue is once per run, immediate skipping follows the approved six required films', () => {
  const director=new FilmDirector();
  assert.equal(new Set(filmIds).size,25);
  assert.deepEqual(filmIds.filter(firstViewRequired),['V00','V05','V10','V15','V20','V21']);
  for (const id of filmIds) {
    const film=director.request(id);
    assert.equal(film.inspect().skipAllowed,!firstViewRequired(id));
    assert.equal(film.finish('skipped','button'),!firstViewRequired(id));
    if(film.active)film.finish('ended','ended');
    assert.equal(director.request(id),null);
    const repeat=director.request(id,false);
    assert.equal(repeat.inspect().skipAllowed,true);
    repeat.finish('skipped','escape');
  }
});

// Exercise the actual media listeners and watchdog with a visible clock and a
// play() that can stay pending. No decoding or wall-clock sleeps are needed.
function mounted(t, hidden = false) {
  t.mock.timers.enable({apis: ['Date', 'setTimeout']});
  const box = () => ({left: 0, top: 0, width: 960, height: 600});
  const button = () => Object.assign(new EventTarget(), {hidden: true, focus() {}});
  const play = button(), skip = button(), viewport = {
    getBoundingClientRect: box, classList: {add() {}, remove() {}, replace() {}}
  };
  let calls = 0;
  const media = Object.assign(new EventTarget(), {
    currentTime: 0, pause() {}, play() { calls++; return new Promise(() => {}); }
  });
  const nodes = {'video': media, '[data-film-play]': play, '[data-film-skip]': skip};
  const layer = Object.assign(button(), {style: {}, dataset:{}, setAttribute(){}, showModal(){}, close(){},
    parentElement: viewport, querySelector: s => nodes[s]});
  const doc = Object.assign(new EventTarget(), {hidden, querySelector: () => layer});
  const win = Object.assign(new EventTarget(), {setTimeout, clearTimeout, performance: {now: Date.now}});
  const globals = {window: win, document: doc, ResizeObserver: class {observe() {} disconnect() {}}};
  for (const [name, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, {configurable: true, value});
    t.after(() => { if (previous) Object.defineProperty(globalThis, name, previous); else delete globalThis[name]; });
  }
  const {film} = session();
  showFilm(film, {getBoundingClientRect: box}, () => {});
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

test('hidden tabs and focus loss independently hold startup and preserve its remaining allowance', t => {
  const m = mounted(t, true);
  assert.equal(m.attempts(), 0);
  m.media.dispatchEvent(new Event('loadeddata'));
  m.tick(12000); assert.equal(m.play.hidden, true);
  m.visibility(false);
  assert.equal(m.attempts(), 1);
  m.tick(900); m.win.dispatchEvent(new Event('blur'));
  m.tick(300); m.visibility(true); m.tick(12000);
  assert.equal(m.play.hidden, true);
  m.visibility(false); m.tick(12000); assert.equal(m.play.hidden, true);
  assert.equal(m.attempts(),1);
  m.win.dispatchEvent(new Event('focus'));
  m.tick(1099); assert.equal(m.play.hidden, true);
  m.tick(1); assert.equal(m.play.hidden, false);
  assert.equal(m.attempts(), 2);
});

test('no first frame releases the game at eight visible seconds', t => {
  const m=mounted(t);
  m.tick(7999);assert.ok(m.film.active);
  m.tick(1);assert.equal(m.film.inspect().reason,'first-frame-timeout');
  m.media.dispatchEvent(new Event('ended'));
  assert.equal(m.film.inspect().state,'failed');
});
