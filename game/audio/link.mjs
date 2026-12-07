// The host is allowed to run with no sound module, no AudioContext or no decoded files.
const runtimeURL = '/audio/runtime.mjs';
let device, disposed = false;
const ready = typeof window === 'undefined' ? null :
  import(/* @vite-ignore */ runtimeURL).then(module => device = module.getAudioRuntime()).catch(() => null);
function use(fn) {
  if (disposed) return;
  const invoke = runtime => {
    if (!runtime || disposed) return;
    try { fn(runtime); } catch { /* Audio observers never own game state. */ }
  };
  if (device) invoke(device); else ready?.then(invoke);
}

const tracks = {gyaru:['M01','A04'], island:['M02','A01'], ice:['M03','A02'], horror:['M04','A03']};
const worldEffects = ['W04','W05','W06','W01','W03','W02','W07','W08','W09','W10','W11','P02','P03','P04','P06','P07','X03'];
let stage = '', bellBusy = false;
let activePuzzleScene = '';
const worldScene = () => 'world:' + stage;
export const play = (id, scene = worldScene()) => use(r => { void r.play(id, scene); });
export const signal = (name, scene = worldScene(), variant = '', delay = 0) => use(r => r.signal(name,scene,variant,delay));
export function heartFeedback(name, cause = '') {
  const world = worldScene(), lost = name === 'heart:lost';
  const anchor = activePuzzleScene || (lost ? '' : world);
  use(r => r.heartFeedback(name, lost ? world : 'transition:heart', cause, anchor));
}
export const stop = (scene, options = {}) => use(r => r.stopScene(scene, options));
export const warm = (scene, ids) => use(r => r.prepare(scene,ids));
export const mark = (kind, details) => use(r => r.record(kind,details));
export function enterMap(id, restart = false) {
  if (!tracks[id]) return;
  const old = stage;
  if (restart || (old && old !== id)) use(r => r.discardReturns());
  stage = id;
  const scene = worldScene();
  if (restart) stop(scene);
  const [music, amb] = tracks[id];
  warm(scene, id === 'horror' ? ['bell:tick', ...worldEffects] : worldEffects);
  play(music, scene);
  if (!bellBusy || old !== id) play(amb, scene + ':amb');
  if (old && old !== id) {
    stop('world:' + old, {fadeMusic:true}); stop('world:' + old + ':amb');
    bellBusy = false;
  }
}
export function leaveMap() {
  if (!stage) return;
  use(r => r.discardReturns());
  stop(worldScene(), {fadeMusic:true}); stop(worldScene() + ':amb'); stage = ''; bellBusy = false;
}
export function bellActive(active) {
  if (stage !== 'horror' || active === bellBusy) return;
  bellBusy = active;
  if (active) stop(worldScene() + ':amb'); else play('A03',worldScene() + ':amb');
}
export function puzzleSound(attemptId) {
  const scene = 'puzzle:' + attemptId;
  return {
    verified(outcome) { mark('verified',{scene,outcome}); },
    input() { if (!arguments.length) use(r => { void r.scene(scene).input(); }); },
    play(id) { play(id,scene); },
    open(chest = true) {
      activePuzzleScene = scene;
      warm(scene,['P01','P03','P04','P05','P02','P07','P06','W06','X03']);
      play('M05',scene);
      if (chest) play('W10',scene);
    },
    close(outcome = '') {
      if (activePuzzleScene === scene) activePuzzleScene = '';
      stop(scene);
      if (stage) play(tracks[stage][0]);
      if (outcome === 'cancelled') play('P06',worldScene());
    },
  };
}

let muted = false, filmPaused = false;
try { muted = globalThis.sessionStorage?.getItem('xetopia.audio.muted') === '1'; } catch {}
export function volumePercent(value) {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value / 10) * 10)) : 100;
}
export const volumeGain = percent => (volumePercent(percent) / 100) ** 2;
let volume = 100;
try {
  const saved = globalThis.sessionStorage?.getItem('xetopia.audio.volume');
  if (saved != null && saved.trim() !== '') volume = volumePercent(Number(saved));
} catch {}
export const gameVolume = () => volume;
export function setGameVolume(percent) {
  volume = volumePercent(percent);
  try { sessionStorage.setItem('xetopia.audio.volume',String(volume)); } catch {}
  use(r => r.setMasterScale(volumeGain(volume)));
}
export const filmUnityGain = db => Math.min(1, 10 ** (db / 20));
export const filmVolume = db => filmUnityGain(db) * volumeGain(volume);
export function soundCheckSources(url, cue, second, signal) {
  const get = runtime => runtime?.soundCheckSources(url, cue, second, signal);
  return device ? get(device) : ready?.then(get);
}
function syncMute() {
  use(r => r.mute('master',muted));
  globalThis.document?.querySelectorAll('[data-audio-mute]').forEach(button => {
    button.textContent = muted ? '소리 켜기 (M)' : '소리 끄기 (M)';
    button.setAttribute('aria-pressed', String(muted));
  });
}
export function toggleMute() {
  muted = !muted;
  try { sessionStorage.setItem('xetopia.audio.muted',muted ? '1' : '0'); } catch {}
  syncMute();
}
export function muteKey(e) {
  if (filmPaused || e.code !== 'KeyM' || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
  e.preventDefault(); toggleMute();
}
export function muteButton(panel) {
  if (!panel || panel.querySelector('[data-audio-mute]')) return;
  const button = panel.ownerDocument.createElement('button');
  button.type = 'button'; button.dataset.audioMute = ''; button.addEventListener('click',toggleMute);
  panel.append(button); syncMute();
}
export function pauseGame() { play('W13'); use(r => { void r.pause('game'); }); }
export function resumeGame() { use(r => { void r.resume('game').then(active => { if (active) void r.play('W13',worldScene()); }); }); }
export function frameBlur() { use(r => { void r.pause('blur'); }); }
export function frameFocus() { use(r => { void r.resume('blur'); }); }
export const filmMuted = () => muted;
export function beginFilm(cue) {
  filmPaused = true;
  let db = cue.videoGainDb;
  use(r => { db = r.beginFilm(cue); });
  return db;
}
export function filmFrame(seconds) { use(r => r.filmFrame(seconds)); }
export function endFilm() { filmPaused = false; use(r => r.endFilm()); }
export function needsFilmGesture() {
  const state = device?.inspect();
  return !muted && state?.contextState === 'suspended' && !state.unlocked && !state.pauseReasons.length;
}
export function activate() { use(r => { void r.unlock(); }); }
export function disposeAudio() {
  if (disposed) return;
  globalThis.window?.removeEventListener('keydown',muteKey,true);
  disposed = true;
  if (device) void device.dispose(); else ready?.then(r => r?.dispose());
}
if (typeof window !== 'undefined') {
  window.addEventListener('keydown',muteKey,true);
  window.addEventListener('pagehide',disposeAudio,{once:true});
  use(r => r.setMasterScale(volumeGain(volume)));
  syncMute();
}
