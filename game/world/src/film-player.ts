type FilmState = 'idle' | 'waiting' | 'playing' | 'ended' | 'skipped' | 'failed';
type StorageAccess = () => Pick<Storage, 'getItem' | 'setItem'>;
const seenKey = 'xetopia.film.V00.seen';

// This object owns only presentation state. It has no reference to a game model.
export class Opening {
  private storage: StorageAccess;
  private state: FilmState = 'idle';
  private seenBefore = false;
  private reason: string | null = null;

  constructor(storage: StorageAccess) { this.storage = storage; }
  get active() { return this.state === 'waiting' || this.state === 'playing'; }
  inspect() {
    return {state: this.state, seenBefore: this.seenBefore,
      skipAllowed: this.active && this.seenBefore, reason: this.reason};
  }
  start() {
    if (this.state !== 'idle') return;
    try { this.seenBefore = this.storage().getItem(seenKey) === '1'; } catch { /* first view */ }
    this.state = 'waiting';
  }
  playing() { if (this.active) this.state = 'playing'; }
  waiting() { if (this.active) this.state = 'waiting'; }
  finish(state: 'ended' | 'skipped' | 'failed', reason: string) {
    if (!this.active || (state === 'skipped' && !this.seenBefore)) return false;
    if (state === 'ended') {
      try { this.storage().setItem(seenKey, '1'); } catch { /* storage is optional */ }
    }
    this.state = state;
    this.reason = reason;
    return true;
  }
}

export function showOpening(opening: Opening, canvas: HTMLCanvasElement, returned: () => void) {
  const layer = document.querySelector<HTMLElement>('#opening')!;
  const viewport = layer.parentElement!;
  const video = layer.querySelector('video')!;
  const play = layer.querySelector<HTMLButtonElement>('[data-film-play]')!;
  const skip = layer.querySelector<HTMLButtonElement>('[data-film-skip]')!;
  const events = new AbortController();
  const options = {signal: events.signal};
  let pendingGesture = false;
  let firstFrame = false;
  let advanced = false;
  let lastTime = 0;
  let startupRemaining = 2000;
  let startupSince: number | undefined;
  let timer = 0;
  let attempt = 0;

  function align() {
    const box = canvas.getBoundingClientRect(), parent = viewport.getBoundingClientRect();
    Object.assign(layer.style, {left: (box.left - parent.left) + 'px', top: (box.top - parent.top) + 'px',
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
    stopWatch();
    events.abort();
    size.disconnect();
    video.pause();
    layer.hidden = true;
    if (reveal) {
      viewport.classList.replace('showing-opening', 'revealing-opening');
      window.setTimeout(() => viewport.classList.remove('revealing-opening'), 550);
    } else viewport.classList.remove('showing-opening');
  }
  function finish(state: 'ended' | 'skipped' | 'failed', reason: string) {
    if (opening.finish(state, reason)) { close(true); returned(); }
  }
  function watch() {
    stopWatch();
    if (document.hidden || (pendingGesture && firstFrame)) return;
    if (!firstFrame) {
      timer = window.setTimeout(() => finish('failed', 'first-frame-timeout'), 8000);
    } else if (advanced) {
      timer = window.setTimeout(() => finish('failed', 'stalled'), 10000);
    } else {
      startupSince = window.performance.now();
      timer = window.setTimeout(() => {
        if (document.hidden) return;
        if (video.currentTime > lastTime) progress();
        else offerPlay();
      }, startupRemaining);
    }
  }
  function progress() {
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
    if (document.hidden || !opening.active) return;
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
    if (document.hidden) {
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
  video.addEventListener('playing', () => { if (!document.hidden && !pendingGesture) opening.playing(); }, options);
  video.addEventListener('ended', () => finish('ended', 'ended'), options);
  video.addEventListener('error', () => finish('failed', 'media-error'), options);
  skip.addEventListener('click', () => finish('skipped', 'button'), options);
  play.addEventListener('click', () => {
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
    } else if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  }, {...options, capture: true});
  document.addEventListener('visibilitychange', visibility, options);
  window.addEventListener('pagehide', () => close(false), options);
  size.observe(canvas);
  size.observe(viewport);
  align();
  layer.hidden = false;
  skip.hidden = !opening.inspect().skipAllowed;
  layer.focus({preventScroll: true});
  video.src = new URL('../../media/film/V00.mp4', import.meta.url).href;
  watch();
  void startPlayback();
}
