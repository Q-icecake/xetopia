// Historical v0.2 workflow. Current regression: browser-v03.playwright.js.
// This is a tool function, not a standalone node script. Output is local only.
async (page) => {
  const root = 'C:/Users/q_ice/OneDrive/Main/Codex/수과탐게임/docs/evidence/v0.2';
  const checks = [], metrics = {}, errors = [], failedRequests = [], externalRequests = [];
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const pass = name => checks.push(name);
  const state = () => page.evaluate(async () => (await import('./host.mjs')).getDemoState());
  const click = selector => page.locator(selector).click();
  const pick = (digit, value) => click(`label:has(input[data-digit="${digit}"][value="${value}"])`);
  const solve = async () => { for (const [d, n] of [[5, 2], [1, 1], [3, 3]]) await pick(d, n); };
  const noLeak = async () => {
    assert(await page.locator('.su-cell[data-region="ring"]').count() === 16, '16 ring cells');
    assert(await page.locator('.su-cell[data-region="ring"]').evaluateAll(cells => cells.every(c => c.textContent === '?' && c.getAttribute('aria-label').endsWith('가림') && Object.keys(c.dataset).length === 1 && !c.title)), 'ring values stay hidden in text, accessible name and data attributes');
    assert(await page.locator('.su-cell[data-region="masked"]').evaluateAll(cells => cells.every(c => c.textContent === '·' && c.getAttribute('aria-label').endsWith('가림'))), 'other hidden cells stay hidden');
  };
  const measure = () => page.evaluate(() => {
    const d = document.querySelector('dialog'), rect = d.getBoundingClientRect();
    const visible = selector => { const r = d.querySelector(selector).getBoundingClientRect(); return r.x >= rect.x && r.right <= rect.right && r.y >= rect.y && r.bottom <= rect.bottom; };
    return { width: rect.width, height: rect.height, x: rect.x, y: rect.y, horizontalOverflow: d.scrollWidth > d.clientWidth, scrollHeight: d.scrollHeight, clientHeight: d.clientHeight, boardVisible: visible('.su-board'), guideVisible: visible('.su-guide'), submitVisible: visible('.su-submit') };
  });
  const onError = error => errors.push(String(error));
  const onConsole = msg => { if (msg.type() === 'error') errors.push(msg.text()); };
  const onFailed = request => failedRequests.push(request.url());
  const onRequest = request => { if (!request.url().startsWith('http://127.0.0.1:5173/')) externalRequests.push(request.url()); };
  page.on('pageerror', onError); page.on('console', onConsole); page.on('requestfailed', onFailed); page.on('request', onRequest);
  let failure = null;
  try {
    await page.setViewportSize({ width: 960, height: 600 });
    await page.goto('http://127.0.0.1:5173/');
    await page.locator('dialog[open]').waitFor();
    assert(await page.getByRole('button', { name: /문제 열기|시작|다음/ }).count() === 0, 'no start or next gate');
    assert(await page.locator('.su-options input:disabled').count() === 0, 'input enabled immediately');
    await pick(5, 0);
    assert((await state()).snapshot.answers[5] === 0, 'answer before reading guide');
    await click('[data-action="reset"]');
    pass('automatic entry and immediately usable answer controls, no start/next gate');

    assert(await page.locator('.su-example').innerText() === '예를 들어, 모서리에 2가 1개 있으니, 고리에도 2가 1개 있어요.', 'derived example');
    assert(await page.locator('.su-example-cell').count() === 1 && await page.locator('.su-example-cell').innerText() === '2', 'only public example highlighted');
    for (const highlight of ['row', 'column', 'box']) {
      await click(`[data-highlight="${highlight}"]`);
      assert(await page.locator('.su-rule-area').count() === 9, `${highlight} highlights 9 cells`);
      await noLeak();
    }
    await click('[data-highlight="regions"]');
    assert(await page.locator('.su-corner-focus').count() === 16, 'four corner groups');
    await click('[data-highlight="example"]');
    assert((await state()).snapshot.cumulativeHintsUsed === 0 && (await state()).results.length === 0, 'guide free and never completes');
    pass('rule highlights, non-target example and region labels reveal no hidden value');

    metrics.desktop960 = await measure();
    assert(metrics.desktop960.width === 720 && metrics.desktop960.height <= 550 && metrics.desktop960.scrollHeight === metrics.desktop960.clientHeight && metrics.desktop960.boardVisible && metrics.desktop960.guideVisible && metrics.desktop960.submitVisible, '960x600 fits board, guide and answers');
    await page.screenshot({ path: `${root}/sudoku-guide-960.png` });
    pass('960x600 simultaneous board, basic guide and answer visibility');

    await pick(5, 0); await click('[data-action="proof"]');
    for (let step = 0; step < 3; step++) {
      await click(`[data-proof-step="${step}"]`); await noLeak();
      assert(await page.locator('.su-submit').isVisible(), 'proof never replaces answer form');
      assert(await page.locator('.su-diagram span').evaluateAll(cells => cells.every(c => ['', '1', '2'].includes(c.textContent))), 'proof uses only multiplicities');
      await page.screenshot({ path: `${root}/sudoku-proof-${step + 1}.png` });
    }
    assert(await page.locator('.su-diagram-corners .su-weight-1').count() === 16 && await page.locator('.su-diagram-ring .su-weight-1').count() === 16, 'subtraction shows two 16-cell remainders');
    const proofState = await state();
    assert(proofState.snapshot.cumulativeHintsUsed === 0 && proofState.snapshot.answers[5] === 0 && proofState.results.length === 0, 'proof keeps inputs, no hint or result');
    await pick(1, 0);
    pass('all three optional proof steps use abstract weights, preserve input and allow answering');

    const attempt = (await state()).context.attemptId;
    await page.keyboard.press('Escape');
    assert((await state()).results.at(-1).outcome === 'cancelled', 'escape cancels');
    await click('#open-puzzle');
    let s = await state();
    assert(s.context.attemptId !== attempt && s.snapshot.guide.proofOpen && s.snapshot.guide.proofStep === 2 && s.snapshot.answers[5] === 0 && s.snapshot.answers[1] === 0, 'reopen restores proof and both answers');
    await click('[data-action="proof"]');
    assert(await page.locator('#su-guide-body').isVisible(), 'proof closes into basic guide');
    await click('[data-action="guide"]');
    await click('[data-action="close"]'); await click('#open-puzzle');
    assert(!(await state()).snapshot.guide.expanded && await page.getByRole('button', { name: '도움말', exact: true }).isVisible(), 'collapsed state restored');
    await click('[data-action="guide"]');
    assert(await page.locator('#su-guide-body').isVisible(), 'help restores expanded guide');
    pass('close/reopen preserves proof stage, collapsed preference and zero answers with fresh attempt ID');

    await click('[data-action="reset"]'); await click('.su-submit');
    assert((await page.locator('.su-message').innerText()).includes('모두'), 'missing rejected');
    for (const digit of [5, 1, 3]) await pick(digit, 0);
    await click('.su-submit');
    assert((await page.locator('.su-message').innerText()).includes('아직 맞지'), 'all-zero wrong rejected');
    for (let n = 1; n <= 3; n++) {
      await click('[data-action="hint"]'); await noLeak();
      if (n === 1) assert(await page.locator('.su-target-focus .su-target').count() === 3, 'targets emphasized');
      if (n === 2) assert(await page.locator('.su-corner-focus').count() === 16, 'corners emphasized');
      if (n === 3) assert(await page.locator('.su-hint-cell').count() === 2 && await page.locator('.su-hint-cell').evaluateAll(cells => cells.every(c => c.textContent === '5' && c.dataset.region === 'corner')), 'only visible first-target cells emphasized');
    }
    await click('[data-action="hint"]'); await click('[data-action="reset"]');
    s = await state();
    assert(s.snapshot.hintStage === 3 && s.snapshot.assistanceUsed === 'guided' && Object.values(s.snapshot.answers).every(v => v === null) && s.applyCount === 0, 'hints cap, reset preserves assistance, no completion');
    pass('missing, explicit zero, wrong answer, three new hint stages and input reset');

    const beforeKeys = (await state()).movementKeys;
    for (const key of ['a', 'd', 'ArrowLeft', 'ArrowRight', 'Space', 'f']) await page.keyboard.press(key);
    assert((await state()).movementKeys === beforeKeys, 'modal keyboard isolated from host');
    await page.locator('[data-action="close"]').focus(); await page.keyboard.press('Shift+Tab');
    assert(await page.evaluate(() => document.activeElement.dataset.action === 'reset'), 'backward focus trap');
    await page.keyboard.press('Tab');
    assert(await page.evaluate(() => document.activeElement.dataset.action === 'close'), 'forward focus trap');
    pass('keyboard input isolation and modal focus wrap');

    await solve();
    const beforeResults = (await state()).results.length;
    await page.evaluate(() => {
      window.__qaSubmitAt = performance.now();
      const observer = new MutationObserver(() => { if (!document.querySelector('dialog')) { window.__qaReturnedAfter = performance.now() - window.__qaSubmitAt; observer.disconnect(); } });
      observer.observe(document.querySelector('#puzzle-container'), { childList: true });
      document.querySelector('form').requestSubmit();
      document.querySelector('form').requestSubmit();
    });
    assert(await page.locator('.su-revealed').count() === 16 && (await state()).results.length === beforeResults, 'ring reveals before return, duplicate submit inert');
    await page.screenshot({ path: `${root}/sudoku-success.png`, animations: 'disabled' });
    await page.locator('dialog').waitFor({ state: 'detached' });
    s = await state();
    metrics.returnDelayMs = await page.evaluate(() => window.__qaReturnedAfter);
    assert(metrics.returnDelayMs >= 1100 && metrics.returnDelayMs < 2200 && s.applyCount === 1 && s.results.length === beforeResults + 1 && s.results.at(-1).outcome === 'solved', 'automatic single solved after approximately 1.2s');
    await page.waitForTimeout(300);
    assert((await state()).applyCount === 1, 'no delayed duplicate application');
    pass('correct submission alone reveals ring and returns solved once after 1.2s; duplicate submit inert');

    await click('#open-puzzle'); await solve();
    await page.evaluate(() => { document.querySelector('form').requestSubmit(); document.querySelector('[data-action="close"]').click(); });
    await page.waitForTimeout(1400);
    s = await state();
    assert(s.results.length === 1 && s.results[0].outcome === 'solved' && s.applyCount === 1, 'success then close returns exactly one solved');
    pass('closing during success cancels reservation and returns one verified solved');

    await click('#open-puzzle'); await click('[data-action="close"]');
    const mount = async ({ index = 0, legacy = false, corrupt = false, snapshot = null } = {}) => page.evaluate(async args => {
      const { mountMinigame } = await import('./sudoku.mjs');
      const { SudokuSession } = await import('./logic/session.mjs');
      const { puzzles } = await (await fetch('./data/puzzles.proposed.json')).json();
      const puzzle = puzzles[args.index];
      const context = { stageId: 'qa', slotId: 'qa.sudoku', attemptId: crypto.randomUUID() };
      if (args.legacy) { args.snapshot = new SudokuSession(puzzle, context).getSnapshot(); delete args.snapshot.guide; delete args.snapshot.timing; args.snapshot.answers[5] = 0; }
      if (args.corrupt) puzzle.solution[0][0] = 0;
      window.__qaResults = [];
      window.__qaController = mountMinigame(document.querySelector('#puzzle-container'), { ...context, puzzle, snapshot: args.snapshot }, (result, saved) => window.__qaResults.push({ result, saved }));
    }, { index, legacy, corrupt, snapshot });
    const cleanup = () => page.evaluate(() => window.__qaController.destroy());
    await mount({ legacy: true });
    assert(await page.locator('#su-guide-body').isVisible() && await page.locator('input[data-digit="5"][value="0"]').isChecked(), 'legacy guide and answer restoration');
    await cleanup(); pass('legacy snapshot opens the basic guide with existing answers');

    await mount(); await solve(); await click('.su-submit');
    const verifiedSnapshot = await page.evaluate(() => window.__qaController.getSnapshot());
    await page.evaluate(() => { window.__qaOldDialog = document.querySelector('dialog'); window.__qaController.destroy(); window.__qaController.destroy(); });
    await page.waitForTimeout(1400);
    await page.evaluate(() => { window.__qaOldDialog.querySelector('[data-action="close"]').click(); window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); });
    assert(await page.locator('dialog').count() === 0 && await page.evaluate(() => window.__qaResults.length === 0), 'destroy removes listeners and success timer, emits nothing');
    pass('external destroy during success clears scheduled return and detached events without result');

    await mount({ snapshot: verifiedSnapshot }); await page.waitForTimeout(1400);
    assert(await page.evaluate(() => window.__qaResults.length === 1 && window.__qaResults[0].result.outcome === 'solved'), 'verified solved snapshot auto-returns once');
    await cleanup(); pass('verified success snapshot resumes auto-return without bypassing validation');

    await mount({ index: 2 });
    for (const [digit, n] of [[8, 0], [5, 3], [1, 1]]) await pick(digit, n);
    await click('.su-submit'); await page.waitForTimeout(1400);
    assert(await page.evaluate(() => window.__qaResults.length === 1 && window.__qaResults[0].result.answerEvidence.counts[8] === 0 && window.__qaResults[0].result.outcome === 'solved'), 'real zero fixture');
    await cleanup(); pass('actual zero-valued solution in fixture003 returns solved through unchanged API');

    await mount({ corrupt: true });
    assert(await page.getByRole('alert').isVisible() && await page.locator('.su-submit').count() === 0, 'invalid data fails closed');
    await page.keyboard.press('Escape');
    assert(await page.evaluate(() => window.__qaResults.length === 1 && window.__qaResults[0].result.outcome === 'failed'), 'error returns failed');
    await cleanup(); pass('invalid puzzle renders recoverable error and never emits solved');

    for (let n = 0; n < 6; n++) {
      await mount(); await click('[data-action="proof"]'); await click('[data-proof-step="2"]');
      await page.keyboard.press('Escape'); await cleanup();
      assert(await page.evaluate(() => window.__qaResults.length === 1 && window.__qaResults[0].result.outcome === 'cancelled'), 'each mount emits once');
      assert(await page.locator('dialog').count() === 0, 'no DOM accumulated');
    }
    pass('six repeated mount, proof, cancel and destroy cycles leave no extra DOM or callback');

    await mount();
    await page.waitForTimeout(100);
    const activeBefore = await page.evaluate(() => window.__qaController.getSnapshot().cumulativeActiveMs);
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(250);
    const hiddenAfter = await page.evaluate(() => window.__qaController.getSnapshot().cumulativeActiveMs);
    await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForTimeout(100);
    const activeAfter = await page.evaluate(() => window.__qaController.getSnapshot().cumulativeActiveMs);
    assert(hiddenAfter - activeBefore < 70 && activeAfter - hiddenAfter >= 80, 'visibility pause excludes simulated hidden interval');
    await cleanup(); pass('simulated visibilitychange pauses and resumes active timing; actual OS tab switch remains manual');

    for (const size of [{ width: 1280, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
      await page.setViewportSize(size); await mount();
      const m = await measure(); metrics[`viewport${size.width}`] = m;
      assert(!m.horizontalOverflow && m.x >= 0 && m.y >= 0, `no horizontal clipping at ${size.width}`);
      await page.screenshot({ path: `${root}/sudoku-${size.width}-top.png` });
      await page.locator('.su-submit').scrollIntoViewIfNeeded();
      await pick(5, 0); await pick(1, 0); await pick(3, 0); await click('.su-submit');
      assert((await page.locator('.su-message').innerText()).includes('아직 맞지'), `all answer actions reachable at ${size.width}`);
      await page.screenshot({ path: `${root}/sudoku-${size.width}-answers.png` });
      await click('[data-action="proof"]'); await click('[data-proof-step="2"]');
      assert(!(await measure()).horizontalOverflow, `proof fits ${size.width}`);
      await click('[data-action="proof"]'); await click('[data-action="close"]'); await cleanup();
    }
    pass('1280 desktop and 390/320 small screens: all input/proof/close actions reachable through vertical scrolling');

    await page.setViewportSize({ width: 960, height: 600 });
    await page.emulateMedia({ reducedMotion: 'reduce' }); await mount(); await solve(); await click('.su-submit');
    assert(await page.locator('.su-revealed').first().evaluate(el => getComputedStyle(el).animationName === 'none'), 'reduced motion honored');
    await cleanup(); await page.emulateMedia({ reducedMotion: 'no-preference' });
    pass('reduced-motion preference removes reveal animation without changing validation');

    assert(errors.length === 0 && failedRequests.length === 0 && externalRequests.length === 0, 'no browser errors, failed resources or external requests');
    pass('no console/page errors, failed resources, or external network dependencies');
    await page.goto('http://127.0.0.1:5173/'); await page.locator('dialog[open]').waitFor();
  } catch (error) { failure = String(error.stack || error); }
  finally {
    page.off('pageerror', onError); page.off('console', onConsole); page.off('requestfailed', onFailed); page.off('request', onRequest);
  }
  const report = { status: failure ? 'failed' : 'passed', checkCount: checks.length, checks, metrics, errors, failedRequests, externalRequests, failure, humanComprehension: 'not run', actualOsTabSwitch: 'not run' };
  return report;
}
