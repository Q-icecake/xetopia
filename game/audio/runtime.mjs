import {EVENTS, GAME_EVENTS, SUCCESS_IDS} from './events.mjs';

export const BUS_PARENTS = Object.freeze({master: null, bgm: 'master', amb: 'master', sfx: 'master', ui: 'sfx'});
const dbGain = db => 10 ** (db / 20);
const rewardGain = dbGain(-6), rewardRelease = .4;
const systemClock = {now: () => performance.now(), setTimeout: (fn, ms) => setTimeout(fn, ms), clearTimeout: id => clearTimeout(id)};
const clamp = x => Math.min(1, Math.max(0, x));
const returnEffects = new Set(['P06', 'W10', 'P07', 'X03']);
const mapExitFilms = new Set(['V05', 'V10', 'V15', 'V20', 'V21']);
function isMapReturn(id, origin) {
  // Opening a puzzle and evading a boss attack reuse two of the reward samples.
  return returnEffects.has(id) && !(id === 'W10' && origin.startsWith('puzzle:')) &&
    !(id === 'X03' && origin.startsWith('boss:'));
}

export function filmMixAt(cue, frame) {
  if (cue.entry) {
    const [start, end] = cue.entry;
    const gain = dbGain(-10) * clamp((frame - start) / (end - start));
    return {gain, phase:1, start, db:gain > 0 ? 20 * Math.log10(gain) : null};
  }
  const points = cue.duck;
  const i = points.findIndex(([f]) => f > frame);
  const [left, a] = points[i < 0 ? points.length-1 : Math.max(0, i-1)];
  const [right, b] = i < 0 ? [left,a] : points[i];
  const db = right === left ? a : a + (b-a)*clamp((frame-left)/(right-left));
  if (cue.before === cue.after) return {gain:dbGain(db), phase:1, start:0, db};
  const start = cue.start ?? cue.center - cue.frames/2;
  const end = cue.end ?? cue.center + cue.frames/2;
  const phase = frame <= cue.center ? .5*clamp((frame-start)/(cue.center-start))
    : .5 + .5*clamp((frame-cue.center)/(end-cue.center));
  return {gain:dbGain(db), phase, start, db};
}

export function filmVideoLevel(cue, seconds) {
  const levels = cue.gainByHalfSecond;
  if (!levels?.length) return cue.videoGainDb ?? 0;
  const t = (Math.max(0,seconds) % cue.periodSeconds)*2, i = Math.min(levels.length-1,Math.floor(t));
  const next = i+1 < levels.length ? i+1 : 0;
  const width = next ? 1 : cue.periodSeconds*2-i;
  return levels[i]+(levels[next]-levels[i])*clamp((t-i)/width);
}

/** No game state, answers, validators, storage, packages or eager asset requests. */
export function createAudioRuntime({
  events = EVENTS, baseUrl = new URL('./', import.meta.url),
  contextFactory = () => new (globalThis.AudioContext || globalThis.webkitAudioContext)(),
  fetcher = (...args) => globalThis.fetch(...args),
  canPlayType = type => globalThis.document?.createElement('audio').canPlayType(type) ?? '',
  clock = systemClock, random = Math.random, logger = () => {}, crossfadeSeconds = 0.8,
  maxCachedBuffers = 24, document: doc = globalThis.document, window: win = globalThis.window,
  autoBind = true, trace = false,
} = {}) {
  let context, unlocked = false, disposed = false, unlocking, pauseEpoch = 0, serial = 0;
  const buses = new Map(Object.entries(BUS_PARENTS).map(([id]) => [id, {db: 0, muted: false, node: null}]));
  let masterScale = 1;
  const busGain = bus => bus.muted ? 0 : dbGain(bus.db) * (bus === buses.get('master') ? masterScale : 1);
  const cache = new Map(), inFlight = new Map(), voices = new Set(), reservations = new Set();
  // Keep the six short hit-stop effects decoded across a boss retry.
  const impactSounds = new Set(['W04', 'W05', 'W06', 'X04', 'X08', 'X10'].map(id => events[id]?.soundId));
  const backgrounds = new Map(), desired = new Map(), lastPlay = new Map(), generations = new Map();
  // Key feedback by the originating attempt/map, even when its tail is owned by a transition.
  const feedbackStarts = new Map();
  const reasons = new Set(), timers = new Set(), listeners = [], diagnostics = [];
  const recording = trace ? [] : null;
  function record(kind, detail = {}) {
    if (!recording) return;
    if (recording.length >= 24000) recording.splice(0, 4000);
    recording.push({kind, at:clock.now(), ...detail});
  }
  let musicDuck, film, filmGeneration = 0;
  const heldReturns = new Map(), delayedReturns = new Map();
  let returnOrder = 0, mapEpoch = 0, replayAfter = 0;
  const filmGates = new Map();
  const rewards = new Set(), warmScenes = new Map();
  let contextSync = Promise.resolve();
  const report = (code, detail = '') => {
    const entry = {code, detail: String(detail)};
    diagnostics.push(entry); if (diagnostics.length > 50) diagnostics.shift();
    try { logger(entry); } catch { /* Diagnostics must never affect play. */ }
  };
  const paused = () => reasons.size > 0;
  const generation = scene => generations.get(scene) ?? 0;
  const safeDisconnect = node => { try { node?.disconnect(); } catch {} };
  function ensureContext() {
    if (context || disposed) return context;
    try {
      context = contextFactory();
      for (const bus of buses.values()) bus.node = context.createGain();
      for (const [id, parent] of Object.entries(BUS_PARENTS)) {
        const bus = buses.get(id);
        bus.node.gain.value = busGain(bus);
        if (id === 'bgm') {
          musicDuck = context.createGain();
          bus.node.connect(musicDuck);
        }
        if (['bgm','amb','sfx'].includes(id)) {
          const gate = context.createGain();
          if (film && !film.releasing && id !== 'bgm') gate.gain.value = 0;
          filmGates.set(id, gate);
          (id === 'bgm' ? musicDuck : bus.node).connect(gate);
          gate.connect(buses.get(parent).node);
        } else bus.node.connect(parent ? buses.get(parent).node : context.destination);
      }
      return context;
    } catch (error) { report('context-unavailable', error.message); context = undefined; return null; }
  }
  const syncContext = () => {
    contextSync = contextSync.then(async () => {
      if (!context || disposed) return;
      try {
        if (paused() || !unlocked) { if (context.state === 'running') await context.suspend(); }
        else if (context.state !== 'running') await context.resume();
      } catch (error) { report('context-state', error.message); }
    });
    return contextSync;
  };
  function arm(timer) {
    if (paused() || disposed || timer.cancelled) return;
    timer.due = clock.now() + timer.remaining;
    timer.id = clock.setTimeout(() => {
      timer.id = null; timers.delete(timer);
      if (!timer.cancelled && !disposed) {
        try { timer.fn(); } catch (error) { report('timer-failed', error.message); }
      }
    }, timer.remaining);
  }
  function schedule(ms, fn) {
    const timer = {remaining: ms, due: 0, id: null, fn, cancelled: false};
    timers.add(timer); arm(timer); return timer;
  }
  function cancelTimer(timer) {
    if (!timer) return;
    timer.cancelled = true; if (timer.id !== null) clock.clearTimeout(timer.id);
    timers.delete(timer);
  }
  function pause(reason = 'manual') {
    if (disposed || typeof reason !== 'string') return Promise.resolve(false);
    const wasPaused = paused(); reasons.add(reason);
    if (!wasPaused) {
      pauseEpoch++;
      for (const timer of timers) if (timer.id !== null) {
        timer.remaining = Math.max(0, timer.due - clock.now());
        clock.clearTimeout(timer.id); timer.id = null;
      }
    }
    return syncContext();
  }
  async function resume(reason = 'manual') {
    if (disposed || typeof reason !== 'string') return false;
    const wasPaused = paused(); reasons.delete(reason);
    await syncContext();
    if (wasPaused && !paused() && !disposed) {
      for (const timer of timers) if (timer.id === null) arm(timer);
      if (unlocked) await flushBackgrounds();
      updateFilm();
      void replayReturns();
    }
    return !paused();
  }
  async function unlock() {
    if (disposed) return false;
    if (unlocking) {
      if (context?.state === 'suspended' && globalThis.navigator?.userActivation?.isActive) {
        void context.resume().catch(error => report('unlock-failed',error.message));
      }
      return unlocking;
    }
    if (unlocked) { await syncContext(); if (!paused()) await flushBackgrounds(); return true; }
    const ctx = ensureContext(); if (!ctx) return false;
    // Invoke resume immediately inside the input handler, before any await.
    let activation;
    try { activation = ctx.resume(); } catch (error) { report('unlock-failed', error.message); return false; }
    unlocking = (async () => {
      try {
        await activation;
        unlocked = ctx.state === 'running';
        await syncContext();
        if (unlocked && !paused()) {
          for (const [scene, ids] of warmScenes) void preload(ids, scene);
          await flushBackgrounds();
          updateFilm();
          void replayReturns();
        }
        return unlocked;
      } catch (error) { report('unlock-failed', error.message); return false; }
      finally { unlocking = null; }
    })();
    return unlocking;
  }
  async function load(def) {
    const key = def.soundId;
    if (cache.has(key)) { const buffer = cache.get(key); cache.delete(key); cache.set(key, buffer); return buffer; }
    if (inFlight.has(key)) return inFlight.get(key);
    const ctx = ensureContext(); if (!ctx) return null;
    const job = (async () => {
      let ogg = false;
      try { ogg = !!canPlayType('audio/ogg; codecs="vorbis"'); } catch {}
      const formats = ogg ? ['ogg', 'mp3'] : ['mp3'];
      for (const format of formats) {
        try {
          const response = await fetcher(new URL(def.files[format], baseUrl).href);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
          if (disposed) return null;
          cache.set(key, buffer);
          if (cache.size > Math.max(1, maxCachedBuffers)) {
            const oldestOther = [...cache.keys()].find(id => !impactSounds.has(id));
            cache.delete(oldestOther ?? cache.keys().next().value);
          }
          return buffer;
        } catch (error) { report('asset-failed', `${def.soundId}/${format}: ${error.message}`); }
      }
      return null;
    })();
    inFlight.set(key, job);
    try { return await job; } finally { inFlight.delete(key); }
  }
  async function preload(eventIds, scene) {
    if (disposed || !Array.isArray(eventIds)) return [];
    const defs = [...new Map(eventIds.filter(id => events[id]).map(id => [events[id].soundId, events[id]])).values()];
    // Sequential scene-local requests avoid a burst of the full catalog.
    const results = [];
    for (const def of defs) {
      if (disposed || (scene !== undefined && warmScenes.get(scene) !== eventIds)) break;
      results.push({soundId: def.soundId, loaded: !!await load(def)});
    }
    return results;
  }
  function prepare(scene, ids) {
    warmScenes.set(scene, ids);
    if (unlocked) void preload(ids, scene);
  }
  function releaseReward(voice) {
    cancelTimer(voice.duckTimer);
    if (!rewards.delete(voice) || rewards.size || disposed || (film && !film.releasing)) return;
    const t = context.currentTime, gain = musicDuck.gain;
    gain.cancelScheduledValues(t); gain.setValueAtTime(rewardGain, t);
    gain.linearRampToValueAtTime(1, t + rewardRelease);
    record('duck', {db:0, rampMs:400});
  }
  function duckFor(voice) {
    if (!SUCCESS_IDS.includes(voice.def.id)) return;
    rewards.add(voice);
    const t = context.currentTime;
    musicDuck.gain.cancelScheduledValues(t);
    musicDuck.gain.setValueAtTime(rewardGain, t);
    record('duck', {db:-6, gain:dbGain(-6), eventId:voice.def.id});
    voice.duckTimer = schedule(2500, () => releaseReward(voice));
  }
  function stopVoice(voice, reason) {
    if (voice.stopped) return;
    if (recording && voice.returnSound) record('return-stop', {eventId:voice.def.id, voice:voice.id,
      natural:reason === 'ended', audioTime:context.currentTime});
    voice.stopped = true; releaseReward(voice); cancelTimer(voice.timer); cancelTimer(voice.fadeTimer);
    if (voice.source) { voice.source.onended = null; try { voice.source.stop(); } catch {} safeDisconnect(voice.source); }
    safeDisconnect(voice.gain); voices.delete(voice);
    if (backgrounds.get(voice.def.bus) === voice) backgrounds.delete(voice.def.bus);
  }
  function fade(voice, target, seconds) {
    const now = context.currentTime, param = voice.gain.gain, prior = voice.envelope;
    const from = prior ? prior.from + (prior.to - prior.from) * Math.max(0, Math.min(1, (now - prior.start) / prior.duration)) : param.value;
    param.cancelScheduledValues(now); param.setValueAtTime(from, now);
    if (seconds > 0) param.linearRampToValueAtTime(target, now + seconds);
    else param.setValueAtTime(target, now);
    voice.envelope = {from, to: target, start: now, duration: Math.max(seconds, 0.0001)};
  }
  const interval = def => def.intervalMs[0] + Math.max(0, Math.min(1, random())) * (def.intervalMs[1] - def.intervalMs[0]);
  function playCycle(voice, when = 0, offset = 0) {
    if (voice.stopped || disposed) return;
    try {
      const source = context.createBufferSource(); voice.source = source;
      source.buffer = voice.buffer; source.loop = voice.def.mode === 'loop'; source.connect(voice.gain);
      source.onended = () => {
        safeDisconnect(source); if (voice.source === source) voice.source = null;
        if (voice.stopped || disposed || voice.retiring) return;
        if (voice.def.mode === 'oneshot') stopVoice(voice, 'ended');
        else if (voice.def.mode !== 'loop') voice.timer = schedule(voice.def.mode === 'gap' ? voice.def.gapMs : interval(voice.def), () => playCycle(voice));
      };
      const nativeAt = recording ? clock.now() : 0;
      const audioNow = context.currentTime;
      source.start(when, offset);
      voice.startedAt = Math.max(audioNow, when);
      voice.offset = offset;
      if (recording) record('start', {eventId:voice.def.id, soundId:voice.def.soundId, scene:voice.scene, nativeAt,
        audioTime:voice.startedAt, voice:voice.id, loop:source.loop,
        simultaneous:[...voices].filter(v => v.source && v.def.soundId === voice.def.soundId).length});
      if (voice.returnSound && when>audioNow && SUCCESS_IDS.includes(voice.def.id)) {
        voice.duckTimer=schedule((when-audioNow)*1000,()=>duckFor(voice));
      } else duckFor(voice);
    } catch (error) { report('play-failed', error.message); stopVoice(voice); }
  }
  function makeVoice(def, scene, buffer, fadeIn, when = 0, offset = 0, returnSound = null) {
    const voice = {id: ++serial, def, scene, buffer, returnSound, gain: context.createGain(), source: null, stopped: false, retiring: false};
    voice.gain.gain.value = fadeIn ? 0 : 1; voice.gain.connect(buses.get(def.bus).node); voices.add(voice);
    if (fadeIn) fade(voice, 1, crossfadeSeconds);
    if (def.mode === 'interval') voice.timer = schedule(interval(def), () => playCycle(voice));
    else playCycle(voice, when, offset);
    return voice;
  }
  async function startBackground(request) {
    const {def, scene, epoch} = request;
    if (film && (def.bus === 'bgm' || !film.releasing && def.bus === 'amb')) return true;
    if (!unlocked || paused() || disposed || desired.get(def.bus) !== request) return false;
    const current = backgrounds.get(def.bus);
    if (current && !current.stopped && current.def.soundId === def.soundId) {
      current.scene = scene; current.def = def; return true;
    }
    if (request.loading) return request.loading;
    request.loading = (async () => {
      // A -> B -> A inside a fade reuses A's live playhead instead of doubling it.
      const retiring = [...voices].find(v => v.retiring && !v.stopped && v.def.soundId === def.soundId && v.def.bus === def.bus);
      const buffer = retiring?.buffer ?? await load(def);
      if (!buffer || disposed || paused() || generation(scene) !== epoch || desired.get(def.bus) !== request) return false;
      if (film && (def.bus === 'bgm' || !film.releasing && def.bus === 'amb')) return true;
      const old = backgrounds.get(def.bus);
      let voice;
      if (retiring && !retiring.stopped) {
        voice = retiring; voice.retiring = false; voice.scene = scene; voice.def = def;
        cancelTimer(voice.fadeTimer); fade(voice, 1, crossfadeSeconds);
        if (!voice.source) voice.timer = schedule(def.mode === 'gap' ? def.gapMs : interval(def), () => playCycle(voice));
      } else voice = makeVoice(def, scene, buffer, true);
      if (voice.stopped) return false;
      backgrounds.set(def.bus, voice);
      if (old) {
        old.retiring = true; cancelTimer(old.timer); fade(old, 0, crossfadeSeconds);
        old.fadeTimer = schedule(crossfadeSeconds * 1000, () => stopVoice(old));
      }
      return true;
    })();
    try { return await request.loading; } catch (error) { report('background-failed', error.message); return false; }
    finally { request.loading = null; }
  }
  async function flushBackgrounds() { await Promise.all([...desired.values()].map(startBackground)); }

  function gate(bus, value, seconds = 0) {
    const param = filmGates.get(bus)?.gain;
    if (!param) return;
    const t = context.currentTime;
    const previous = param.value;
    param.cancelScheduledValues(t);
    if (seconds) {
      param.setValueAtTime(previous, t);
      param.linearRampToValueAtTime(value, t + seconds);
    } else param.setValueAtTime(value, t);
  }
  function musicDef(sound, cue) {
    if (sound === 'B02' && cue.id === 'V21') return events.M07;
    return Object.values(events).find(def => def.bus === 'bgm' && def.soundId === sound);
  }
  function filmVoice(state, key, sound, offset) {
    if (!sound || state[key] || !unlocked || paused()) return;
    const def = musicDef(sound, state.cue);
    if (!def) return;
    const buffer = cache.get(sound);
    if (!buffer) {
      if (!state.loading.has(sound)) {
        state.loading.add(sound);
        void load(def).then(buffer => { if (buffer && film === state) updateFilm(); });
      }
      return;
    }
    const voice = makeVoice(def, 'film:'+state.cue.id, buffer, false, 0,
      buffer.duration > 0 ? Math.max(0, offset) % buffer.duration : 0);
    state[key] = voice;
    if (voice.source) voice.source.loop = true;
  }
  function setFilmVoice(voice, gain) {
    if (!voice || voice.stopped) return;
    const p = voice.gain.gain, t = context.currentTime;
    p.cancelScheduledValues(t); p.setValueAtTime(gain, t);
    voice.envelope = null;
  }
  function releaseVoice(voice, phase, incoming, seconds) {
    if (!voice) return;
    const param = voice.gain.gain, t = context.currentTime;
    const value = p => incoming ? Math.sin(p*Math.PI/2) : Math.cos(p*Math.PI/2);
    setFilmVoice(voice, value(phase));
    for (let i=1; i<=15; i++) {
      param.linearRampToValueAtTime(value(phase+(1-phase)*i/15), t+seconds*i/15);
    }
  }
  function updateFilm() {
    const s = film;
    if (!s || disposed || paused() || !context) return;
    const {cue, frame, releasing} = s;
    const mix = filmMixAt(cue, frame);
    const same = cue.before === cue.after;
    if (!releasing) {
      gate('bgm', mix.gain);
      if (!same && mix.phase < 1) filmVoice(s, 'outgoing', cue.before, frame/30);
    }
    if (releasing || same || frame >= mix.start) {
      filmVoice(s, 'incoming', cue.after, same ? frame/30 : Math.max(0,(frame-mix.start)/30));
    }
    if (releasing) {
      if (s.incoming && s.ramped !== s.incoming) {
        const remaining = Math.max(0,s.releaseAt+s.seconds-context.currentTime);
        const phase = s.releasePhase+(1-s.releasePhase)*clamp(1-remaining/s.seconds);
        releaseVoice(s.incoming,phase,true,remaining);
        s.ramped = s.incoming;
      }
      return;
    }
    setFilmVoice(s.outgoing, Math.cos(mix.phase*Math.PI/2));
    setFilmVoice(s.incoming, Math.sin(mix.phase*Math.PI/2));
    if (recording && s.logged !== frame) {
      record('film-frame',{id:cue.id,frame,db:mix.db,phase:mix.phase,
        beforeGain:s.outgoing?.gain.gain.value,afterGain:s.incoming?.gain.gain.value,
        musicGain:filmGates.get('bgm')?.gain.value,audioTime:context.currentTime});
      s.logged = frame;
    }
  }
  function returnRequest(def, origin, at) {
    return {def, origin, at, order:++returnOrder, mapEpoch};
  }
  function holdReturn(item) {
    if (item.mapEpoch !== mapEpoch || film.discardReturns) return;
    const old = heldReturns.get(item.def.id);
    if (old && (old.at < item.at || old.at === item.at && old.order <= item.order)) return;
    heldReturns.set(item.def.id, item);
    record('return-held', {eventId:item.def.id, intendedAt:item.at, order:item.order});
  }
  function discardReturns() {
    mapEpoch++;
    heldReturns.clear();
    for (const timer of delayedReturns.keys()) cancelTimer(timer);
    delayedReturns.clear();
    for (const voice of voices) {
      if (voice.replayed && voice.startedAt > context.currentTime) stopVoice(voice);
    }
    if (film) film.discardReturns = true;
  }
  function holdRecentReturns() {
    for (const [timer, item] of delayedReturns) { holdReturn(item); cancelTimer(timer); }
    delayedReturns.clear();
    for (const ticket of reservations) if (ticket.returnSound) holdReturn(ticket.returnSound);
    const now = context?.currentTime ?? 0;
    for (const voice of voices) {
      if (!voice.returnSound || voice.returnFaded || !voice.source) continue;
      const age = now - voice.startedAt;
      if (age > .300 || age >= voice.buffer.duration) continue;
      holdReturn({...voice.returnSound, at:voice.startedAt, buffer:voice.buffer});
      // An unrendered or future source can be silenced before its first sample.
      // For an audible tail, avoid a discontinuity at the sound/film boundary.
      voice.returnFaded = true;
      releaseReward(voice);
      fade(voice, 0, age <= 0 ? 0 : .008);
      cancelTimer(voice.fadeTimer);
      voice.fadeTimer = schedule(8, () => stopVoice(voice));
      record('return-fade', {eventId:voice.def.id, voice:voice.id, audioTime:now, seconds:age <= 0 ? 0 : .008});
    }
  }
  async function replayReturns() {
    if (film || !unlocked || paused() || disposed || !heldReturns.size) return;
    const generation = filmGeneration;
    const batch = [...heldReturns.values()].sort((a,b) => a.at-b.at || a.order-b.order);
    // Decode before scheduling any member. Cold or evicted samples share one native clock origin.
    const buffers = await Promise.all(batch.map(item => item.buffer ?? load(item.def)));
    if (film || generation !== filmGeneration || paused() || disposed) return;
    const start = Math.max(context.currentTime, replayAfter);
    for (const [i,item] of batch.entries()) {
      if (heldReturns.get(item.def.id) !== item) continue;
      heldReturns.delete(item.def.id);
      if (!buffers[i]) continue;
      const when = start + (item.at-batch[0].at);
      const scene = SUCCESS_IDS.includes(item.def.id) ? 'transition:' + item.def.id : item.origin;
      const voice = makeVoice(item.def, scene, buffers[i], false, when, 0, item);
      if (!voice.stopped) {
        voice.replayed = true;
        lastPlay.set(item.def.soundId, clock.now());
        record('return-replay', {eventId:item.def.id, voice:voice.id, intendedAt:item.at,
          audioTime:voice.startedAt, duration:buffers[i].duration});
      }
    }
  }
  function beginFilm(cue) {
    if (disposed) return;
    filmGeneration++;
    if (film) { cancelTimer(film.timer); cancelTimer(film.quietTimer); }
    const music = [...voices].filter(v => v.def.bus === 'bgm' && !v.stopped);
    const previous = music.find(v => v.def.soundId === cue.before);
    const priorPosition = previous?.source ? (previous.offset??0)+Math.max(0,context.currentTime-previous.startedAt) : 0;
    const videoDb = filmVideoLevel(cue,priorPosition);
    const state = {cue, frame:0, releasing:false, loading:new Set(), discardReturns:mapExitFilms.has(cue.id)};
    film = state;
    if (state.discardReturns) discardReturns();
    holdRecentReturns();
    record('film-begin',{id:cue.id, before:previous?.def.soundId ?? null,
      observed:music.map(v=>v.def.soundId), requested:desired.get('bgm')?.def.soundId ?? null, priorPosition,videoDb});
    backgrounds.delete('bgm');
    for (const v of music) {
      if (v !== previous) { stopVoice(v); continue; }
      cancelTimer(v.fadeTimer); cancelTimer(v.timer);
      v.retiring = false; v.scene = 'film:'+cue.id;
      if (!v.source && unlocked) playCycle(v);
      if (v.source) v.source.loop = true;
      state[cue.before === cue.after ? 'incoming' : 'outgoing'] = v;
    }
    const tails = [...voices].filter(v=>v.def.bus !== 'bgm');
    reservations.clear();
    gate('amb',0,.2); gate('sfx',0,.2);
    if (musicDuck) {
      musicDuck.gain.cancelScheduledValues(context.currentTime);
      musicDuck.gain.setValueAtTime(1,context.currentTime);
    }
    state.tails = tails;
    state.quietTimer = schedule(200,()=>{
      gate('amb',0); gate('sfx',0); tails.forEach(stopVoice);
    });
    if (unlocked) {
      const next = musicDef(cue.after,cue);
      if (next) void load(next);
    }
    updateFilm();
    return videoDb;
  }
  function filmFrame(seconds) {
    if (!film || film.releasing || !Number.isFinite(seconds) || paused()) return;
    film.frame = Math.max(0,Math.min(film.cue.length, Math.round(seconds*30)));
    updateFilm();
  }
  function endFilm() {
    const s = film;
    if (!s || s.releasing) return;
    const {cue} = s;
    s.releasing = true;
    s.seconds = cue.releaseFrames/30;
    s.releaseAt = context?.currentTime ?? 0;
    s.releasePhase = filmMixAt(cue,s.frame).phase;
    if (cue.entry && !s.incoming) s.releasePhase = 0;
    cancelTimer(s.quietTimer); s.tails.forEach(stopVoice);
    gate('amb',1,.2); gate('sfx',1); gate('bgm',1,s.seconds);
    releaseVoice(s.outgoing,s.releasePhase,false,s.seconds);
    const def = musicDef(cue.after,cue);
    if (def && desired.get('bgm')?.def.soundId !== cue.after) {
      const scene = 'film:'+cue.id;
      desired.set('bgm',{def,scene,epoch:generation(scene)});
    }
    updateFilm();
    const ambient = desired.get('amb');
    if (ambient) void startBackground(ambient);
    record('film-release',{id:cue.id,frame:s.frame,seconds:s.seconds,voice:s.incoming?.id,
      atAudio:s.releaseAt,rampEndAudio:s.releaseAt+s.seconds});
    s.timer = schedule(s.seconds*1000,()=>{
      if (film !== s) return;
      gate('bgm',1); gate('amb',1);
      if (s.outgoing) stopVoice(s.outgoing);
      if (s.incoming && !s.incoming.stopped) {
        const owner = desired.get('bgm');
        if (owner?.def.soundId === cue.after) { s.incoming.scene = owner.scene; s.incoming.def = owner.def; }
        if (s.incoming.source) s.incoming.source.loop = s.incoming.def.mode === 'loop';
        setFilmVoice(s.incoming,1); backgrounds.set('bgm',s.incoming);
      }
      film = null;
      replayAfter = s.releaseAt+s.seconds;
      record('film-restored',{id:cue.id,voice:s.incoming?.id,atAudio:context?.currentTime});
      void replayReturns();
      void flushBackgrounds();
    });
  }
  function play(eventId, scene = 'global') {
    if (arguments.length > 2) return Promise.resolve(false);
    return playAt(eventId, scene);
  }
  async function playAt(eventId, origin, when = 0) {
    try {
      if (disposed || typeof eventId !== 'string' || typeof origin !== 'string') return false;
      const def = events[eventId]; if (!def) return false;
      const scene = SUCCESS_IDS.includes(eventId) ? 'transition:' + eventId : origin;
      if (recording) record('request', {eventId, soundId:def.soundId, scene});
      if (def.mode !== 'oneshot') {
        const existing = desired.get(def.bus);
        if (existing?.def.id === eventId && existing.scene === scene) return startBackground(existing);
        const request = {def, scene, epoch: generation(scene)};
        desired.set(def.bus, request);
        if (!unlocked || paused()) return true;
        return await startBackground(request);
      }
      if (!unlocked) return false;
      const item = isMapReturn(eventId,origin) ? returnRequest(def, origin, Math.max(context.currentTime, when)) : null;
      if (item && film) { holdReturn(item); return !film.discardReturns; }
      if (paused() || (film && !film.releasing)) return false;
      const now = clock.now();
      if (now - (lastPlay.get(def.soundId) ?? -Infinity) < def.cooldownMs) return false;
      const count = [...voices, ...reservations].filter(v => !v.stopped && v.def.soundId === def.soundId).length;
      if (count >= def.maxVoices) return false;
      const ticket = {def, scene, epoch: generation(scene), pauseEpoch, returnSound:item};
      const originEpoch = generation(origin);
      reservations.add(ticket); lastPlay.set(def.soundId, now);
      try {
        // A validated return may open its film later in this same game callback.
        // Keep even a warm return sample cancellable until that callback has finished.
        const cached = cache.get(def.soundId);
        const buffer = item ? await (cached ?? load(def)) : cached ?? await load(def);
        if (!buffer || disposed || paused() || pauseEpoch !== ticket.pauseEpoch || generation(scene) !== ticket.epoch || !reservations.has(ticket)) return false;
        const voice = makeVoice(def, scene, buffer, false, when, 0, item);
        if (voice.stopped) return false;
        const kind = {P03:'wrong', P04:'success', P05:'success', P07:'success'}[eventId];
        if (kind && generation(origin) === originEpoch) {
          const starts = feedbackStarts.get(origin) ?? {};
          starts[kind] = {id:eventId, at:voice.startedAt};
          feedbackStarts.set(origin, starts);
        }
        return true;
      } finally { reservations.delete(ticket); }
    } catch (error) { report('play-failed', error.message); return false; }
  }
  function after(scene, ms, id) {
    const epoch = generation(scene);
    const atRequest = filmGeneration;
    const item = events[id] && typeof scene === 'string' && isMapReturn(id,scene)
      ? returnRequest(events[id], scene, (context?.currentTime ?? 0) + ms/1000) : null;
    if (item && film) { if (unlocked) holdReturn(item); return; }
    if (film && !film.releasing) return;
    const timer = schedule(ms, () => {
      delayedReturns.delete(timer);
      if (generation(scene) === epoch && filmGeneration === atRequest) void play(id, scene);
    });
    if (item) delayedReturns.set(timer, item);
  }
  function heartFeedback(name, scene, variant, anchorScene) {
    const lost = name === 'heart:lost';
    const id = lost ? GAME_EVENTS[name][variant] : GAME_EVENTS[name];
    if (!(lost ? variant === 'quiz' || variant === 'guide' : name === 'heart:gained' || name === 'heart:bonus')) return;
    const gap = lost ? 0.120 : 0.150;
    if (recording) record('signal', {name, scene, eventId:id, variant, anchorScene});
    if (disposed || !unlocked || (paused() && !(film && !lost))) return;
    const published = context.currentTime, epoch = generation(scene), active = pauseEpoch, owner = mapEpoch;
    function submit() {
      const invalidPause = (lost || !film) && (paused() || pauseEpoch !== active);
      if (disposed || invalidPause || generation(scene) !== epoch || (!lost && mapEpoch !== owner)) return;
      const now = context.currentTime;
      const deferred = !lost && heldReturns.get('P07');
      const anchor = deferred && deferred.origin === anchorScene ? {id:'P07', at:deferred.at} :
        feedbackStarts.get(anchorScene)?.[lost ? 'wrong' : 'success'];
      let when = now;
      if (anchor && now - anchor.at <= 0.400) when = Math.max(now, anchor.at + gap);
      else if (!anchor && !lost) when = Math.max(now, published + gap);
      if (recording) record('heart-timing', {name, scene, anchorScene, anchorId:anchor?.id, anchorAt:anchor?.at, published, when});
      void playAt(id, scene, when);
    }
    // The guide publishes HP inside the widget listener; P03 follows in the same click's bubble phase.
    // World return publishes HP and then plays its validated P07 in the same game callback.
    if (variant === 'guide') schedule(0, submit);
    else if (!lost) queueMicrotask(submit);
    else submit();
  }
  function stopScene(scene, {fadeSeconds = 0, fadeMusic = false} = {}) {
    if (typeof scene !== 'string') return;
    feedbackStarts.delete(scene);
    generations.set(scene, generation(scene) + 1);
    for (const [bus, request] of desired) if (request.scene === scene) desired.delete(bus);
    warmScenes.delete(scene);
    for (const voice of [...voices]) if (voice.scene === scene) {
      const seconds = fadeMusic && voice.def.bus === 'bgm' ? crossfadeSeconds : fadeSeconds;
      if (!seconds) {
        // A validated puzzle/boss close can request its film later in this same callback.
        // Let that film claim the live playhead before disposing the previous music owner.
        if (voice.def.bus === 'bgm' && voice.source) {
          if (backgrounds.get('bgm') === voice) backgrounds.delete('bgm');
          queueMicrotask(()=>{ if (voice.scene === scene) stopVoice(voice); });
        }
        else stopVoice(voice);
        continue;
      }
      if (!voice.retiring) {
        voice.retiring = true; cancelTimer(voice.timer);
        if (backgrounds.get(voice.def.bus) === voice) backgrounds.delete(voice.def.bus);
        fade(voice, 0, seconds);
        voice.fadeTimer = schedule(seconds * 1000, () => stopVoice(voice));
        record('fade-out', {eventId:voice.def.id, scene, ms:seconds * 1000});
      }
    }
    for (const ticket of reservations) if (ticket.scene === scene) reservations.delete(ticket);
    for (const [timer,item] of delayedReturns) if (item.origin === scene) { cancelTimer(timer); delayedReturns.delete(timer); }
  }
  function setVolume(busId, db) {
    const bus = buses.get(busId); if (!bus || !Number.isFinite(db)) return false;
    bus.db = Math.max(-60, Math.min(0, db)); applyBus(bus); return true;
  }
  function mute(busId, muted = true) {
    const bus = buses.get(busId); if (!bus) return false;
    bus.muted = !!muted; applyBus(bus); return true;
  }
  function applyBus(bus) {
    try { if (bus.node) bus.node.gain.setValueAtTime(busGain(bus), context.currentTime); }
    catch (error) { report('bus-failed', error.message); }
  }
  function setMasterScale(gain) {
    if (!Number.isFinite(gain)) return;
    masterScale = clamp(gain);
    applyBus(buses.get('master'));
  }
  // An audition owns its sources. It shares the output and decoded assets, but never
  // reserves a world voice, requests a film, or enters the map reward replay queue.
  async function soundCheckSources(url, cue, second, signal) {
    if (!await unlock() || signal.aborted) return null;
    const filmAudio = async () => {
      const response = await fetcher(url, {signal});
      if (!response.ok) throw Error('Opening audio unavailable');
      return context.decodeAudioData(await response.arrayBuffer());
    };
    const [movie, music, ambient, jump, chest, heart] = await Promise.all([
      filmAudio(), ...['M01','A04','W01','W10','X03'].map(id => load(events[id])),
    ]);
    if (disposed || signal.aborted || !music || !ambient || !jump || !chest || !heart) return null;
    const mix = filmMixAt(cue, Math.round(second * 30));
    return {context, master:buses.get('master').node, movie, music, ambient, jump, chest, heart,
      filmDb:filmVideoLevel(cue, 0), musicGain:mix.gain, musicOffset:second - mix.start / 30,
      rewardGain, rewardDuration:Math.min(2.5, events.P07.durationSeconds), rewardRelease};
  }
  function scene(sceneId) {
    if (typeof sceneId !== 'string') return null;
    return Object.freeze({
      // Deliberately zero arguments: no cell, number, correctness, remaining count or options.
      input() { return arguments.length ? Promise.resolve(false) : play('P01', sceneId); },
      play(eventId) { return arguments.length === 1 ? play(eventId, sceneId) : Promise.resolve(false); },
      preload: ids => preload(ids), stop: () => stopScene(sceneId),
    });
  }
  function bind(target, event, fn) {
    if (!target?.addEventListener) return;
    target.addEventListener(event, fn); listeners.push(() => target.removeEventListener(event, fn));
  }
  if (autoBind) {
    const activate = event => { if (!event.repeat && !unlocked) void unlock(); };
    for (const event of ['pointerdown', 'click', 'keydown', 'touchstart']) bind(doc, event, activate);
    bind(doc, 'visibilitychange', () => { void (doc.hidden ? pause('hidden') : resume('hidden')); });
    bind(win, 'blur', () => {
      if (doc?.activeElement?.tagName === 'IFRAME' && doc.hasFocus()) return;
      void pause('blur');
    });
    bind(win, 'focus', () => { void resume('blur'); });
    bind(win, 'pagehide', () => { void dispose(); });
    if (doc?.hidden) reasons.add('hidden');
    if (doc?.hasFocus && !doc.hasFocus()) reasons.add('blur');
  }
  async function dispose() {
    if (disposed) return;
    discardReturns();
    disposed = true; desired.clear(); reservations.clear(); warmScenes.clear(); feedbackStarts.clear();
    for (const voice of [...voices]) stopVoice(voice);
    for (const timer of [...timers]) cancelTimer(timer);
    listeners.splice(0).forEach(remove => remove()); cache.clear();
    safeDisconnect(musicDuck);
    for (const node of filmGates.values()) safeDisconnect(node);
    for (const bus of buses.values()) safeDisconnect(bus.node);
    try { await context?.close(); } catch (error) { report('close-failed', error.message); }
  }
  const inspect = () => ({unlocked, disposed, contextState: context?.state ?? 'uncreated', pauseReasons: [...reasons],
    buses: Object.fromEntries([...buses].map(([id, b]) => [id, {db: b.db, muted: b.muted, parent: BUS_PARENTS[id]}])),
    voices: [...voices].map(v => ({eventId: v.def.id, soundId: v.def.soundId, scene: v.scene, mode: v.def.mode, retiring: v.retiring, playing: !!v.source,
      voice:v.id, position:v.source ? (v.offset ?? 0)+Math.max(0,context.currentTime-v.startedAt) : null,
      ...(v.returnSound && recording ? {gain:v.gain.gain.value, startedAt:v.startedAt} : {})})),
    film:film ? {id:film.cue.id, frame:film.frame, releasing:film.releasing, ...filmMixAt(film.cue,film.frame)} : null,
    filmGains:Object.fromEntries(['bgm','amb','sfx'].map(id=>[id,filmGates.get(id)?.gain.value ?? 1])),
    duckGain:musicDuck?.gain.value ?? 1,
    effectiveGains:Object.fromEntries([...buses].map(([id,b]) => [id,
      b.muted || buses.get('master').muted || (id === 'ui' && buses.get('sfx').muted) ? 0 : dbGain(b.db) * masterScale])),
    pendingBackgrounds: [...desired.values()].map(r => r.def.id), pendingEffects: reservations.size,
    cachedSounds: [...cache.keys()], timers: timers.size, diagnostics: diagnostics.map(d => ({...d}))});
  return Object.freeze({unlock, play, scene, preload, prepare, after, heartFeedback, pause, resume, stopScene, setVolume, mute, inspect, dispose,
    beginFilm, filmFrame, endFilm, discardReturns, setMasterScale, soundCheckSources,
    signal(name, scene, variant, delay = 0) {
      const mapping = GAME_EVENTS[name];
      const id = typeof mapping === 'object' && mapping ? mapping[variant] : mapping;
      if (recording) record('signal', {name, scene, eventId:id ?? null, variant, delay});
      if (!id) return;
      if (delay) after(scene, delay, id);
      else if (id === 'P01') void this.scene(scene).input();
      else void play(id, scene);
    },
    record, trace:() => recording ? recording.map(row => ({...row})) : []});
}

let singleton;
/** Same module URL in world, puzzle and boss returns one shared object. */
export function getAudioRuntime(options) {
  if (singleton) return singleton;
  // The independent guide normalizes its address to ?puzzle= before the optional import resolves.
  const navigation = globalThis.performance?.getEntriesByType?.('navigation')[0]?.name;
  const initialSearch = navigation ? new URL(navigation).search : '';
  const trace = [globalThis.location?.search, initialSearch].some(search => new URLSearchParams(search).get('audioTrace') === '1');
  return singleton = createAudioRuntime({trace, ...options});
}
