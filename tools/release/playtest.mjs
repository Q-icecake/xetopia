import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { join, resolve, extname, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { chromium } from '../../game/browser-tests/node_modules/playwright/index.mjs';

const root = resolve(import.meta.dirname, '../..');
const patched = process.argv[2] === 'v0.3.1';
const checks = patched ? await import('./playtest-v031.mjs') : null;
const sound = patched || process.argv[2] === 'v0.3.0';
const cel = sound || process.argv[2] === 'v0.2.0';
const tag = cel ? process.argv[2] : 'v0.1.0';
const web = join(root, 'release', tag, 'web'), guide = join(root, 'release', tag, 'guide');
const evidence = join(root, 'docs/evidence', patched ? 'I-09' : sound ? 'I-06' : cel ? 'I-04' : 'R-01');
const types = { '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.html':'text/html',
  '.webp':'image/webp', '.png':'image/png', '.mp4':'video/mp4', '.ogg':'audio/ogg', '.mp3':'audio/mpeg' };
const exeUrl = process.argv[cel ? 3 : 2];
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

async function opening(viewport, touch = false, blockOnce = false) {
  const context = await browser.newContext({ viewport, isMobile: touch, hasTouch: touch, deviceScaleFactor: 1 });
  // 외부 요청은 보내기 전에 차단하고 실패로 집계한다.
  await context.route(/^https?:/, route => {
    const address = new URL(route.request().url());
    if (address.origin !== new URL(url).origin) { result.external.push(address.hostname); return route.abort(); }
    return route.continue();
  });
  if (blockOnce) await context.addInitScript(checks.blockFirstMoviePlay);
  const tab = await context.newPage();
  tab.on('pageerror', e => result.errors.push(cel ? 'pageerror' : e.message));
  tab.on('console', m => { if (m.type() === 'error') result.errors.push(cel ? 'console.error' : m.text()); });
  tab.on('response', r => {
    const name = new URL(r.url()).pathname;
    if (r.status() >= 400) result.badResponses.push([r.status(), name]);
    requests.add(name);
  });
  await tab.goto(sound ? url + '?audioTrace=1' : url, { waitUntil:'domcontentloaded' });
  if (patched) {
    const audition = !touch && !blockOnce;
    if (audition) await shotAfterCard(tab);
    const card = await checks.startGame(tab, {audition, blockOnce});
    (result.startChecks ??= []).push({viewport, ...card});
  }
  await tab.locator('#opening').waitFor();
  if (cel) {
    const play = tab.locator('[data-film-play]');
    if (!patched || blockOnce) await play.waitFor({ timeout: 15000 });
    else assert(await play.isHidden());
    assert(await tab.locator('[data-film-skip]').isHidden());
    await tab.keyboard.press('Escape');
    if (!patched || blockOnce) await play.click();
    await tab.waitForFunction(() => {
      const video = document.querySelector('#opening video');
      return !video.paused && !video.muted && video.volume > 0 && video.webkitAudioDecodedByteCount > 0;
    });
    result.openingAudio = { playButton: !patched || blockOnce, firstEscapeKeptOpening: true, unmuted: true, decodedAudio: true };
  }
  await tab.waitForFunction(() => document.querySelector('video').currentTime > 1.0, null, { timeout: 20000 });
  result.opened.push({ viewport, touch, currentTime: await tab.locator('video').evaluate(v => v.currentTime),
    pcNotice: await tab.getByText(/PC에서 해 주세요|키보드가 필요/).count() > 0 });
  return tab;
}

async function shotAfterCard(tab) {
  await tab.locator('#sound-check').waitFor();
  await shot(tab, mode + '-sound-check');
}

async function firstChest(page, skipWith = 'escape') {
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
  if (cel) {
    const layer = page.locator('#opening[open][data-film="V01"]');
    await layer.waitFor();
    await wait(() => document.querySelector('#opening video').currentTime > 0.15);
    if (sound) {
      await page.evaluate(async () => {
        const { getAudioRuntime } = await import(new URL('./audio/runtime.mjs', location.href));
        const runtime = getAudioRuntime();
        window.releaseAudio = runtime;
        window.releaseAudioSamples = [];
        const timer = setInterval(() => {
          const a = runtime.inspect();
          if (a.film?.id !== 'V01') return clearInterval(timer);
          window.releaseAudioSamples.push({gain:a.filmGains.bgm, running:a.contextState === 'running',
            filmPause:a.pauseReasons.includes('film'), voices:a.voices.filter(v => v.playing && v.scene === 'film:V01')
              .map(v => ({id:v.voice, position:v.position}))});
        }, 20);
      });
      await wait(() => window.releaseAudioSamples.some(s => s.gain > 0 && s.gain < 0.99));
      await wait(() => window.releaseAudio.trace().some(e => e.id === 'V01' && e.kind === 'film-frame' && e.afterGain > 0.1));
    }
    assert(await layer.locator('[data-film-skip]').isVisible());
    if (skipWith === 'escape') {
      await layer.locator('video').screenshot({ path: join(evidence, 'first-chest-film.png') });
      await page.keyboard.press('Escape');
    } else await layer.locator('[data-film-skip]').click();
    await wait(expected => window.xetopiaInspect().film.V01.reason === expected, skipWith);
    if (sound) {
      await wait(() => window.releaseAudio.trace().some(e => e.id === 'V01' && e.kind === 'film-restored'));
      const music = await page.evaluate(() => {
        const runtime = window.releaseAudio, a = runtime.inspect();
        const events = runtime.trace().filter(e => e.id === 'V01');
        const release = events.find(e => e.kind === 'film-release');
        const restored = events.find(e => e.kind === 'film-restored');
        const voice = a.voices.find(v => v.voice === restored.voice && v.playing);
        const samples = window.releaseAudioSamples;
        const during = samples.flatMap(s => s.voices).find(v => v.id === restored.voice);
        return { samples:samples.length, filmPause:samples.some(s => s.filmPause),
          clockRunning:samples.every(s => s.running), lowestGain:Math.min(...samples.map(s => s.gain)),
          restoredGain:a.filmGains.bgm, releaseSeconds:release.seconds,
          duringPosition:during?.position, restoredPosition:voice?.position,
          continued:voice != null && voice.voice === release.voice && during != null && voice.position > during.position };
      });
      (result.music ??= {})[skipWith] = music;
      assert(music.samples && !music.filmPause && music.clockRunning && (patched ? Math.abs(music.lowestGain - 10 ** (-10/20)) < .002 : music.lowestGain < 1) &&
        music.restoredGain === 1 && music.releaseSeconds === 0.5 && music.continued);
    }
    await page.locator('.story-quiz[open]').waitFor();
    result.firstChest ??= { film: 'V01', played: true, puzzleOpened: true };
    result.firstChest[skipWith + 'Skipped'] = true;
    return;
  }
  await page.locator('.story-quiz[open]').waitFor();
  assert.equal((await state()).mode, 'puzzle');
  await page.getByText('왕이 넘어지면?', { exact: false }).first().waitFor();
  await shot(page, 'web-first-puzzle');
  result.puzzle = '갸루 첫 상자 · 왕이 넘어지면?';
}

try {
  const executablePath = process.env.XETOPIA_BROWSER || join(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe');
  assert(existsSync(executablePath));
  browser = await chromium.launch({ executablePath, headless: true,
    args: cel ? ['--autoplay-policy=document-user-activation-required'] : [] });
  result.browser = browser.version();
  page = await opening({ width: 1280, height: 800 });
  if (exeUrl) await shot(page, 'windows-opening');
  else {
    if (cel) await shot(page, 'web-opening');
    else await shot(page, 'opening', guide);
    console.log('첫 실행 오프닝 재생 중');
    await page.waitForFunction(() => window.xetopiaInspect().film.V00.state === 'ended', null, { timeout: 105000 });
    assert.equal(await page.evaluate(() => window.xetopiaInspect().world.stageId), 'gyaru');
    await page.locator('#viewport.revealing-opening').waitFor({state:'hidden'});
    if (!cel) await shot(page, 'web-first-map');
    await firstChest(page);
    if (patched) result.returnSounds = await checks.rewardSounds(page);
    else await page.keyboard.press('Escape');
    // 하위 경로에서 퍼즐 단독 페이지를 직접 열고 새로고침·뒤로 가기를 확인한다.
    await page.goto(new URL('puzzles.html?puzzle=sudoku', url).href);
    await page.locator('dialog[open]').waitFor();
    await page.reload(); await page.locator('dialog[open]').waitFor();
    if (patched) result.corner = await checks.corner(page);
    await page.goBack();
    if (cel) {
      // 뒤로 가면 새 캠페인이므로 오프닝 첫 시청 규칙을 다시 따른다.
      if (patched) await checks.startGame(page, {audition:false, blockOnce:false});
      const start = page.locator('[data-film-play]');
      await page.locator('#opening[open][data-film="V00"]').waitFor();
      await page.waitForFunction(() => !document.querySelector('[data-film-play]').hidden ||
        document.querySelector('#opening video').currentTime > 0.3);
      if (await start.isVisible()) await start.click();
      await page.waitForFunction(() => window.xetopiaInspect().film.V00.state === 'ended', null, { timeout: 105000 });
      await page.locator('#viewport.revealing-opening').waitFor({state:'hidden'});
      await firstChest(page, 'button');
      await page.keyboard.press('Escape');
      // 배포 JS의 실제 import.meta.url 기준 주소를 브라우저에서 전부 요청한다.
      const assets = readdirSync(join(web, 'assets'));
      const bundle = assets.find(n => /^game-.*\.js$/.test(n));
      const code = readFileSync(join(web, 'assets', bundle), 'utf8');
      const directory = sound ? 'media/film/s1' : 'assets';
      const movies = readdirSync(join(web, directory)).filter(n => /^V\d\d.*\.mp4$/.test(n)).sort();
      assert.equal(movies.length, 25);
      for (const [i, name] of movies.entries()) {
        assert(name.startsWith('V' + String(i).padStart(2, '0') + (sound ? '.' : '-')));
        const reference = sound ? '../' + directory + '/' + name : name;
        assert(code.includes('new URL(' + String.fromCharCode(96) + reference + String.fromCharCode(96) + ',import.meta.url)'));
        const response = await page.request.get(new URL(reference, new URL('assets/' + bundle, url)).href);
        assert.equal(response.status(), 200);
        assert((await response.body()).equals(readFileSync(join(web, directory, name))));
      }
      result.moviePathsVerified = movies.length;
    } else await page.locator('[data-film-skip]').click();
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
    if (patched) {
      const fallback = await opening({width:1280,height:800}, false, true);
      await fallback.context().close();
      result.blockedPlayRecovery = true;
    }
    assert([...requests].some(x => /\/audio\/(ogg|mp3)\//.test(x)));
  }
  assert.deepEqual(result.errors, []); assert.deepEqual(result.badResponses, []); assert.deepEqual(result.external, []);
  result.passed = true;
} catch (error) {
  result.failureType = error.name;
  result.failure = cel ? String(error.stack).split('\n').filter(line => /playtest(?:-v031)?\.mjs:\d+/.test(line)).slice(0, 2).map(line => line.match(/playtest(?:-v031)?\.mjs:\d+:\d+/)?.[0]) : error.message;
  process.exitCode = 1;
  if (!cel && page && !page.isClosed()) {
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
