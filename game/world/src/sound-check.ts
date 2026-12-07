import * as audio from '../../audio/link.mjs';
import {filmFile, filmMusic} from './film-catalog.ts';

const filmSecond = 60;
const filmEnd = 5, effectsStart = 9, cycle = 12, fade = .2;
const labels = ['영상', '음악', '효과음'];
const thresholds = [-66, -57, -48, -39, -30, -21, -12];

type Mix = {
  context: AudioContext; master: GainNode;
  movie: AudioBuffer; music: AudioBuffer; ambient: AudioBuffer;
  jump: AudioBuffer; chest: AudioBuffer; heart: AudioBuffer;
  filmDb: number; musicGain: number; musicOffset: number;
  rewardGain: number; rewardDuration: number; rewardRelease: number;
};

function audition(mix: Mix, display: (part: number, bars: number) => void) {
  const {context, master} = mix;
  const output = context.createGain(), analyser = context.createAnalyser();
  output.connect(master);
  master.connect(analyser); // Tap after the user's volume and mute. No second path to the speaker.
  analyser.fftSize = 2048;
  const samples = new Float32Array(analyser.fftSize);
  const sources = new Set<AudioBufferSourceNode>();
  const origin = context.currentTime + .025;
  let next = origin, frame = 0;

  function schedule(at: number) {
    const nodes: AudioNode[] = [];
    let remaining = 0;
    function gain(parent: AudioNode = output) {
      const node = context.createGain();
      node.connect(parent); nodes.push(node);
      return node;
    }
    function play(buffer: AudioBuffer, parent: AudioNode, start: number, offset = 0,
                  duration = buffer.duration, loop = false) {
      const source = context.createBufferSource();
      source.buffer = buffer; source.loop = loop; source.connect(parent);
      sources.add(source); remaining++;
      source.onended = () => {
        source.disconnect(); sources.delete(source);
        if (--remaining === 0) nodes.forEach(node => node.disconnect());
      };
      source.start(at + start, offset, duration);
    }
    function shape(param: AudioParam, points: [number, number][]) {
      param.setValueAtTime(points[0][1], at + points[0][0]);
      for (const [second, value] of points.slice(1)) param.linearRampToValueAtTime(value, at + second);
    }
    const movie = gain(), duck = gain(), music = gain(duck), ambient = gain(), effects = gain();
    const videoGain = audio.filmUnityGain(mix.filmDb);
    shape(movie.gain, [[0,0], [fade,videoGain], [filmEnd-fade,videoGain], [filmEnd,0]]);
    play(mix.movie, movie, 0, filmSecond, filmEnd);

    // B09 keeps its playhead as the quiet film bed comes up to normal map level.
    shape(music.gain, [[0,0], [fade,mix.musicGain], [filmEnd-fade,mix.musicGain],
      [filmEnd,1], [cycle,1], [cycle+fade,0]]);
    play(mix.music, music, 0, mix.musicOffset, cycle+fade, true);
    shape(ambient.gain, [[filmEnd-fade,0], [filmEnd,1], [cycle,1], [cycle+fade,0]]);
    play(mix.ambient, ambient, filmEnd-fade, 0, cycle-filmEnd+2*fade, true);

    shape(effects.gain, [[effectsStart,0], [effectsStart+fade,1]]);
    play(mix.jump, effects, effectsStart+fade);
    play(mix.chest, effects, effectsStart+.65);
    const rewardAt = at + effectsStart + 1.5;
    // The game ducks for the device reward and schedules the heart 150 ms later.
    // Only the envelope is needed here. The three requested effects remain the only one-shots.
    duck.gain.setValueAtTime(mix.rewardGain, rewardAt);
    duck.gain.setValueAtTime(mix.rewardGain, rewardAt + mix.rewardDuration);
    duck.gain.linearRampToValueAtTime(1, rewardAt + mix.rewardDuration + mix.rewardRelease);
    play(mix.heart, effects, effectsStart+1.65);
  }
  function refresh() {
    const now = context.currentTime;
    if (next <= now + .4) { schedule(next); next += cycle; }
    const t = Math.max(0, now - origin) % cycle;
    analyser.getFloatTimeDomainData(samples);
    let power = 0;
    for (const sample of samples) power += sample * sample;
    const db = 10 * Math.log10(power / samples.length);
    display(t < filmEnd ? 0 : t < effectsStart ? 1 : 2, thresholds.filter(threshold => db >= threshold).length);
    frame = requestAnimationFrame(refresh);
  }
  refresh();
  return () => {
    cancelAnimationFrame(frame);
    const now = context.currentTime;
    output.gain.setValueAtTime(1, now);
    output.gain.linearRampToValueAtTime(0, now + fade);
    for (const source of sources) source.stop(now + fade);
    master.disconnect(analyser);
    window.setTimeout(() => output.disconnect(), (fade+.02)*1000);
  };
}

export function waitForSoundCheck(root: HTMLElement): Promise<void> {
  const find = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const listen = find<HTMLButtonElement>('[data-listen]'), start = find<HTMLButtonElement>('[data-start]');
  const silent = find<HTMLButtonElement>('[data-silent]'), slider = find<HTMLInputElement>('input');
  const value = find<HTMLOutputElement>('output'), status = find('.sound-status'), sample = find('.sound-sample');
  const parts = [...root.querySelectorAll('.sound-parts span')], bars = [...root.querySelectorAll('.sound-meter i')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1, lastBars = -1, loading: AbortController | undefined, stopAudio: (()=>void) | undefined;
  const events = new AbortController();
  const options = {signal:events.signal};

  function display(part: number, count: number) {
    if (part !== current) {
      current = part;
      parts.forEach((el, i) => { if (part === i) el.setAttribute('aria-current','step'); else el.removeAttribute('aria-current'); });
      status.textContent = part < 0 ? '' : labels[part] + ' 재생 중';
    }
    if (reduced.matches) count = 0;
    if (lastBars !== count) {
      bars.forEach((el, i) => el.classList.toggle('lit', i < count));
      lastBars = count;
    }
  }
  function message(text: string) {
    status.textContent = text;
    sample.classList.toggle('show-message', !!text);
  }
  function stop() {
    loading?.abort(); loading = undefined;
    stopAudio?.(); stopAudio = undefined;
    listen.textContent = '▶ 소리 들어 보기'; listen.setAttribute('aria-pressed','false');
    display(-1, 0);
  }
  function syncMute() {
    const muted = audio.filmMuted();
    if (muted) stop();
    listen.disabled = muted;
    start.textContent = muted ? '소리 없이 시작하기' : '준비됐어요! 시작하기';
    silent.textContent = muted ? '소리 켜기 (M)' : '소리 없이 하기';
    silent.setAttribute('aria-pressed', String(muted));
    message(muted ? '소리가 꺼져 있어요 (M으로 켜기)' : '');
  }
  function syncVolume() {
    const percent = audio.gameVolume();
    slider.value = String(percent); value.value = percent + '%'; slider.setAttribute('aria-valuetext', value.value);
  }
  async function toggleListen() {
    if (listen.disabled) return;
    if (loading) { stop(); return; }
    const attempt = new AbortController();
    loading = attempt;
    message('');
    listen.textContent = '■ 멈추기'; listen.setAttribute('aria-pressed','true');
    try {
      const mix = await audio.soundCheckSources(filmFile('V00'), filmMusic.V00, filmSecond, attempt.signal);
      if (attempt.signal.aborted) return;
      if (!mix) throw Error('No audio output');
      stopAudio = audition(mix, display);
    } catch {
      if (attempt.signal.aborted) return;
      stop(); message('소리를 재생할 수 없어요. 다시 눌러 주세요.');
    }
  }
  syncMute(); syncVolume();
  slider.addEventListener('input', () => { audio.setGameVolume(slider.valueAsNumber); syncVolume(); }, options);
  listen.addEventListener('click', toggleListen, options);
  silent.addEventListener('click', () => { audio.toggleMute(); syncMute(); }, options);
  window.addEventListener('blur', stop, options);
  window.addEventListener('pagehide', () => { stop(); events.abort(); }, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, options);
  start.focus({preventScroll:true});
  return new Promise(resolve => {
    function begin() {
      stop(); events.abort(); audio.activate();
      root.hidden = true;
      resolve();
    }
    start.addEventListener('click', begin, options);
    window.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (e.code === 'Tab') {
        const first = listen.disabled ? slider : listen;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); silent.focus(); }
        if (!e.shiftKey && document.activeElement === silent) { e.preventDefault(); first.focus(); }
        return;
      }
      e.stopImmediatePropagation();
      if (e.target === slider && ['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.code)) return;
      const alreadyHandled = e.defaultPrevented;
      e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'Enter' || e.code === 'NumpadEnter') begin();
      if (e.code === 'Space') void toggleListen();
      if (e.code === 'KeyM') { if (!alreadyHandled) audio.toggleMute(); syncMute(); }
    }, {...options, capture:true});
  });
}
