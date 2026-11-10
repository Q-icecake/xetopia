// Run this function with Playwright MCP browser_run_code_unsafe(filename=...).
// Historical v0.1 workflow. For the current UI run browser-v02.playwright.js.
async (page) => {
  const checks = [], errors = [], failedRequests = [], externalRequests = [];
  const root = 'C:/Users/q_ice/OneDrive/Main/Codex/수과탐게임/docs/evidence/';
  const assert = (value, message) => { if (!value) throw new Error(message); };
  const check = async (name, run) => { await run(); checks.push({ name, status: 'passed' }); };
  const state = () => page.evaluate(async () => (await import('./host.mjs')).getDemoState());
  const choose = async (digit, n) => page.getByRole('group', { name: `숫자 ${digit}의 개수`, exact: true }).locator('label').filter({ has: page.locator(`input[value="${n}"]`) }).click();
  const open = () => page.locator('#open-puzzle').click();
  const submit = () => page.getByRole('button', { name: '정답 확인', exact: true }).click();
  const answer = async () => { await choose(5, 2); await choose(1, 1); await choose(3, 3); };
  const consoleListener = m => { if (m.type() === 'error') errors.push(m.text()); };
  const errorListener = e => errors.push(e.message);
  const failedListener = r => failedRequests.push(r.url());
  const responseListener = r => { if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`); };
  const requestListener = r => { if (!r.url().startsWith('http://127.0.0.1:5173/')) externalRequests.push(r.url()); };
  page.on('console', consoleListener); page.on('pageerror', errorListener);
  page.on('requestfailed', failedListener); page.on('response', responseListener); page.on('request', requestListener);
  let actualTabSwitch = null;
  try {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('http://127.0.0.1:5173/');
    await page.bringToFront();
    await page.getByRole('button', { name: '문제 열기 →', exact: true }).waitFor();
    await page.screenshot({ path: root + 'sudoku-home.png' });
    await open();
    await check('81 cells; correct corner/ring coordinates; hidden values absent from player DOM', async () => {
      const cells = await page.locator('.su-cell').evaluateAll(cells => cells.map(c => ({ region: c.dataset.region, text: c.textContent, aria: c.getAttribute('aria-label'), title: c.getAttribute('title') })));
      assert(cells.length === 81, '81 cells');
      for (let i = 0; i < 81; i++) {
        const r = Math.floor(i / 9), c = i % 9;
        const region = [0, 1, 7, 8].includes(r) && [0, 1, 7, 8].includes(c) ? 'corner' : r >= 2 && r <= 6 && c >= 2 && c <= 6 && ([2, 6].includes(r) || [2, 6].includes(c)) ? 'ring' : 'masked';
        assert(cells[i].region === region, `coordinate ${r},${c}`);
        if (region !== 'corner') assert(cells[i].text === (region === 'ring' ? '?' : '·') && cells[i].aria.endsWith('가림') && cells[i].title === null, 'hidden DOM value');
      }
      assert((await page.locator('input:checked').count()) === 0, 'no default zero');
    });
    await page.screenshot({ path: root + 'sudoku-initial-desktop.png' });
    await check('empty and partial answers stay open without result', async () => {
      await submit(); assert((await page.locator('.su-message').textContent()).includes('모두 선택'), 'empty feedback');
      await choose(1, 1); await submit(); assert((await state()).results.length === 0, 'partial cannot end');
    });
    await check('explicit zero accepted as input; wrong answer stays editable', async () => {
      await choose(5, 0); await choose(3, 3); await submit();
      assert((await state()).snapshot.answers[5] === 0, 'zero retained');
      assert((await page.locator('.su-message').textContent()).includes('아직 맞지'), 'wrong feedback');
      assert((await state()).results.length === 0, 'wrong does not end');
    });
    await check('three hints do not fill answers or complete; H3 highlights first target corners', async () => {
      for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /^힌트/ }).click();
      const s = await state(); assert(s.snapshot.hintStage === 3 && s.results.length === 0, 'hints only');
      assert(s.snapshot.answers[5] === 0, 'no autofill');
      assert(await page.locator('.su-corner.su-emphasis').count() === 2, 'two fives');
      assert(await page.locator('.su-ring.su-emphasis').count() === 0, 'ring still masked');
    });
    await check('reset clears answers and preserves help/time', async () => {
      const before = await state(); await page.getByRole('button', { name: '입력 초기화', exact: true }).click();
      const after = await state(); assert(Object.values(after.snapshot.answers).every(v => v === null), 'cleared');
      assert(after.snapshot.hintStage === 3 && after.snapshot.cumulativeActiveMs >= before.snapshot.cumulativeActiveMs, 'history preserved');
    });
    await check('960x600 board, input, close and hints visible together without overflow', async () => {
      await page.setViewportSize({ width: 960, height: 600 });
      const rect = await page.locator('dialog').evaluate(d => ({ ch: d.clientHeight, sh: d.scrollHeight, cw: d.clientWidth, sw: d.scrollWidth, board: d.querySelector('table').getBoundingClientRect().toJSON(), submit: d.querySelector('.su-submit').getBoundingClientRect().toJSON(), close: d.querySelector('.su-close').getBoundingClientRect().toJSON() }));
      assert(rect.sh <= rect.ch + 1 && rect.sw <= rect.cw, 'no dialog overflow');
      assert(rect.board.top > 0 && rect.board.bottom < 600 && rect.submit.bottom < 600 && rect.close.top > 0, 'visible controls');
      await page.screenshot({ path: root + 'sudoku-hint-960.png' });
    });
    await check('Escape returns cancelled once and restores focus; reopening gets a new attempt', async () => {
      await choose(5, 2); await choose(1, 0);
      const before = await state(); await page.keyboard.press('Escape');
      const closed = await state(); assert(closed.results.length === 1 && closed.results[0].outcome === 'cancelled' && closed.applyCount === 0, 'cancel only');
      assert(await page.locator('#open-puzzle').evaluate(e => e === document.activeElement), 'focus restore');
      await open(); const next = await state();
      assert(next.context.attemptId !== before.context.attemptId, 'new attempt');
      assert(next.snapshot.answers[5] === 2 && next.snapshot.answers[1] === 0 && next.snapshot.answers[3] === null && next.snapshot.hintStage === 3, 'resume snapshot');
    });
    await check('keyboard radio navigation, modal focus containment and host key isolation', async () => {
      await page.getByRole('group', { name: '숫자 1의 개수', exact: true }).locator('input[value="0"]').focus();
      await page.keyboard.press('ArrowRight'); assert((await state()).snapshot.answers[1] === 1, 'radio arrow input');
      for (let i = 0; i < 24; i++) { await page.keyboard.press('Tab'); assert(await page.locator('dialog').evaluate(d => d.contains(document.activeElement)), 'tab stays in dialog'); }
      await page.locator('#sudoku-title').focus();
      for (const key of ['a', 'd', 'ArrowLeft', 'ArrowRight', 'Space', 'f']) await page.keyboard.press(key);
      const s = await state(); assert(s.movementKeys === 0 && s.pressed.length === 0, 'no host movement');
    });
    const other = await page.context().newPage();
    await other.goto('about:blank'); await other.bringToFront();
    await page.waitForTimeout(100);
    const hidden = await page.evaluate(() => document.hidden);
    const hiddenStart = (await state()).snapshot.cumulativeActiveMs;
    await page.waitForTimeout(220);
    const hiddenEnd = (await state()).snapshot.cumulativeActiveMs;
    actualTabSwitch = { browserReportsHidden: hidden, measuredDeltaMs: hiddenEnd - hiddenStart, status: hidden ? 'tested' : 'not verified: automation browser keeps all tabs visible/focused' };
    await other.close(); await page.bringToFront();
    if (hidden) assert(hiddenEnd === hiddenStart, 'real tab time paused');
    await check('emulated visibilitychange pauses active time and resumes without background catch-up', async () => {
      await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
      const start = (await state()).snapshot.cumulativeActiveMs;
      await page.waitForTimeout(250); assert((await state()).snapshot.cumulativeActiveMs === start, 'hidden time unchanged');
      await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
      await page.waitForTimeout(120); assert((await state()).snapshot.cumulativeActiveMs > start, 'visible resumes');
    });
    await check('correct answers reveal only ring; comparison highlights both regions; no result before Next', async () => {
      await choose(3, 3); await submit();
      const s = await state(); assert(s.snapshot.state === 'solved-feedback' && s.results.length === 1 && s.applyCount === 0, 'wait for next');
      assert((await page.locator('[data-region=ring]').allTextContents()).every(n => /^[1-9]$/.test(n)), 'ring revealed');
      assert((await page.locator('[data-region=masked]').allTextContents()).every(n => n === '·'), 'outside still masked');
      await page.getByRole('button', { name: /숫자 3.*모서리/ }).click();
      assert(await page.locator('.su-corner.su-emphasis').count() === 3 && await page.locator('.su-ring.su-emphasis').count() === 3, 'three threes in both');
      await page.waitForTimeout(550);
      await page.screenshot({ path: root + 'sudoku-success-960.png' });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.screenshot({ path: root + 'sudoku-success-desktop.png' });
    });
    await check('repeat Enter and double-click Next emit/apply solved once', async () => {
      await page.locator('#sudoku-title').focus();
      await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
      const box = await page.getByRole('button', { name: /다음 · 결과/ }).boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, { clickCount: 2 });
      const s = await state(); assert(s.results.length === 2 && s.results.filter(r => r.outcome === 'solved').length === 1 && s.applyCount === 1, 'one completion');
      assert(s.results[1].hintsUsed === 0 && s.results[1].assistanceUsed === 'guided', 'reopened hint delta');
    });
    await check('explicit new demo clears old completion; correct unsubmitted counts still cancel', async () => {
      await open(); assert((await state()).applyCount === 0 && (await state()).snapshot.hintStage === 0, 'explicit new demo');
      await answer(); await page.getByRole('button', { name: '닫기', exact: true }).click();
      assert((await state()).results[0].outcome === 'cancelled', 'no submit no success');
    });
    await check('ten repeated open/close cycles have one dialog and one result each', async () => {
      const before = (await state()).results.length;
      for (let i = 0; i < 10; i++) { await open(); assert(await page.locator('dialog').count() === 1, 'one mount'); await page.keyboard.press('Escape'); assert(await page.locator('dialog').count() === 0, 'cleanup'); }
      assert((await state()).results.length === before + 10 && (await state()).applyCount === 0, 'one cancel per mount');
    });
    await check('Escape during success returns solved once, no cancelled followup', async () => {
      await open(); await submit(); const before = (await state()).results.length;
      await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
      const s = await state(); assert(s.results.length === before + 1 && s.results.at(-1).outcome === 'solved' && s.applyCount === 1, 'success close');
    });
    await open();
    for (const viewport of [{ width: 960, height: 600 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
      await check(`responsive ${viewport.width}x${viewport.height}: no horizontal clipping; controls reachable`, async () => {
        await page.setViewportSize(viewport);
        const sizes = await page.locator('dialog').evaluate(d => ({ cw: d.clientWidth, sw: d.scrollWidth, ch: d.clientHeight, sh: d.scrollHeight }));
        assert(sizes.sw <= sizes.cw, 'horizontal overflow');
        if (viewport.width !== 320) assert(sizes.sh <= sizes.ch + 1, 'normal viewport vertical fit');
        await page.screenshot({ path: root + `sudoku-initial-${viewport.width}.png` });
        await page.getByRole('button', { name: '정답 확인', exact: true }).scrollIntoViewIfNeeded();
        assert(await page.getByRole('button', { name: '정답 확인', exact: true }).isVisible(), 'submit reachable');
        await page.getByRole('button', { name: '닫기', exact: true }).scrollIntoViewIfNeeded();
      });
    }
    await page.setViewportSize({ width: 390, height: 844 }); await answer(); await submit();
    await page.waitForTimeout(550);
    await page.screenshot({ path: root + 'sudoku-success-390.png' });
    await page.keyboard.press('Escape');
    await check('reduced motion removes reveal animation', async () => {
      await page.emulateMedia({ reducedMotion: 'reduce' }); await open(); await answer(); await submit();
      assert(await page.locator('.su-revealed').first().evaluate(e => getComputedStyle(e).animationName) === 'none', 'reduced motion');
      await page.keyboard.press('Escape'); await page.emulateMedia({ reducedMotion: 'no-preference' });
    });
    await check('no page/console errors, failed resources or external requests', async () => {
      assert(errors.length === 0 && failedRequests.length === 0 && externalRequests.length === 0, JSON.stringify({ errors, failedRequests, externalRequests }));
    });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.reload();
    return { status: 'passed', checks, errors, failedRequests, externalRequests, actualTabSwitch, humanPlaytimeTested: false };
  } finally {
    page.off('console', consoleListener); page.off('pageerror', errorListener);
    page.off('requestfailed', failedListener); page.off('response', responseListener); page.off('request', requestListener);
  }
}

