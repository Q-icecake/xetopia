import {EVENTS, GAME_EVENTS, SUCCESS_IDS} from './events.mjs';

export const BUS_PARENTS = Object.freeze({master: null, bgm: 'master', amb: 'master', sfx: 'master', ui: 'sfx'});
const dbGain = db => 10 ** (db / 20);
const systemClock = {now: () => performance.now(), setTimeout: (fn, ms) => setTimeout(fn, ms), clearTimeout: id => clearTimeout(id)};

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
  let musicDuck;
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
        bus.node.gain.value = bus.muted ? 0 : dbGain(bus.db);
        if (id === 'bgm') {
          musicDuck = context.createGain();
          bus.node.connect(musicDuck); musicDuck.connect(buses.get(parent).node);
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
    }
    return !paused();
  }
  async function unlock() {
    if (disposed) return false;
    if (unlocking) return unlocking;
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
    if (!rewards.delete(voice) || rewards.size || disposed) return;
    const t = context.currentTime, gain = musicDuck.gain;
    gain.cancelScheduledValues(t); gain.setValueAtTime(dbGain(-6), t);
    gain.linearRampToValueAtTime(1, t + 0.4);
    record('duck', {db:0, rampMs:400});
  }
  function duckFor(voice) {
    if (!SUCCESS_IDS.includes(voice.def.id)) return;
    rewards.add(voice);
    const t = context.currentTime;
    musicDuck.gain.cancelScheduledValues(t);
    musicDuck.gain.setValueAtTime(dbGain(-6), t);
    record('duck', {db:-6, gain:dbGain(-6), eventId:voice.def.id});
    voice.duckTimer = schedule(2500, () => releaseReward(voice));
  }
  function stopVoice(voice) {
    if (voice.stopped) return;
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
  function playCycle(voice, when = 0) {
    if (voice.stopped || disposed) return;
    try {
      const source = context.createBufferSource(); voice.source = source;
      source.buffer = voice.buffer; source.loop = voice.def.mode === 'loop'; source.connect(voice.gain);
      source.onended = () => {
        safeDisconnect(source); if (voice.source === source) voice.source = null;
        if (voice.stopped || disposed || voice.retiring) return;
        if (voice.def.mode === 'oneshot') stopVoice(voice);
        else if (voice.def.mode !== 'loop') voice.timer = schedule(voice.def.mode === 'gap' ? voice.def.gapMs : interval(voice.def), () => playCycle(voice));
      };
      const nativeAt = recording ? clock.now() : 0;
      const audioNow = context.currentTime;
      source.start(when);
      voice.startedAt = Math.max(audioNow, when);
      if (recording) record('start', {eventId:voice.def.id, soundId:voice.def.soundId, scene:voice.scene, nativeAt,
        audioTime:voice.startedAt, voice:voice.id, loop:source.loop,
        simultaneous:[...voices].filter(v => v.source && v.def.soundId === voice.def.soundId).length});
      duckFor(voice);
    } catch (error) { report('play-failed', error.message); stopVoice(voice); }
  }
  function makeVoice(def, scene, buffer, fadeIn, when = 0) {
    const voice = {id: ++serial, def, scene, buffer, gain: context.createGain(), source: null, stopped: false, retiring: false};
    voice.gain.gain.value = fadeIn ? 0 : 1; voice.gain.connect(buses.get(def.bus).node); voices.add(voice);
    if (fadeIn) fade(voice, 1, crossfadeSeconds);
    if (def.mode === 'interval') voice.timer = schedule(interval(def), () => playCycle(voice));
    else playCycle(voice, when);
    return voice;
  }
  async function startBackground(request) {
    const {def, scene, epoch} = request;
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
      if (!unlocked || paused()) return false;
      const now = clock.now();
      if (now - (lastPlay.get(def.soundId) ?? -Infinity) < def.cooldownMs) return false;
      const count = [...voices, ...reservations].filter(v => !v.stopped && v.def.soundId === def.soundId).length;
      if (count >= def.maxVoices) return false;
      const ticket = {def, scene, epoch: generation(scene), pauseEpoch};
      const originEpoch = generation(origin);
      reservations.add(ticket); lastPlay.set(def.soundId, now);
      try {
        const buffer = cache.get(def.soundId) ?? await load(def);
        if (!buffer || disposed || paused() || pauseEpoch !== ticket.pauseEpoch || generation(scene) !== ticket.epoch || !reservations.has(ticket)) return false;
        const voice = makeVoice(def, scene, buffer, false, when);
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
    schedule(ms, () => { if (generation(scene) === epoch) void play(id, scene); });
  }
  function heartFeedback(name, scene, variant, anchorScene) {
    const lost = name === 'heart:lost';
    const id = lost ? GAME_EVENTS[name][variant] : GAME_EVENTS[name];
    if (!(lost ? variant === 'quiz' || variant === 'guide' : name === 'heart:gained' || name === 'heart:bonus')) return;
    const gap = lost ? 0.120 : 0.150;
    if (recording) record('signal', {name, scene, eventId:id, variant, anchorScene});
    if (disposed || !unlocked || paused()) return;
    const published = context.currentTime, epoch = generation(scene), active = pauseEpoch;
    function submit() {
      if (disposed || paused() || pauseEpoch !== active || generation(scene) !== epoch) return;
      const now = context.currentTime;
      const anchor = feedbackStarts.get(anchorScene)?.[lost ? 'wrong' : 'success'];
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
      if (!seconds) { stopVoice(voice); continue; }
      if (!voice.retiring) {
        voice.retiring = true; cancelTimer(voice.timer);
        if (backgrounds.get(voice.def.bus) === voice) backgrounds.delete(voice.def.bus);
        fade(voice, 0, seconds);
        voice.fadeTimer = schedule(seconds * 1000, () => stopVoice(voice));
        record('fade-out', {eventId:voice.def.id, scene, ms:seconds * 1000});
      }
    }
    for (const ticket of reservations) if (ticket.scene === scene) reservations.delete(ticket);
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
    try { if (bus.node) bus.node.gain.setValueAtTime(bus.muted ? 0 : dbGain(bus.db), context.currentTime); }
    catch (error) { report('bus-failed', error.message); }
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
    disposed = true; desired.clear(); reservations.clear(); warmScenes.clear(); feedbackStarts.clear();
    for (const voice of [...voices]) stopVoice(voice);
    for (const timer of [...timers]) cancelTimer(timer);
    listeners.splice(0).forEach(remove => remove()); cache.clear();
    safeDisconnect(musicDuck);
    for (const bus of buses.values()) safeDisconnect(bus.node);
    try { await context?.close(); } catch (error) { report('close-failed', error.message); }
  }
  const inspect = () => ({unlocked, disposed, contextState: context?.state ?? 'uncreated', pauseReasons: [...reasons],
    buses: Object.fromEntries([...buses].map(([id, b]) => [id, {db: b.db, muted: b.muted, parent: BUS_PARENTS[id]}])),
    voices: [...voices].map(v => ({eventId: v.def.id, soundId: v.def.soundId, scene: v.scene, mode: v.def.mode, retiring: v.retiring, playing: !!v.source})),
    duckGain:musicDuck?.gain.value ?? 1,
    effectiveGains:Object.fromEntries([...buses].map(([id,b]) => [id,
      b.muted || buses.get('master').muted || (id === 'ui' && buses.get('sfx').muted) ? 0 : dbGain(b.db)])),
    pendingBackgrounds: [...desired.values()].map(r => r.def.id), pendingEffects: reservations.size,
    cachedSounds: [...cache.keys()], timers: timers.size, diagnostics: diagnostics.map(d => ({...d}))});
  return Object.freeze({unlock, play, scene, preload, prepare, after, heartFeedback, pause, resume, stopScene, setVolume, mute, inspect, dispose,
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
