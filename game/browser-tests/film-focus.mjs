import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {checkVisibility, launchNativeEdge} from './film-visibility.mjs';

const url = process.env.XETOPIA_URL, out = process.env.XETOPIA_EVIDENCE;
if (!url || !out) throw Error('Set checkpoint URL and focus evidence directory');
await mkdir(out, {recursive: true});
const browser = await launchNativeEdge();
const cdp = await browser.newBrowserCDPSession();
const report = {url, browser: browser.version(), cases: [], errors: [], expected404: [], external: []};
const selected = new Set(process.argv.slice(2));

async function read(page) {
  return page.evaluate(() => ({
    focused: document.hasFocus(), hidden: document.hidden,
    time: document.querySelector('video').currentTime, paused: document.querySelector('video').paused,
    panel: !document.querySelector('#pause-panel').hidden, worldSteps: window.xetopiaInspect().world.steps,
    state: window.xetopiaInspect().film.V00.state, activeElement: document.activeElement.tagName
  }));
}

async function withWindows(name, width, height, mode, run) {
  if (selected.size && !selected.has(name)) return;
  const ctx = await browser.newContext({viewport: {width, height}});
  const result = {name, width, height};
  report.cases.push(result);
  try {
    const page = await ctx.newPage();
    page.on('pageerror', e => report.errors.push(String(e)));
    page.on('console', m => {
      if (m.type() !== 'error') return;
      if (mode === 'missing' && m.location().url.endsWith('.mp4') && /404/.test(m.text())) report.expected404.push(m.text());
      else report.errors.push(m.text());
    });
    await ctx.route('**/*', r => {
      const target = new URL(r.request().url());
      if (/^https?:$/.test(target.protocol) && target.origin !== new URL(url).origin) {
        report.external.push(target.href); return r.abort();
      }
      if (target.pathname.endsWith('.mp4') && ['missing','decode'].includes(mode))
        return r.fulfill({status: mode === 'missing' ? 404 : 200, contentType:'video/mp4', body:'invalid media'});
      return r.continue();
    });
    const gameCDP = await ctx.newCDPSession(page);
    const {targetInfo} = await gameCDP.send('Target.getTargetInfo');
    const nextPage = ctx.waitForEvent('page');
    const {targetId} = await cdp.send('Target.createTarget', {
      url: 'about:blank', browserContextId: targetInfo.browserContextId, newWindow: true, background: false
    });
    const other = await nextPage;
    const gameWindow = await cdp.send('Browser.getWindowForTarget', {targetId: targetInfo.targetId});
    const otherWindow = await cdp.send('Browser.getWindowForTarget', {targetId});
    assert.notEqual(gameWindow.windowId, otherWindow.windowId);
    result.windowIds = [gameWindow.windowId, otherWindow.windowId];
    await other.bringToFront();
    await other.waitForFunction(() => document.hasFocus(), null, {polling: 50, timeout: 5000});
    await page.waitForFunction(() => !document.hidden && !document.hasFocus(), null, {polling: 50, timeout: 5000});
    await page.addInitScript(mode => {
      const state = window.focusStart = {atNavigation: {focused: document.hasFocus(), hidden: document.hidden}};
      if (mode === 'pending' || mode === 'blocked') {
        window.restoreMediaPlay = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = () => mode === 'pending' ? new Promise(() => {}) :
          Promise.reject(new DOMException('activation', 'NotAllowedError'));
      }
      const event = () => ({ms: performance.now(), focused: document.hasFocus(), hidden: document.hidden});
      document.addEventListener('loadeddata', e => {
        if (!(e.target instanceof HTMLVideoElement)) return;
        const video = e.target, initial = video.currentTime;
        state.frame = {...event(), mediaTime: initial};
        function poll() {
          if (video.currentTime > initial) state.motion = {...event(), mediaTime: video.currentTime};
          else if (!state.button) setTimeout(poll, 10);
        }
        poll();
      }, true);
      new MutationObserver(records => {
        const button = document.querySelector('[data-film-play]');
        if (button && !button.hidden && records.some(r => r.target === button) && !state.button) state.button = event();
      }).observe(document, {subtree: true, attributes: true, attributeFilter: ['hidden']});
    }, mode);
    await run(page, other, result);
    result.status = 'passed';
  } catch (error) {
    result.status = 'failed';
    result.error = String(error.stack ?? error);
    console.error(name, result.error);
  } finally { await ctx.close(); }
}

async function waitStart(page, result, focused) {
  await page.waitForFunction(wanted => document.hasFocus() === wanted && !document.hidden, focused, {polling: 20});
  result.beforeNavigation = await page.evaluate(() => ({focused: document.hasFocus(), hidden: document.hidden}));
  await page.goto(url, {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => window.focusStart.motion || window.focusStart.button, null, {polling: 20, timeout: 6000});
  const start = result.start = await page.evaluate(() => window.focusStart);
  // The new document can report false during commit even in the foreground
  // window. Check the owning window before navigation and the actual media events.
  if (!focused) assert.equal(start.atNavigation.focused, false);
  for (const event of [start.frame, start.motion]) {
    assert.equal(event?.hidden, false); assert.equal(event.focused, focused);
  }
  result.motionFromFrameMs = start.motion.ms - start.frame.ms;
  assert.ok(start.motion.ms <= 2000 && result.motionFromFrameMs <= 2000);
  assert.equal((await read(page)).worldSteps, 0);
}

try {
  for (const [width,height] of [[1280,800],[960,600]]) {
    await withWindows('unfocused-'+width, width, height, 'natural', async (page,other,result) => {
      await waitStart(page, result, false);
      assert.equal(await other.evaluate(() => document.hasFocus()), true);
    });
  }
  await withWindows('lose-focus-and-end', 960, 600, 'natural', async (page,other,result) => {
    await page.bringToFront();
    await waitStart(page, result, true);
    await other.bringToFront();
    await page.waitForFunction(() => !document.hasFocus() && !document.hidden, null, {polling: 30});
    const away = result.away = await read(page);
    await page.waitForFunction(t => document.querySelector('video').currentTime > t+.25, away.time, {polling: 20});
    const later = result.later = await read(page);
    for (const s of [away,later]) {
      assert.equal(s.focused || s.hidden || s.paused || s.panel, false); assert.equal(s.worldSteps, 0);
    }
    // Native ended, while the other OS window is still active.
    await page.locator('video').evaluate(v => { v.currentTime = v.duration-.18; });
    await page.waitForFunction(() => window.xetopiaInspect().film.V00.state === 'ended', null, {polling: 20});
    result.end = await read(page);
    assert.equal(result.end.focused || result.end.hidden || result.end.panel, false);
    assert.equal(result.end.activeElement, 'CANVAS');
    assert.equal(await other.evaluate(() => document.hasFocus()), true);
    assert.equal(await page.locator('#opening').isHidden(), true);
    assert.equal(await page.locator('.world-hud').isVisible(), true);
    await page.bringToFront();
    const x = () => page.evaluate(() => window.xetopiaInspect().world.player.x);
    const initial = await x();
    await page.keyboard.down('d');
    await page.waitForFunction(x => window.xetopiaInspect().world.player.x > x+7, initial);
    await page.keyboard.up('d');
    const right = await x();
    await page.keyboard.down('a');
    await page.waitForFunction(x => window.xetopiaInspect().world.player.x < x-5, right);
    await page.keyboard.up('a');
    result.movement = [initial, right, await x()];
  });
  for (const mode of ['pending','blocked','missing','decode']) {
    await withWindows(mode, 960, 600, mode, async (page,other,result) => {
      await page.goto(url, {waitUntil: 'domcontentloaded'});
      if (mode === 'missing' || mode === 'decode') {
        await page.waitForFunction(() => window.xetopiaInspect?.().film.V00.state === 'failed', null, {polling: 20});
        result.exit = await read(page);
        assert.equal(result.exit.focused || result.exit.hidden || result.exit.panel, false);
        assert.equal(await page.locator('#opening').isHidden(), true);
        assert.equal(await page.evaluate(() => sessionStorage.getItem('xetopia.film.V00.seen')), null);
      } else {
        const play = page.locator('[data-film-play]');
        await play.waitFor();
        await page.waitForFunction(() => window.focusStart.frame && window.focusStart.button, null, {polling: 20});
        result.start = await page.evaluate(() => window.focusStart);
        assert.equal(result.start.button.focused || result.start.button.hidden, false);
        result.buttonFromFrameMs = result.start.button.ms - result.start.frame.ms;
        if (mode === 'pending') assert.ok(Math.abs(result.buttonFromFrameMs - 2000) <= 250);
        assert.equal((await read(page)).worldSteps, 0);
        await page.screenshot({path: join(out,mode+'.png')});
        await page.evaluate(() => { HTMLMediaElement.prototype.play = window.restoreMediaPlay; });
        await play.click();
        await page.waitForFunction(() => document.querySelector('video').currentTime > .1);
        const active = await page.evaluate(() => window.xetopiaInspect().film.V00);
        assert.equal(active.skipAllowed, false);
        assert.equal(await play.isHidden(), true);
        result.afterClick = await read(page);
      }
    });
  }
  if (!selected.size || selected.has('tab-visibility')) {
    await checkVisibility(browser, url, out);
    report.cases.push({name:'tab-visibility',status:'passed'});
  }
} finally {
  await browser.close();
  await writeFile(join(out,'focus.json'), JSON.stringify(report,null,2)+'\n');
}
console.log(report.cases.map(c => [c.name,c.status,c.motionFromFrameMs,c.buttonFromFrameMs]));
assert.ok(report.cases.length && report.cases.every(c => c.status === 'passed'));
assert.deepEqual(report.errors, []); assert.deepEqual(report.external, []);
