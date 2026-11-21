import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright';

const url = process.env.XETOPIA_URL, out = process.env.XETOPIA_EVIDENCE;
if (!url || !out) throw Error('Set checkpoint URL and reveal evidence directory');
const baseline = new URL('../cp17-r1/', url).href;
const preview = process.argv[2] === 'preview';
const sizes = [[1280, 800], [390, 844]];
const times = [0, 100, 200, 350, 500, 800];
const frames = join(out, 'frames');
await mkdir(frames, {recursive: true});
const browser = await chromium.launch({channel: 'msedge'});

// Only the preview page gets these rules. The checkpoint uses its own CSS.
function previewCSS(variant) {
  if (variant === 'H1') return '/* original cp17-r1 */';
  const staggered = variant === 'H3';
  return `
    @keyframes preview-opacity { from {opacity: 0} to {opacity: 1} }
    #viewport.preview-reveal > :where(:not(#canvas-host, #opening)) {
      animation: preview-opacity ${staggered ? 200 : 250}ms linear var(--preview-delay, ${staggered ? 300 : 0}ms) backwards;
    }
    ${staggered ? '#viewport.preview-reveal > .world-objective {--preview-delay: 0ms} #viewport.preview-reveal > .world-hud {--preview-delay: 150ms}' : ''}
  `;
}

async function capture(variant, width, height) {
  const shipped = variant === 'cp17-r2';
  const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1});
  try {
    // Advance the Phaser clock by the same amount in every column. Seeking
    // native CSS animations separately avoids screenshot/PNG encoding latency.
    const epoch = new Date('2026-01-01T00:00:00Z');
    await page.clock.install({time: epoch});
    await page.clock.pauseAt(new Date(epoch.getTime() + 1000));
    await page.addInitScript(() => sessionStorage.setItem('xetopia.film.V00.seen', '1'));
    await page.goto(shipped ? url : baseline);
    await page.clock.runFor(250);
    await page.waitForFunction(() => window.xetopiaInspect?.().film.V00.skipAllowed, null, {polling: 50});
    if (!shipped) await page.addStyleTag({content: previewCSS(variant)});
    // Let the existing one-shot story style settle as it would during V00.
    await new Promise(resolve => setTimeout(resolve, 600));
    await page.evaluate(variant => {
      const layer = document.querySelector('#opening'), viewport = layer.parentElement;
      new MutationObserver((_, observer) => {
        if (!layer.hidden) return;
        observer.disconnect();
        if (variant !== 'cp17-r2') viewport.classList.add('preview-reveal');
        window.cutAnimations = viewport.getAnimations({subtree: true}).filter(animation =>
          ['preview-opacity', 'opening-hud-in', 'guide-ring'].includes(animation.animationName));
        for (const animation of window.cutAnimations) {
          animation.pause();
          animation.currentTime = 0;
        }
      }).observe(layer, {attributes: true, attributeFilter: ['hidden']});
    }, variant);
    await page.keyboard.press('Escape');
    const count = await page.evaluate(() => {
      if (window.xetopiaInspect().film.V00.state !== 'skipped') throw Error('Missing comparison cut');
      return window.cutAnimations.filter(a => ['preview-opacity', 'opening-hud-in'].includes(a.animationName)).length;
    });
    assert.ok(variant === 'H1' ? count === 0 : count >= 3, variant + ' HUD animations: ' + count);
    let previous = 0;
    for (const time of times) {
      if (time > previous) await page.clock.runFor(time - previous);
      await page.evaluate(time => {
        for (const animation of window.cutAnimations) {
          if (animation.playState !== 'idle') animation.currentTime = time;
        }
      }, time);
      await page.screenshot({path: join(frames, `${variant}-${width}-${time}.png`)});
      previous = time;
    }
  } finally { await page.close(); }
}

async function sheet(variants, width, height, file) {
  const labels = {H1: 'cp17-r1 · H1 (original)', H2: 'cp17-r1 · H2 (250 ms)', H3: 'cp17-r1 · H3 (staggered)', 'cp17-r2': 'cp17-r2 · shipped'};
  const cell = Math.min(width, 680), row = Math.round(height * cell / width);
  const page = await browser.newPage({viewport: {width: 84 + 3 * cell, height: 42 + 6 * row}});
  try {
    const items = ['<b>Cut +</b>', ...variants.map(v => '<b>' + labels[v] + '</b>')];
    for (const time of times) {
      items.push('<b>' + time + ' ms</b>');
      for (const variant of variants) {
        const data = await readFile(join(frames, `${variant}-${width}-${time}.png`));
        items.push('<img src="data:image/png;base64,' + data.toString('base64') + '">');
      }
    }
    await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#191620;color:#fff;font:16px Arial;display:grid;grid-template-columns:84px repeat(3,${cell}px);grid-template-rows:42px repeat(6,${row}px)}b{align-self:center;text-align:center}img{display:block;width:100%;height:100%}</style>` + items.join(''));
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    await page.screenshot({path: join(out, file)});
  } finally { await page.close(); }
}

// This observer uses the real browser clock. It neither seeks animations nor
// modifies styles. The first sample is the microtask at overlay removal.
function observeCut({outcome, input}) {
  if (outcome === 'skipped') sessionStorage.setItem('xetopia.film.V00.seen', '1');
  let cut;
  const classes = window.revealClasses = [];
  const elapsed = () => performance.now() - cut;
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyD' && cut !== undefined) window.revealProbe.key = {ms: elapsed(), trusted: e.isTrusted};
  }, true);
  document.addEventListener('click', e => {
    if (e.target.closest('#pause') && cut !== undefined) window.revealProbe.click = {ms: elapsed(), trusted: e.isTrusted};
  }, true);
  new MutationObserver(records => {
    const viewport = document.querySelector('#viewport'), layer = document.querySelector('#opening');
    if (!viewport || !layer) return;
    if (records.some(r => r.target === viewport && r.attributeName === 'class' &&
        (viewport.classList.contains('revealing-opening') || r.oldValue?.includes('revealing-opening'))))
      classes.push({ms: performance.now(), active: viewport.classList.contains('revealing-opening')});
    if (cut !== undefined || !layer.hidden || !records.some(r => r.target === layer && r.attributeName === 'hidden')) return;
    const state = window.xetopiaInspect?.();
    if (!state || !['ended','skipped','failed'].includes(state.film.V00.state)) return;
    cut = performance.now();
    const objective = viewport.querySelector('.world-objective'), hud = viewport.querySelector('.world-hud');
    const rest = [...viewport.children].filter(e => ![layer,objective,hud].includes(e) && e.id !== 'canvas-host' && e.getClientRects().length);
    const probe = window.revealProbe = {outcome: state.film.V00.state, activeAtCut: viewport.classList.contains('revealing-opening'),
      rest: rest.map(e => e.id || e.className), initialX: state.world.player.x, samples: []};
    const opacity = e => Number(getComputedStyle(e).opacity);
    const sample = () => probe.samples.push({ms: elapsed(), objective: opacity(objective), hud: opacity(hud), rest: rest.map(opacity)});
    sample();
    const timer = setInterval(sample, 16);
    setTimeout(() => {
      clearInterval(timer); sample();
      probe.remainingClass = viewport.classList.contains('revealing-opening');
      probe.complete = true;
    }, 1000);
    const position = () => {
      const ms = elapsed(), x = window.xetopiaInspect().world.player.x;
      probe.firstRafMs ??= ms;
      if (x !== probe.initialX) probe.movement ??= {ms, x};
      else if (input === 'keyboard' && ms < 1000) requestAnimationFrame(position);
    };
    requestAnimationFrame(position);
    if (input) {
      const box = viewport.querySelector('#pause').getBoundingClientRect();
      void window.sendCutInput({x: box.x + box.width/2, y: box.y + box.height/2});
    }
  }).observe(document, {subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['hidden','class']});
}

async function measure(outcome, {reduced = false, input, stage} = {}) {
  const page = await browser.newPage({viewport: {width: 1280, height: 800}, reducedMotion: reduced ? 'reduce' : 'no-preference'});
  try {
    if (input) await page.exposeBinding('sendCutInput', async (_, point) => {
      if (input === 'keyboard') await page.keyboard.down('d');
      else await page.mouse.click(point.x, point.y);
    });
    await page.addInitScript(observeCut, {outcome, input});
    if (outcome === 'failed') await page.route('**/*.mp4', r => r.fulfill({contentType:'video/mp4', body:'invalid media'}));
    await page.goto(stage ? url+'?inspectStage='+stage : url);
    if (stage) {
      await page.waitForFunction(() => window.xetopiaInspect?.().world.steps > 0);
      await page.waitForTimeout(1000);
      const result = await page.evaluate(() => ({state: window.xetopiaInspect().film.V00.state,
        classes: window.revealClasses, objective: getComputedStyle(document.querySelector('.world-objective')).opacity}));
      assert.deepEqual(result, {state: 'idle', classes: [], objective: '1'});
      return {stage, ...result};
    }
    if (outcome === 'ended') {
      await page.waitForFunction(() => document.querySelector('video').currentTime > .1);
      await page.locator('video').evaluate(v => { v.currentTime = v.duration-.18; });
    } else if (outcome === 'skipped') {
      await page.locator('[data-film-skip]').waitFor();
      await page.keyboard.press('Escape');
    }
    await page.waitForFunction(() => window.revealProbe?.complete, null, {timeout: 8000});
    const result = await page.evaluate(() => ({...window.revealProbe, classes: window.revealClasses,
      panel: !document.querySelector('#pause-panel').hidden}));
    if (input === 'keyboard') await page.keyboard.up('d');
    return {...result, input, reduced};
  } finally { await page.close(); }
}

function checkCurve(result) {
  const {samples, reduced} = result;
  const first = samples[0], full = s => [s.objective,s.hud,...s.rest];
  assert.ok(result.activeAtCut && !result.remainingClass && result.classes.some(c => !c.active));
  assert.ok(result.rest.includes('world-guidance') && result.rest.includes('world-footer') && result.rest.includes('interaction'));
  result.objective90Ms = samples.find(s => s.objective >= .9)?.ms;
  result.all99Ms = samples.find(s => full(s).every(a => a >= .99))?.ms;
  assert.ok(result.objective90Ms <= 250 && result.all99Ms <= 600);
  if (reduced) assert.ok(full(first).every(a => a === 1));
  else {
    assert.ok(full(first).every(a => a === 0));
    const objectiveStart = samples.find(s => s.objective > 0), hudStart = samples.find(s => s.hud > 0);
    const restStart = samples.find(s => s.rest.some(a => a > 0));
    assert.ok(objectiveStart.ms < hudStart.ms && hudStart.ms < restStart.ms);
  }
  if (result.input === 'keyboard') {
    assert.ok(result.key?.trusted && result.key.ms <= Math.max(17, result.firstRafMs));
    assert.ok(result.movement?.x > result.initialX && result.movement.ms <= 100);
  }
  if (result.input === 'pointer') assert.ok(result.click?.trusted && result.click.ms < 150 && result.panel);
}

async function compareCanvas() {
  const opening = join(out,'..','opening');
  const openingReport = JSON.parse(await readFile(join(opening,'report.json'), 'utf8'));
  assert.equal(openingReport.url, url);
  const reference = JSON.parse(await readFile('docs/evidence/cp17-r1/opening-recheck/transition.json','utf8'));
  const page = await browser.newPage();
  const sizes = [];
  try {
    for (const prior of reference.sizes) {
      const {width,height} = prior;
      const names = ['last-display','first-canvas','master-display'];
      const images = await Promise.all(names.map(async name =>
        'data:image/png;base64,'+(await readFile(join(opening,name+'-'+width+'.png'))).toString('base64')));
      const [mae,masterToCanvas,videoToMaster] = await page.evaluate(async ({images,width,height}) => {
        const pixels = await Promise.all(images.map(async src => {
          const image = new Image(); image.src = src; await image.decode();
          if (image.width !== width || image.height !== height) throw Error('Frame dimensions differ');
          const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
          const context = canvas.getContext('2d'); context.drawImage(image,0,0);
          return context.getImageData(0,0,width,height).data;
        }));
        return [[0,1],[2,1],[0,2]].map(([a,b]) => {
          let sum = 0;
          for (let i=0;i<pixels[a].length;i+=4) for (let k=0;k<3;k++) sum+=Math.abs(pixels[a][i+k]-pixels[b][i+k]);
          return sum/(width*height*3);
        });
      }, {images,width,height});
      sizes.push({width,height,mae,prior:prior.screenToCanvasRGBMAE,delta:mae-prior.screenToCanvasRGBMAE,masterToCanvas,videoToMaster});
    }
  } finally { await page.close(); }
  await writeFile(join(out,'transition.json'), JSON.stringify(sizes,null,2)+'\n');
  assert.ok(sizes.length === 2 && sizes.every(s => Math.abs(s.delta) <= .5));
}

try {
  for (const [width, height] of sizes) {
    const variants = preview ? ['H1', 'H2', 'H3'] : ['H1', 'H3', 'cp17-r2'];
    for (const variant of preview ? variants : ['cp17-r2']) await capture(variant, width, height);
    const file = `${preview ? 'compare' : 'shipped'}-${width}x${height}.png`;
    await sheet(variants, width, height, file);
    console.log(file, times);
  }
  if (!preview) {
    const curves = [], segments = [];
    for (const [outcome,options] of [['ended',{input:'keyboard'}],['skipped',{}],['failed',{}],
        ['skipped',{reduced:true}],['skipped',{input:'pointer'}]]) {
      const result = await measure(outcome, options);
      curves.push(result);
      assert.equal(result.outcome,outcome);
    }
    for (const stage of ['island','ice','horror']) segments.push(await measure('idle',{stage}));
    // Retain raw samples even if an acceptance threshold fails.
    try { curves.forEach(checkCurve); }
    finally { await writeFile(join(out,'opacity.json'), JSON.stringify({url,curves,segments},null,2)+'\n'); }
    await compareCanvas();
    console.log('HUD, input, reduced motion, three exits, three segment URLs and canvas MAE passed');
  }
} finally { await browser.close(); }
