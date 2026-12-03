import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { join, resolve, extname, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { chromium } from '../../game/browser-tests/node_modules/playwright/index.mjs';

const root = resolve(import.meta.dirname, '../..');
const web = join(root, 'release/v0.1.0/web'), guide = join(root, 'release/v0.1.0/guide');
const evidence = join(root, 'docs/evidence/R-01');
const types = { '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.html':'text/html',
  '.webp':'image/webp', '.png':'image/png', '.mp4':'video/mp4', '.ogg':'audio/ogg', '.mp3':'audio/mpeg' };
const exeUrl = process.argv[2];
if (exeUrl) assert.match(exeUrl, /^http:\/\/127\.0\.0\.1:\d+\/$/);
const mode = exeUrl ? 'windows' : 'web';
mkdirSync(guide, { recursive: true });
// 웹 검사는 다른 경로를 404로 두어 호스팅 최상위 폴더에 대한 숨은 의존성을 잡는다.
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (!url.pathname.startsWith('/xetopia/')) return res.writeHead(404).end();
    const name = decodeURIComponent(url.pathname.slice(9)) || 'index.html';
    const file = resolve(web, name);
    if (!file.startsWith(web + sep) || !types[extname(file)]) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': types[extname(file)], 'Content-Length': (await stat(file)).size });
    await pipeline(createReadStream(file), res);
  } catch { if (!res.headersSent && !res.destroyed) res.writeHead(404).end(); }
});
if (!exeUrl) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = exeUrl || 'http://127.0.0.1:' + server.address().port + '/xetopia/';
const result = { mode, mount: new URL(url).pathname, errors: [], badResponses: [], external: [], opened: [] };
const requests = new Set();
let browser, page;
const shot = (page, name, dir = evidence) => page.screenshot({ path: join(dir, name + '.png') });

async function opening(viewport, touch = false) {
  const context = await browser.newContext({ viewport, isMobile: touch, hasTouch: touch, deviceScaleFactor: 1 });
  // 외부 요청은 보내기 전에 차단하고 실패로 집계한다.
  await context.route(/^https?:/, route => {
    const address = new URL(route.request().url());
    if (address.origin !== new URL(url).origin) { result.external.push(address.hostname); return route.abort(); }
    return route.continue();
  });
  const tab = await context.newPage();
  tab.on('pageerror', e => result.errors.push(e.message));
  tab.on('console', m => { if (m.type() === 'error') result.errors.push(m.text()); });
  tab.on('response', r => {
    const name = new URL(r.url()).pathname;
    if (r.status() >= 400) result.badResponses.push([r.status(), name]);
    requests.add(name);
  });
  await tab.goto(url, { waitUntil:'domcontentloaded' });
  await tab.locator('#opening').waitFor();
  await tab.waitForFunction(() => document.querySelector('video').currentTime > 1.0, null, { timeout: 20000 });
  result.opened.push({ viewport, touch, currentTime: await tab.locator('video').evaluate(v => v.currentTime),
    pcNotice: await tab.getByText(/PC에서 해 주세요|키보드가 필요/).count() > 0 });
  return tab;
}

async function firstChest(page) {
  const wait = (predicate, arg) => page.waitForFunction(predicate, arg, { timeout: 14000 });
  const state = () => page.evaluate(() => window.xetopiaInspect().world);
  async function move(x) {
    const right = (await state()).player.x < x, key = right ? 'd' : 'a';
    await page.keyboard.down(key);
    try { await wait(({ x, right }) => right ? window.xetopiaInspect().world.player.x >= x
      : window.xetopiaInspect().world.player.x <= x, { x, right }); } finally { await page.keyboard.up(key); }
  }
  async function jump(key, support) {
    if (key) await page.keyboard.down(key);
    try { await page.keyboard.press('Space'); await wait(s => window.xetopiaInspect().world.support === s, support); }
    finally { if (key) await page.keyboard.up(key); }
  }
  await page.locator('#canvas-host canvas').focus();
  await move(600); await jump('d', 'floor1b'); await move(848);
  assert((await state()).keys.key1);
  await page.keyboard.down('a');
  try {
    await wait(() => window.xetopiaInspect().world.player.x <= 735);
    await page.keyboard.press('Space');
    await wait(() => window.xetopiaInspect().world.support === 'floor1a');
  } finally { await page.keyboard.up('a'); }
  await move(500); await jump(null, 'stair'); await jump('a', 'floor2'); await move(286); await move(90);
  await wait(() => { const w = window.xetopiaInspect().world; return w.lift.state === 'top' && w.support === 'lift'; });
  await move(386); await page.keyboard.press('e');
  await page.locator('.story-quiz[open]').waitFor();
  assert.equal((await state()).mode, 'puzzle');
  await page.getByText('왕이 넘어지면?', { exact: false }).first().waitFor();
  await shot(page, 'web-first-puzzle');
  result.puzzle = '갸루 첫 상자 · 왕이 넘어지면?';
}

try {
  const executablePath = process.env.XETOPIA_BROWSER || join(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe');
  assert(existsSync(executablePath));
  browser = await chromium.launch({ executablePath, headless: true });
  result.browser = browser.version();
  page = await opening({ width: 1280, height: 800 });
  if (exeUrl) await shot(page, 'windows-opening');
  else {
    await shot(page, 'opening', guide);
    console.log('첫 실행 오프닝 재생 중');
    await page.waitForFunction(() => window.xetopiaInspect().film.V00.state === 'ended', null, { timeout: 105000 });
    assert.equal(await page.evaluate(() => window.xetopiaInspect().world.stageId), 'gyaru');
    await page.locator('#viewport.revealing-opening').waitFor({state:'hidden'});
    await shot(page, 'web-first-map');
    await firstChest(page);
    await page.keyboard.press('Escape');
    // 하위 경로에서 퍼즐 단독 페이지를 직접 열고 새로고침·뒤로 가기를 확인한다.
    await page.goto(new URL('puzzles.html?puzzle=sudoku', url).href);
    await page.locator('dialog[open]').waitFor();
    await page.reload(); await page.locator('dialog[open]').waitFor();
    await page.goBack(); await page.locator('[data-film-skip]').click();
    await page.waitForFunction(() => window.xetopiaInspect().world.mode === 'world' && !window.xetopiaInspect().disposed);
    await page.locator('#canvas-host canvas').focus();
    await page.keyboard.down('d');
    try { await page.waitForFunction(() => window.xetopiaInspect().world.player.x > 85); }
    finally { await page.keyboard.up('d'); }
    result.reloadAndBack = true;
    for (const [name, width, height] of [['phone', 844, 390], ['tablet', 1024, 768]]) {
      const mobile = await opening({ width, height }, true);
      await shot(mobile, name + '-landscape');
      await mobile.context().close();
    }
    assert([...requests].some(x => /\/audio\/(ogg|mp3)\//.test(x)));
  }
  assert.deepEqual(result.errors, []); assert.deepEqual(result.badResponses, []); assert.deepEqual(result.external, []);
  result.passed = true;
} catch (error) {
  result.failure = error.message; process.exitCode = 1;
  if (page && !page.isClosed()) {
    result.state = await page.evaluate(() => { const w = window.xetopiaInspect?.().world;
      return w && { x: w.player.x, y: w.player.y, support: w.support, mode: w.mode, nearby: w.nearby }; }).catch(() => null);
    await shot(page, mode + '-diagnostic').catch(() => {});
  }
} finally {
  await browser?.close(); if (server.listening) await new Promise(resolve => server.close(resolve));
  result.requests = [...requests].filter(x => x.startsWith(new URL(url).pathname)).sort();
  writeFileSync(join(evidence, mode + '-playtest.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ ...result, requests: result.requests.length }));
}
