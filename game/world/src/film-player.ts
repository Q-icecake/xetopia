import {filmFile, filmMusic, nextFilm} from './film-catalog.ts';
import type {FilmView} from './film-director.ts';
import * as audio from '../../audio/link.mjs';

// The outgoing frame can fade above a newly opened native puzzle dialog while input
// and the game clock are already back. The frame exists only in display memory.
function dissolve(video: HTMLVideoElement, canvas: HTMLCanvasElement) {
  if (video.readyState < 2 || !video.videoWidth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const still = document.createElement('canvas');
  still.className = 'film-dissolve';
  still.popover = 'manual';
  still.setAttribute('aria-hidden','true');
  still.width = video.videoWidth;
  still.height = video.videoHeight;
  const rect = canvas.getBoundingClientRect();
  Object.assign(still.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
  const ctx = still.getContext('2d');
  if (!ctx) return;
  try {
    ctx.drawImage(video,0,0);
    document.body.append(still);
    still.showPopover?.();
    const fade = still.animate([{opacity:1},{opacity:0}],{duration:280,fill:'forwards'});
    fade.onfinish = () => still.remove();
  } catch {
    still.remove(); // A lost display surface must still release the game.
  }
}

export function showFilm(opening: FilmView, canvas: HTMLCanvasElement, returned: () => void) {
  const layer = document.querySelector<HTMLDialogElement>('#opening')!;
  const viewport = layer.parentElement!;
  const video = layer.querySelector('video')!;
  const play = layer.querySelector<HTMLButtonElement>('[data-film-play]')!;
  const skip = layer.querySelector<HTMLButtonElement>('[data-film-skip]')!;
  const events = new AbortController();
  const options = {signal: events.signal};
  const url = filmFile(opening.id);
  const preloaded = video.src === url && !video.error;
  let pendingGesture = false;
  let firstFrame = preloaded && video.readyState >= 2;
  let advanced = false;
  let lastTime = 0;
  let startupRemaining = 2000;
  let startupSince: number | undefined;
  let timer = 0;
  let attempt = 0;
  let frameHandle = 0;
  let gestureCheck = 0;
  let blurred = false;
  let reportedFrame = -1;
  const inactive = () => document.hidden || blurred;
  const filmLevel = audio.beginFilm(filmMusic[opening.id]);
  video.muted = audio.filmMuted();
  video.volume = Math.min(1,10 ** (filmLevel / 20));

  function mediaTime() {
    const frame = Math.round(video.currentTime * 30);
    if (frame === reportedFrame || inactive()) return;
    reportedFrame = frame;
    audio.filmFrame(video.currentTime);
  }
  function sampleFrame() {
    frameHandle = 0;
    if (!opening.active || inactive() || video.paused) return;
    mediaTime();
    frameHandle = window.requestAnimationFrame?.(sampleFrame) ?? 0;
  }

  function align() {
    const box = canvas.getBoundingClientRect();
    Object.assign(layer.style, {left: box.left + 'px', top: box.top + 'px',
      width: box.width + 'px', height: box.height + 'px'});
  }
  const size = new ResizeObserver(align);
  function stopWatch() {
    window.clearTimeout(timer);
    if (startupSince !== undefined) {
      startupRemaining = Math.max(0, startupRemaining - (window.performance.now() - startupSince));
      startupSince = undefined;
    }
  }
  function close(reveal: boolean) {
    ++attempt;
    window.cancelAnimationFrame?.(frameHandle);
    window.clearTimeout(gestureCheck);
    stopWatch();
    events.abort();
    size.disconnect();
    video.pause();
    audio.endFilm();
    if (reveal && opening.inspect().state !== 'failed') dissolve(video, canvas);
    layer.close();
    layer.hidden = true;
    if (reveal) {
      viewport.classList.replace('showing-opening', 'revealing-opening');
      window.setTimeout(() => viewport.classList.remove('revealing-opening'), 550);
    } else viewport.classList.remove('showing-opening');
  }
  function finish(state: 'ended' | 'skipped' | 'failed', reason: string) {
    if (!opening.finish(state, reason)) return;
    close(true);
    const next = nextFilm(opening.id);
    if (next) video.src = filmFile(next);
    else { video.removeAttribute('src'); video.load(); }
    returned();
  }
  function watch() {
    stopWatch();
    if (inactive() || (pendingGesture && firstFrame)) return;
    if (!firstFrame) {
      timer = window.setTimeout(() => finish('failed', 'first-frame-timeout'), 8000);
    } else if (advanced) {
      timer = window.setTimeout(() => finish('failed', 'stalled'), 10000);
    } else {
      startupSince = window.performance.now();
      timer = window.setTimeout(() => {
        if (inactive()) return;
        if (video.currentTime > lastTime) progress();
        else offerPlay();
      }, startupRemaining);
    }
  }
  function progress() {
    mediaTime();
    if (!firstFrame || video.currentTime === lastTime) return;
    if (video.currentTime > lastTime) advanced = true;
    lastTime = video.currentTime;
    watch();
  }
  function offerPlay() {
    ++attempt;
    pendingGesture = true;
    video.pause();
    opening.waiting();
    play.hidden = false;
    play.focus({preventScroll: true});
    watch();
  }
  async function startPlayback() {
    if (inactive() || !opening.active) return;
    const current = ++attempt;
    try {
      await video.play();
    } catch (error) {
      if (current !== attempt || !opening.active) return;
      if (error instanceof DOMException && error.name === 'NotAllowedError') offerPlay();
      else finish('failed', 'play-error');
    }
  }
  function visibility() {
    if (inactive()) {
      ++attempt;
      video.pause();
      opening.waiting();
      stopWatch();
    } else {
      watch();
      if (!pendingGesture) void startPlayback();
    }
  }

  video.addEventListener('loadeddata', () => {
    firstFrame = true;
    lastTime = video.currentTime;
    watch();
  }, options);
  video.addEventListener('timeupdate', progress, options);
  video.addEventListener('seeked', mediaTime, options);
  video.addEventListener('playing', () => {
    if (inactive() || pendingGesture) return;
    opening.playing();
    audio.activate();
    if (!frameHandle) sampleFrame();
    window.clearTimeout(gestureCheck);
    gestureCheck = window.setTimeout(() => {
      if (opening.active && !inactive() && audio.needsFilmGesture()) offerPlay();
    }, 250);
  }, options);
  video.addEventListener('ended', () => finish('ended', 'ended'), options);
  video.addEventListener('error', () => finish('failed', 'media-error'), options);
  skip.addEventListener('click', () => finish('skipped', 'button'), options);
  layer.addEventListener('cancel', e => { e.preventDefault(); finish('skipped','escape'); }, options);
  play.addEventListener('click', () => {
    audio.activate();
    pendingGesture = false;
    advanced = false;
    lastTime = video.currentTime;
    startupRemaining = 2000;
    play.hidden = true;
    layer.focus({preventScroll: true});
    watch();
    void startPlayback();
  }, options);
  window.addEventListener('keydown', e => {
    if (e.code === 'Tab' || (e.target instanceof HTMLButtonElement &&
        layer.contains(e.target) && (e.code === 'Space' || e.code === 'Enter'))) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) finish('skipped', 'escape');
    } else {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, {...options, capture: true});
  document.addEventListener('visibilitychange', visibility, options);
  window.addEventListener('blur', () => {
    if (document.activeElement?.tagName === 'IFRAME' && document.hasFocus()) return;
    blurred = true; visibility();
  }, options);
  window.addEventListener('focus', () => { if (blurred) { blurred = false; visibility(); } }, options);
  window.addEventListener('pagehide', () => close(false), options);
  size.observe(canvas);
  size.observe(viewport);
  window.addEventListener('scroll', align, {...options,capture:true});
  window.addEventListener('resize', align, options);
  align();
  viewport.classList.remove('revealing-opening');
  viewport.classList.add('showing-opening');
  layer.dataset.film = opening.id;
  layer.setAttribute('aria-label',opening.id === 'V00' ? '오프닝' : '장면 영상');
  play.textContent = opening.id === 'V00' ? '▶ 오프닝 보기' : '▶ 영상 보기';
  play.hidden = true;
  layer.hidden = false;
  layer.showModal();
  skip.hidden = !opening.inspect().skipAllowed;
  layer.focus({preventScroll: true});
  if (!preloaded) video.src = url;
  watch();
  void startPlayback();
}
