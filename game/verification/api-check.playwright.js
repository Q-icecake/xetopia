// Historical v0.1 tests; current coverage lives in browser-v02/api-v02.playwright.js.
async (page) => {
  const checks = [];
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  await page.goto('http://127.0.0.1:5173/');
  await page.setViewportSize({ width: 960, height: 600 });
  const mount = async ({ zero = false, corrupt = false } = {}) => page.evaluate(async ({ zero, corrupt }) => {
    const { mountMinigame } = await import('./sudoku.mjs');
    const data = await (await fetch('./data/puzzles.proposed.json')).json();
    const puzzle = data.puzzles[zero ? 2 : 0];
    if (corrupt) puzzle.solution[0][0] = 0;
    window.__qaResults = [];
    window.__qaController = mountMinigame(document.querySelector('#puzzle-container'), { stageId: 'qa', slotId: 'qa.sudoku', attemptId: crypto.randomUUID(), puzzle }, r => window.__qaResults.push(r));
  }, { zero, corrupt });
  const destroy = () => page.evaluate(() => { window.__qaController.destroy(); });
  await mount({ zero: true });
  for (const [digit, value] of [[8, 0], [5, 3], [1, 1]]) {
    await page.getByRole('group', { name: `숫자 ${digit}의 개수`, exact: true }).locator('label').filter({ has: page.locator(`input[value="${value}"]`) }).click();
  }
  await page.getByRole('button', { name: '정답 확인', exact: true }).click();
  assert(await page.locator('.su-success').isVisible(), 'zero counts solve fixture003 in browser');
  await page.getByRole('button', { name: /다음 · 결과/ }).click();
  assert(await page.evaluate(() => window.__qaResults.length === 1 && window.__qaResults[0].answerEvidence.counts[8] === 0), 'actual zero result');
  checks.push('fixture003 accepts an actual zero answer and emits solved');
  await destroy();
  await mount();
  await page.getByRole('button', { name: /^힌트/ }).click();
  await destroy(); await destroy(); await page.keyboard.press('Escape');
  assert(await page.evaluate(() => window.__qaResults.length === 0), 'external destroy emits nothing');
  assert(await page.locator('dialog').count() === 0, 'DOM cleaned');
  checks.push('external destroy is idempotent, removes DOM, does not emit result');
  await mount({ corrupt: true });
  assert(await page.getByRole('alert').isVisible(), 'data error visible');
  assert(await page.getByRole('button', { name: '정답 확인', exact: true }).count() === 0, 'submit absent on error');
  await page.keyboard.press('Escape');
  assert(await page.evaluate(() => window.__qaResults.length === 1 && window.__qaResults[0].outcome === 'failed'), 'data error fails closed');
  await destroy(); checks.push('corrupt data displays error; close returns failed, never solved');
  const badPage = await page.context().newPage();
  await badPage.route('**/data/puzzles.proposed.json', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{broken JSON' }));
  await badPage.goto('http://127.0.0.1:5173/');
  await badPage.getByRole('button', { name: '다시 불러오기', exact: true }).waitFor();
  assert(await badPage.locator('dialog').count() === 0 && (await badPage.locator('#host-status').textContent()).includes('불러오지 못'), 'load error feedback');
  await badPage.unroute('**/data/puzzles.proposed.json');
  await badPage.getByRole('button', { name: '다시 불러오기', exact: true }).click();
  await badPage.getByRole('button', { name: '문제 열기 →', exact: true }).waitFor();
  await badPage.close(); checks.push('invalid JSON fails safely; retry recovers after valid data returns');
  await page.evaluate(() => { delete window.__qaController; delete window.__qaResults; });
  await page.reload();
  return { status: 'passed', checks };
}
