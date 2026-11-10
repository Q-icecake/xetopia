// Historical v0.2 workflow. Current supplemental checks: api-v03.playwright.js.
async (page) => {
  const checks = [], assert = (value, message) => { if (!value) throw Error(message); };
  await page.setViewportSize({ width: 960, height: 600 });
  await page.route('**/data/puzzles.proposed.json', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{broken JSON' }));
  await page.goto('http://127.0.0.1:5173/');
  await page.getByRole('button', { name: '다시 불러오기' }).waitFor();
  assert(await page.locator('dialog').count() === 0, 'broken data must not mount');
  assert(await page.evaluate(async () => !(await import('./host.mjs')).getDemoState().solved), 'not solved');
  await page.unroute('**/data/puzzles.proposed.json');
  await page.getByRole('button', { name: '다시 불러오기' }).click(); await page.locator('dialog[open]').waitFor();
  checks.push('invalid JSON fails closed; retry directly opens board without start gate');
  await page.getByRole('button', { name: '닫기', exact: true }).click();
  await page.evaluate(() => document.querySelector('link[href="./styles.css"]').remove());
  await page.getByRole('button', { name: '이어서 풀기' }).click();
  const moduleMetrics = await page.locator('dialog').evaluate(d => ({ width: d.getBoundingClientRect().width, overflow: d.scrollWidth > d.clientWidth, font: getComputedStyle(d).fontSize }));
  assert(moduleMetrics.width === 720 && !moduleMetrics.overflow && moduleMetrics.font === '12px', 'module has independent CSS');
  checks.push('module renders without standalone host stylesheet');
  await page.reload(); await page.locator('dialog[open]').waitFor();
  return { status: 'passed', checks, moduleMetrics };
}
