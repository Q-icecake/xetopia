// E-13 browser verification of deliverables/XETOPIA_Game_Review_Studio.html (headless Edge, existing Playwright).
// Writes only to docs/evidence/E-13/verify/ and a temporary browser profile.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
const require = createRequire(process.env.LOCALAPPDATA + '/npm-cache/_npx/9833c18b2d85bc59/node_modules/');
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const HTML = path.join(ROOT, 'deliverables', 'XETOPIA_Game_Review_Studio.html');
const OUT = path.join(ROOT, 'docs', 'evidence', 'E-13', 'verify');
fs.mkdirSync(OUT, { recursive: true });
const URL0 = pathToFileURL(HTML).href;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'xrs-profile-'));
const checks = []; const errors = [];
const ok = (name, pass, detail) => { checks.push({ name, pass: !!pass, detail }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail !== undefined ? ' — ' + JSON.stringify(detail).slice(0, 200) : '')); };
const watch = p => { p.on('pageerror', e => errors.push('pageerror ' + e)); p.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); }); };
const PHOTO = path.join(ROOT, 'docs/evidence/E-13/shots/cp20-r2--quiz-wrong.png');

async function open(ctx, hash = '') { const p = ctx.pages()[0] || await ctx.newPage(); watch(p); await p.goto(URL0 + hash); await p.waitForFunction(() => document.querySelector('#nav .nav-item')); return p; }
const clickRadio = (p, name, value) => p.locator(`input[name="${name}"][value="${value}"]`).check({ force: true });

let ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, acceptDownloads: true, viewport: { width: 1280, height: 800 } });
let page = await open(ctx);
// 1. server pill and overview
await page.waitForFunction(() => /연결됨|꺼짐/.test(document.querySelector('#server-text').textContent), null, { timeout: 8000 });
ok('server pill detects running 5173 server', /연결됨/.test(await page.textContent('#server-text')), await page.textContent('#server-text'));
await page.screenshot({ path: OUT + '/overview-1280.png', fullPage: false });
// 2. every view renders, images decode, no horizontal overflow
const views = await page.evaluate(() => [...document.querySelectorAll('#nav .nav-item')].map(a => a.getAttribute('href')));
ok('navigation lists 16 views', views.length === 16, views);
for (const v of views) {
  await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(250);
  const r = await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('main img')];
    await Promise.all(imgs.map(i => i.decode().catch(() => null)));
    return { h1: document.querySelector('main h1')?.textContent, imgs: imgs.length, broken: imgs.filter(i => !i.naturalWidth).length, overflow: document.documentElement.scrollWidth - innerWidth, active: document.querySelector('.nav-item.active')?.getAttribute('href') };
  });
  ok(`view ${v} renders (${r.h1})`, r.h1 && r.broken === 0 && r.overflow <= 0 && r.active === v, r);
}
// 3. compare viewer: wipe and mode switch
await page.evaluate(() => { location.hash = '#s3'; }); await page.waitForTimeout(300);
const wipe = page.locator('.wipe').first();
await wipe.locator('input[type=range]').fill('20');
ok('wipe slider moves divider', (await wipe.evaluate(e => e.style.getPropertyValue('--pos'))) === '20%');
await page.locator('.cmp').first().locator('.seg button', { hasText: '나란히' }).click();
ok('compare switches to side-by-side', await page.locator('.cmp').first().locator('.figs figure').count() === 2);
await page.locator('.cmp .shot').first().click(); await page.waitForTimeout(150);
ok('lightbox opens with caption', !(await page.locator('#lightbox').isHidden()) && /cp16-r2/.test(await page.textContent('#lightbox .cap')), await page.textContent('#lightbox .cap'));
await page.keyboard.press('ArrowRight'); const cap2 = await page.textContent('#lightbox .cap');
ok('lightbox arrow key goes to next image', /cp20-r2/.test(cap2), cap2);
await page.keyboard.press('Escape'); ok('lightbox closes with Esc', await page.locator('#lightbox').isHidden());
// 4. launch links point at the configured local server and respond
const links = await page.evaluate(() => [...new Set([...document.querySelectorAll('.launch-row a.btn')].map(a => a.href))]);
let allLinks = [];
for (const v of views.filter(x => /^#s\d+$|#final|#timeline/.test(x))) { await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(150); allLinks.push(...await page.evaluate(() => [...document.querySelectorAll('a[target=_blank]')].map(a => a.href))); }
allLinks = [...new Set(allLinks)];
const gameLinks = allLinks.filter(h => h.startsWith('http://127.0.0.1:5173/'));
const fileLinks = allLinks.filter(h => h.startsWith('file:'));
const linkResults = [];
for (const h of gameLinks) { const r = await ctx.request.get(h); linkResults.push([h, r.status()]); }
ok(`all ${gameLinks.length} game links return 200 on 5173`, linkResults.every(x => x[1] === 200), linkResults.filter(x => x[1] !== 200));
const missingFiles = fileLinks.map(h => fileURLToPath(h)).filter(p => !fs.existsSync(p));
ok(`all ${fileLinks.length} evidence file links exist`, missingFiles.length === 0, missingFiles);
// open three game links in real tabs and confirm the game boots at the intended stage
for (const [u, stage] of [[gameLinks.find(h => h.endsWith('cp20-r2/?inspectStage=ice')), 'ice'], [gameLinks.find(h => h.endsWith('cp16-r2/?inspectStage=horror')), 'horror'], [gameLinks.find(h => h.endsWith('cp20-r2/')), 'gyaru']]) {
  const g = await ctx.newPage(); await g.goto(u); await g.waitForFunction(() => window.xetopiaInspect?.().world, null, { timeout: 15000 });
  const s = await g.evaluate(() => { const i = window.xetopiaInspect(); return { stage: i.world.stageId, hp: i.world.player.hp, film: i.film?.V00?.state ?? 'none' }; });
  ok(`game link boots ${u.replace('http://127.0.0.1:5173', '')}`, s.stage === stage, s); await g.close();
}
const puzzle = await ctx.newPage(); await puzzle.goto(gameLinks.find(h => h.includes('puzzles.html?puzzle=grid'))); await puzzle.waitForTimeout(1500);
ok('puzzle practice link opens grid guide', await puzzle.evaluate(() => /전력망/.test(document.body.innerText)), await puzzle.title()); await puzzle.close();
// 5. fill two stations differently, attach a photo, check isolation
await page.evaluate(() => { location.hash = '#s1'; }); await page.waitForTimeout(300);
await clickRadio(page, 's1-tested', 'yes'); await clickRadio(page, 's1-works', 'ok'); await clickRadio(page, 's1-r-understand', '4'); await clickRadio(page, 's1-r-visual', '5');
await page.fill('#s1-memo', 'S1 메모: 영상 좋음'); await page.fill('#s1-bad', 'S1 불편: 74초가 길다'); await page.fill('#s1-detail', 'S1 상세\n두 줄');
await page.locator('.check').first().locator('button.y').click(); await page.locator('.check').nth(2).locator('button.n').click();
await page.setInputFiles('#s1-photo', PHOTO); await page.waitForFunction(() => document.querySelectorAll('.photo img').length === 1);
await page.locator('.photo input').first().fill('사진 설명 S1');
await clickRadio(page, 's1-verdict', 'keep');
await page.evaluate(() => { location.hash = '#s3'; }); await page.waitForTimeout(300);
await clickRadio(page, 's3-tested', 'partly'); await clickRadio(page, 's3-r-fun', '2'); await page.fill('#s3-revert', 'S3 되돌리기: 하트 5개로'); await clickRadio(page, 's3-verdict', 'fix');
await page.waitForTimeout(700);
const st = await page.evaluate(() => ({ s1: S.stations.s1, s3: S.stations.s3, s2: S.stations.s2 }));
ok('station evaluations stay separate', st.s1.memo.startsWith('S1') && st.s3.memo === '' && st.s3.revert.startsWith('S3') && st.s1.revert === '' && st.s2.verdict === '' && st.s1.photos.length === 1 && st.s3.photos.length === 0, { s1: st.s1.verdict, s3: st.s3.verdict });
ok('scene checks stored per station', st.s1.checks.c0 === 'ok' && st.s1.checks.c2 === 'issue' && Object.keys(st.s3.checks).length === 0, st.s1.checks);
ok('progress counts finished stations', /평가 2\/11/.test(await page.textContent('#prog-text')), await page.textContent('#prog-text'));
// 6. final timer
await page.evaluate(() => { location.hash = '#final'; }); await page.waitForTimeout(300);
await page.getByRole('button', { name: '시작', exact: true }).click(); await page.waitForTimeout(1200);
await page.locator('.mark', { hasText: '갸루 통과' }).click(); await page.waitForTimeout(400);
await page.getByRole('button', { name: '엔딩 도착 / 취소' }).click(); await page.waitForTimeout(400);
const tm = await page.evaluate(() => S.final.timer);
ok('final timer records start, split and end', tm.startedAt && tm.endedAt && tm.marks.gyaru && tm.marks.ending, tm);
await clickRadio(page, 'final-r-overall', '3'); await page.fill('#final-detail', '최종 상세 의견'); await page.waitForTimeout(600);
// 7. reload restores
await page.reload(); await page.waitForFunction(() => document.querySelector('#nav .nav-item')); await page.evaluate(() => { location.hash = '#s1'; }); await page.waitForTimeout(400);
ok('reload restores text, radio, photo', (await page.inputValue('#s1-memo')) === 'S1 메모: 영상 좋음' && await page.locator('input[name="s1-verdict"][value="keep"]').isChecked() && await page.locator('.photo img').count() === 1);
// 8. exports
async function grab(fn, name) { const [d] = await Promise.all([page.waitForEvent('download'), fn()]); const p = path.join(OUT, name); await d.saveAs(p); return { p, suggested: d.suggestedFilename() }; }
const j = await grab(() => page.click('#btn-save'), 'export-sample.json');
const data = JSON.parse(fs.readFileSync(j.p, 'utf8'));
const s1 = data.stations.find(s => s.id === 's1'), s3 = data.stations.find(s => s.id === 's3');
ok('JSON export has labeled evaluations and photo', data.schema === 'xetopia-game-review/1' && s1.verdictLabel === '유지 (승인)' && s1.ratings['이해하기 쉬움'] === 4 && s1.photos[0].dataUrl.startsWith('data:image/jpeg') && s3.verdictLabel === '수정 필요' && data.final.playMinutes !== null && data.final.ratings['게임 전체 완성도'] === 3, { file: j.suggested, bytes: fs.statSync(j.p).size });
ok('JSON export lists scenes with results', s1.scenes[0].result === '그렇다' && s1.scenes[2].result === '아니다');
await page.click('#btn-menu'); const hx = await grab(() => page.click('[data-act=export-html]'), 'export-sample.html');
const htmlText = fs.readFileSync(hx.p, 'utf8');
ok('HTML report contains verdicts, texts and photo', htmlText.includes('유지 (승인)') && htmlText.includes('S1 불편: 74초가 길다') && htmlText.includes('data:image/jpeg') && htmlText.includes('최종 상세 의견'), { file: hx.suggested });
await page.click('#btn-menu'); const md = await grab(() => page.click('[data-act=export-md]'), 'export-sample.md');
const mdText = fs.readFileSync(md.p, 'utf8');
ok('Markdown summary contains every station and requests', (mdText.match(/^## \d+\./gm) || []).length === 10 && mdText.includes('## F. 최종 통합 플레이') && mdText.includes('S3 되돌리기') && mdText.includes('개선 요청 모음'));
// 9. requests board aggregates
await page.evaluate(() => { location.hash = '#requests'; }); await page.waitForTimeout(300);
ok('requests board aggregates notes from stations', (await page.locator('.req').count()) >= 4, await page.locator('.req').count());
// 10. new browser session restores (close and relaunch same profile)
await ctx.close();
ctx = await chromium.launchPersistentContext(profile, { channel: 'msedge', headless: true, acceptDownloads: true, viewport: { width: 1280, height: 800 } });
page = await open(ctx, '#s3');
await page.waitForTimeout(500);
ok('new browser session restores records', (await page.inputValue('#s3-revert')) === 'S3 되돌리기: 하트 5개로' && await page.locator('input[name="s3-verdict"][value="fix"]').isChecked());
// 11. reset then import file, then undo
await page.click('#btn-menu'); await page.click('[data-act=reset]'); await page.locator('#dlg button', { hasText: '지우기' }).click(); await page.waitForTimeout(500);
ok('reset clears this browser', await page.evaluate(() => S.stations.s1.memo === '' && S.stations.s3.verdict === ''));
await page.setInputFiles('#file-import', j.p); await page.locator('#dlg button', { hasText: '불러오기' }).click(); await page.waitForTimeout(600);
const after = await page.evaluate(() => ({ m: S.stations.s1.memo, v: S.stations.s3.verdict, ph: S.stations.s1.photos.length, t: S.final.timer.marks.gyaru }));
ok('import restores all evaluations from exported file', after.m === 'S1 메모: 영상 좋음' && after.v === 'fix' && after.ph === 1 && after.t, after);
await ctx.close();
// 12. a completely fresh browser profile can continue from the file
const fresh = fs.mkdtempSync(path.join(os.tmpdir(), 'xrs-fresh-'));
ctx = await chromium.launchPersistentContext(fresh, { channel: 'msedge', headless: true, viewport: { width: 1280, height: 800 } });
page = await open(ctx, '#summary');
ok('fresh profile starts empty', await page.evaluate(() => S.stations.s1.memo === ''));
await page.setInputFiles('#file-import', j.p); await page.locator('#dlg button', { hasText: '불러오기' }).click(); await page.waitForTimeout(500);
await page.evaluate(() => { location.hash = '#summary'; }); await page.waitForTimeout(300);
ok('fresh profile shows imported summary', /유지 \(승인\)/.test(await page.textContent('main table')) && /수정 필요/.test(await page.textContent('main table')));
// 13. phone width and dark mode screenshots
await page.setViewportSize({ width: 390, height: 844 });
for (const v of ['#overview', '#s3', '#final', '#summary']) { await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(350); const of = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(`390px no horizontal scroll ${v}`, of <= 0, of); }
await page.evaluate(() => { location.hash = '#s3'; }); await page.waitForTimeout(300); await page.screenshot({ path: OUT + '/s3-390.png' });
await page.setViewportSize({ width: 1280, height: 800 });
await page.emulateMedia({ colorScheme: 'dark' }); await page.evaluate(() => { location.hash = '#s5'; }); await page.waitForTimeout(300); await page.screenshot({ path: OUT + '/s5-dark-1280.png' });
await page.emulateMedia({ colorScheme: 'light' });
for (const v of ['#s3', '#s7', '#final', '#summary', '#timeline']) { await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(350); await page.screenshot({ path: OUT + `/${v.slice(1)}-1280.png` }); }
await page.evaluate(() => { location.hash = '#s8'; }); await page.waitForTimeout(300);
await page.locator('.audio-row button').first().click(); await page.waitForTimeout(700);
ok('sound sample plays without error toast', !/재생하지 못했습니다/.test(await page.textContent('#toast')));
await ctx.close();
ok('no page or console errors', errors.length === 0, errors.slice(0, 5));
const report = { at: new Date().toISOString(), html: path.relative(ROOT, HTML), browser: 'msedge headless (Playwright 1.66.0-alpha, existing install)', checks, passed: checks.filter(c => c.pass).length, total: checks.length, errors };
fs.writeFileSync(OUT + '/report.json', JSON.stringify(report, null, 1));
console.log(`\n${report.passed}/${report.total} passed`);
fs.rmSync(profile, { recursive: true, force: true }); fs.rmSync(fresh, { recursive: true, force: true });
