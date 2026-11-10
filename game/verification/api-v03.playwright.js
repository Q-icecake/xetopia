// Supplemental browser checks. Run through Playwright MCP with local server5173.
async (page) => {
  const checks=[],assert=(ok,message)=>{if(!ok)throw Error(message)};
  await page.setViewportSize({width:960,height:600});
  await page.route('**/data/puzzles.proposed.json',route=>route.fulfill({status:200,contentType:'application/json',body:'{broken JSON'}));
  await page.goto('http://127.0.0.1:5173/');await page.getByRole('button',{name:'다시 불러오기'}).waitFor();
  assert(await page.locator('dialog').count()===0,'invalid JSON cannot mount');
  await page.unroute('**/data/puzzles.proposed.json');await page.getByRole('button',{name:'다시 불러오기'}).click();
  await page.locator('[data-act="select"]').waitFor();
  assert(await page.locator('dialog').getAttribute('data-view')==='learn','retry auto opens education');
  checks.push('invalid JSON fails closed and retry opens the first interactive lesson directly');
  await page.locator('[data-act="close"]').click();
  await page.evaluate(()=>document.querySelector('link[href="./styles.css"]').remove());
  await page.locator('#open-puzzle').click();
  const moduleMetrics=await page.locator('dialog').evaluate(d=>({width:d.getBoundingClientRect().width,height:d.getBoundingClientRect().height,font:getComputedStyle(d).fontSize,overflow:d.scrollWidth>d.clientWidth}));
  assert(moduleMetrics.width===720 && moduleMetrics.height===540 && !moduleMetrics.overflow && moduleMetrics.font==='12px','module stylesheet is independent');
  await page.locator('[data-act="select"]').click();await page.locator('[data-act="digit"][data-value="3"]').click();
  await page.locator('dialog[data-step="1"]').waitFor();
  checks.push('teaching module renders and advances without the standalone host stylesheet');
  await page.reload();await page.locator('[data-act="select"]').waitFor();
  return {status:'passed',checks,moduleMetrics};
}
