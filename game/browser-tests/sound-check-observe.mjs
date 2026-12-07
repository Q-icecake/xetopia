// Installed by Playwright in a single page. Observe native audio paths and actual
// media events; the shipped page has no test switch or recording hook.
export function observeSoundCheck() {
  if (window !== top) return;
  const connect = AudioNode.prototype.connect, nativeStart = AudioBufferSourceNode.prototype.start;
  const nativeStop = AudioBufferSourceNode.prototype.stop, nativePlay = HTMLMediaElement.prototype.play;
  const edges = new WeakMap(), sources = [], phases = [], chunks = [];
  const durations = {M01:132.174, A04:6.354, W01:.413, W10:1.158, X03:1.30, P07:1.209, V00:76};
  let master, mediaNode, capture, recorder, stopped, recordingAt, armed = false;
  let clicked, played, playing, hiddenAt, offered = false, peakBars = 0;
  const stamp = () => performance.timeOrigin + performance.now();
  AudioNode.prototype.connect = function(dest, ...args) {
    const result = connect.call(this, dest, ...args);
    const children = edges.get(this) ?? []; children.push(dest); edges.set(this, children);
    if (dest === this.context.destination && this instanceof GainNode) {
      master = this;
      if (armed) queueMicrotask(arm);
    }
    return result;
  };
  AudioBufferSourceNode.prototype.start = function(when = 0, offset = 0, duration) {
    const result = nativeStart.apply(this, arguments);
    const id = Object.keys(durations).find(k => Math.abs(this.buffer.duration-durations[k]) < .020);
    if (id) {
      const row = {id, node:this, at:Math.max(this.context.currentTime,when), offset, ended:false, duration};
      this.addEventListener('ended', () => { row.ended = true; }, {once:true});
      sources.push(row);
    }
    return result;
  };
  AudioBufferSourceNode.prototype.stop = function(when) {
    const row = sources.find(s => s.node === this);
    if (row) row.fadeStop = (when || this.context.currentTime) - this.context.currentTime;
    return nativeStop.apply(this, arguments);
  };
  function pathGain(node) {
    if (node === node.context.destination) return 1;
    for (const dest of edges.get(node) ?? []) {
      const rest = pathGain(dest);
      if (rest !== null) return rest * (node instanceof GainNode ? node.gain.value : 1);
    }
    return null;
  }
  function sample() {
    const active = sources.filter(s => !s.ended && s.at <= s.node.context.currentTime);
    return Object.fromEntries(active.map(s => [s.id, {gain:pathGain(s.node), offset:s.offset,
      position:s.offset+s.node.context.currentTime-s.at}]));
  }
  function onStart() { clicked ??= performance.now(); }
  document.addEventListener('click', e => {
    if (e.target.closest?.('[data-start]')) onStart();
  }, true);
  window.addEventListener('keydown', e => {
    if (e.code === 'Enter' && document.querySelector('#sound-check:not([hidden])')) onStart();
  }, true);
  HTMLMediaElement.prototype.play = function() {
    if (this.closest('#opening') && played == null) played = performance.now();
    return nativePlay.apply(this, arguments);
  };
  document.addEventListener('playing', e => {
    if (e.target.closest?.('#opening') && playing == null) playing = performance.now();
  }, true);
  new MutationObserver(() => {
    const root = document.querySelector('#sound-check');
    if (clicked != null && (!root || root.hidden)) hiddenAt ??= performance.now();
    if (document.querySelector('#opening[open] [data-film-play]:not([hidden])')) offered = true;
    const readout = root?.querySelector('.sound-parts [aria-current]');
    if (!readout) return;
    if (phases.at(-1)?.part !== readout.textContent) phases.push({part:readout.textContent, at:performance.now()});
    peakBars = Math.max(peakBars, root.querySelectorAll('.sound-meter .lit').length);
  }).observe(document, {subtree:true, attributes:true, childList:true});
  function arm() {
    armed = true;
    if (!master || recorder) return;
    const ctx = master.context;
    capture = ctx.createMediaStreamDestination();
    connect.call(master,capture);
    mediaNode = ctx.createMediaElementSource(document.querySelector('#opening video'));
    connect.call(mediaNode,capture); connect.call(mediaNode,ctx.destination);
    recorder = new MediaRecorder(capture.stream, {mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000});
    recorder.ondataavailable = e => { if(e.data.size) chunks.push(e.data); };
    stopped = new Promise(resolve => recorder.addEventListener('stop', resolve, {once:true}));
    recordingAt = stamp(); recorder.start(200);
  }
  window.soundObservation = {
    sample, arm,
    spans:() => ({phases:[...phases], peakBars,
      closeMs:hiddenAt-clicked, playMs:played-clicked, playingMs:playing-clicked, offered,
      masterGain:master?.gain.value ?? null,
      fadeStops:sources.filter(s => s.fadeStop != null && s.duration != null).map(s => s.fadeStop),
      livePreview:sources.filter(s => !s.ended && s.duration != null).length}),
    async endRecording() {
      const end = stamp(); recorder.stop(); await stopped;
      const blob = new Blob(chunks, {type:recorder.mimeType});
      const data = await new Promise(resolve => {
        const reader = new FileReader(); reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(blob);
      });
      mediaNode.disconnect(capture);
      return {data, start:recordingAt, end};
    },
  };
}
