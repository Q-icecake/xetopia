// E-13 capture: same input, same viewport, read-only server. Original cp16-r2 vs Current cp20-r2.
// Keyboard only, no position/HP/progress injection. The one injected value is the same-tab "seen" flag
// (sessionStorage xetopia.film.V00.seen = "1") for scenarios that replay the game after the opening.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(process.env.LOCALAPPDATA + '/npm-cache/_npx/9833c18b2d85bc59/node_modules/');
const { chromium } = require('playwright');
const PORT = process.env.CAP_PORT || '5241';
const base = `http://127.0.0.1:${PORT}/checkpoints/`;
const out = process.argv[2];
const only = (process.argv[3] || '').split(',').filter(Boolean);
fs.mkdirSync(out, { recursive: true });
const report = { startedAt: new Date().toISOString(), port: PORT, viewport: '1280x800', browser: null, runs: [] };
const browser = await chromium.launch({ channel: 'msedge', headless: true });
report.browser = 'msedge ' + browser.version();

async function session(cp, fn, { seen = false, query = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  if (seen) await ctx.addInitScript(() => { try { sessionStorage.setItem('xetopia.film.V00.seen', '1'); } catch {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const state = () => page.evaluate(() => window.xetopiaInspect());
  const shot = async name => { const p = `${out}/${cp}--${name}.png`; await page.screenshot({ path: p }); return p; };
  const move = async target => {
    const right = (await state()).world.player.x < target, key = right ? 'd' : 'a';
    await page.keyboard.down(key);
    try { await page.waitForFunction(({ target, right }) => { const x = window.xetopiaInspect().world.player.x; return right ? x >= target : x <= target; }, { target, right }, { timeout: 12000 }); }
    finally { await page.keyboard.up(key); }
  };
  const jump = async (dir, landing) => {
    if (dir) await page.keyboard.down(dir); await page.keyboard.press('Space');
    try { await page.waitForFunction(s => window.xetopiaInspect().world.support === s, landing, { timeout: 6000 }); }
    finally { if (dir) await page.keyboard.up(dir); }
  };
  const runJump = async (dir, trig, until) => {
    const cmp = dir === 'd' ? '>=' : '<='; await page.keyboard.down(dir);
    try { await page.waitForFunction(`window.xetopiaInspect().world.player.x${cmp}${trig}`, null, { timeout: 8000, polling: 16 }); await page.keyboard.press('Space');
      await page.waitForFunction(`window.xetopiaInspect().world.player.x${cmp}${until}`, null, { timeout: 4000, polling: 16 }); }
    finally { await page.keyboard.up(dir); }
    await page.waitForTimeout(450);
  };
  const run = { cp, query, seen, shots: [], notes: [], errors };
  try {
    await page.goto(base + cp + '/' + query);
    await page.locator('#canvas-host canvas').waitFor();
    await fn({ page, state, shot: async n => run.shots.push(await shot(n)), move, jump, runJump, note: x => run.notes.push(x) });
  } catch (e) { run.failed = String(e).slice(0, 400); }
  report.runs.push(run);
  await ctx.close();
}

const skipOpening = async (page, state) => {
  const s = await state();
  if (!s.film) return 'no-film';
  await page.waitForFunction(() => window.xetopiaInspect().film.V00.skipAllowed === true, null, { timeout: 8000 });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => ['skipped', 'ended'].includes(window.xetopiaInspect().film.V00.state), null, { timeout: 5000 });
  await page.waitForTimeout(800);
  return (await state()).film.V00.state;
};

const scenarios = {
  // 1. First screen when the game page opens.
  async first(cp) {
    await session(cp, async ({ page, state, shot, note }) => {
      await page.waitForTimeout(3000); await shot('open-3s');
      const s = await state(); note({ film: s.film?.V00?.state ?? 'none', stage: s.world.stageId, hp: s.world.player.hp, objective: s.world.objective });
      if (!s.film) return;
      // Natural end of V00: last displayed frame, the cut, and the staggered HUD.
      await page.waitForFunction(() => { const v = document.querySelector('video'); return v && v.currentTime >= 73.6; }, null, { timeout: 120000, polling: 50 });
      await shot('v00-last');
      await page.waitForFunction(() => window.xetopiaInspect().film.V00.state === 'ended', null, { timeout: 10000, polling: 16 });
      const t0 = Date.now(); await shot('cut-0ms'); note({ cutShotDelayMs: Date.now() - t0 });
      await page.waitForTimeout(150); await shot('cut-150ms');
      await page.waitForTimeout(500); await shot('cut-650ms');
      note({ afterEnd: (await state()).film.V00 });
    });
  },
  // 2. Map starts through the inspection address (no opening there).
  async stages(cp) {
    for (const st of ['island', 'ice', 'horror']) {
      await session(cp, async ({ page, state, shot, note }) => {
        await page.waitForTimeout(2500); await shot(st + '-start');
        const s = await state(); note({ stage: s.world.stageId, hp: s.world.player.hp, objective: s.world.objective });
      }, { query: '?inspectStage=' + st });
    }
  },
  // 3. Same D input across the ice strip: speed and frost.
  async ice(cp) {
    await session(cp, async ({ page, state, shot, note }) => {
      await page.waitForTimeout(1500);
      const marks = {};
      await page.keyboard.down('d');
      try {
        await page.waitForFunction(() => window.xetopiaInspect().world.player.x + 14 >= 350, null, { timeout: 8000, polling: 16 }); marks.enter = (await state()).world.elapsedMs;
        await page.waitForFunction(() => window.xetopiaInspect().world.player.x + 14 >= 470, null, { timeout: 8000, polling: 16 }); await shot('ice-mid');
        marks.mid = (await state()).world.elapsedMs;
        await page.waitForFunction(() => window.xetopiaInspect().world.player.x + 14 >= 590, null, { timeout: 8000, polling: 16 }); marks.exit = (await state()).world.elapsedMs;
      } finally { await page.keyboard.up('d'); }
      note({ iceCrossWorldMs: marks.exit - marks.enter, marks, hp: (await state()).world.player.hp });
    }, { query: '?inspectStage=ice' });
  },
  // 4. Pause screen (Esc) on the island start.
  async pause(cp) {
    await session(cp, async ({ page, state, shot, note }) => {
      await page.waitForTimeout(2000); await page.locator('#canvas-host canvas').click({ position: { x: 640, y: 400 } }).catch(() => {});
      await page.keyboard.press('Escape'); await page.waitForTimeout(600); await shot('pause');
      note({ mode: (await state()).world.mode });
    }, { query: '?inspectStage=island' });
  },
  // 5. Gyaru first chest: one wrong answer, then the right one. Same keyboard route in both builds.
  async quiz(cp) {
    await session(cp, async ({ page, state, shot, move, jump, runJump, note }) => {
      note({ skip: await skipOpening(page, state) });
      await page.locator('#canvas-host canvas').focus().catch(() => {});
      await runJump('d', 600, 745); await move(850); await runJump('a', 726, 600); await move(432);
      await jump('d', 'stair'); await runJump('a', 520, 380); await move(286);
      await page.waitForFunction(() => window.xetopiaInspect().world.lift.state === 'waiting', null, { timeout: 8000 });
      await move(100); await page.waitForFunction(() => window.xetopiaInspect().world.lift.state === 'top', null, { timeout: 8000 });
      await move(386); await page.keyboard.press('e');
      await page.locator('.story-quiz[open]').waitFor({ timeout: 5000 });
      await page.waitForTimeout(400); await shot('quiz-open');
      const hpBefore = (await state()).world.player.hp;
      await page.locator('.story-quiz label:has(input[value="crown"])').click();
      await page.locator('.story-quiz button[type="submit"]').click();
      await page.waitForTimeout(350); await shot('quiz-wrong');
      const hpWrong = (await state()).world.player.hp;
      await page.waitForTimeout(1400);
      await page.locator('.story-quiz label:has(input[value="king-kong"])').click();
      await page.locator('.story-quiz button[type="submit"]').click();
      await page.waitForTimeout(250); await shot('quiz-right');
      await page.locator('.story-quiz').waitFor({ state: 'detached', timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(300); await shot('quiz-after');
      note({ hpBefore, hpWrong, hpAfter: (await state()).world.player.hp, riddle: (await state()).world.quiz.riddle });
    }, { seen: true });
  },
  // 6. Same lava, four times in a row (Gyaru floor 1, x 640-720).
  async lava(cp) {
    await session(cp, async ({ page, state, shot, note }) => {
      note({ skip: await skipOpening(page, state) });
      await page.locator('#canvas-host canvas').focus().catch(() => {});
      const hits = [];
      for (let i = 1; i <= 4; i++) {
        const hp0 = (await state()).world.player.hp;
        await page.keyboard.down('d');
        try { await page.waitForFunction(h => window.xetopiaInspect().world.player.hp < h, hp0, { timeout: 10000, polling: 16 }); } finally { await page.keyboard.up('d'); }
        const t = Date.now();
        if (i === 1) { await page.waitForTimeout(150); await shot('lava1-150ms'); }
        if (i === 4) { await page.waitForTimeout(250); await shot('lava4-250ms'); await page.waitForTimeout(650); await shot('lava4-900ms'); await page.waitForTimeout(1300); await shot('lava4-2200ms'); }
        const s = await state(); hits.push({ i, hpBefore: hp0, hpNow: s.world.player.hp, x: Math.round(s.world.player.x), keys: s.world.keys, ms: Date.now() - t });
        await page.waitForTimeout(i === 4 ? 200 : 1400);
      }
      const s = await state(); note({ hits, final: { hp: s.world.player.hp, x: Math.round(s.world.player.x), objective: s.world.objective } });
    }, { seen: true });
  },
};

const cps = ['cp16-r2', 'cp20-r2'];
for (const [name, fn] of Object.entries(scenarios)) {
  if (only.length && !only.includes(name)) continue;
  await Promise.all(cps.map(cp => fn(cp)));
}
report.finishedAt = new Date().toISOString();
fs.writeFileSync(out + '/capture-report.json', JSON.stringify(report, null, 1));
await browser.close();
console.log(JSON.stringify(report.runs.map(r => ({ cp: r.cp, q: r.query, shots: r.shots.length, failed: r.failed, notes: r.notes, errors: r.errors.length })), null, 0));
