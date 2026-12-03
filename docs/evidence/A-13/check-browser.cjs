// Use the installed Playwright core and Chromium executable supplied via env.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_CORE);
const sample = path.join(__dirname, 'sample');

async function main() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXE, headless:true});
  try {
    const context = await browser.newContext({viewport:{width:380,height:840}, offline:true});
    const page = await context.newPage();
    const errors = [], external = [], widths = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('request', req => {if (/^https?:/.test(req.url())) external.push(req.url())});
    await page.goto(pathToFileURL(path.join(sample,'listening.html')).href);
    await page.waitForFunction(() => document.querySelector('audio').readyState >= 1);
    assert.equal(await page.locator('#line option').count(),8);
    assert.equal(await page.locator('#take option').count(),3);
    assert.equal(await page.locator('.stars button').count(),15);
    await page.locator('audio').evaluate(a => a.play());
    await page.waitForFunction(() => document.querySelector('audio').currentTime > 0);
    await page.locator('audio').evaluate(a => a.pause());
    const token = await page.locator('#take').inputValue();
    for (const [i,metric] of ['AI티 적음','캐릭터에 맞음','또렷함'].entries()) {
      await page.getByRole('button',{name:metric+' '+(i+3)+'점',exact:true}).click();
    }
    await page.locator('#memo').fill('사인파 저장 검사');
    await page.reload();
    assert.equal(await page.locator('#memo').inputValue(),'사인파 저장 검사');
    assert.equal(await page.locator('button[aria-pressed="true"]').count(),3);
    const downloaded = page.waitForEvent('download');
    await page.locator('#export').click();
    const download = await downloaded;
    const chunks = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    const saved = JSON.parse(Buffer.concat(chunks));
    const key = JSON.parse(fs.readFileSync(path.join(sample,'key.json'),'utf8'));
    assert.equal(saved.session,key.session);
    assert.ok(key.answers[token]);
    assert.deepEqual(saved.scores[token],{'AI티 적음':3,'캐릭터에 맞음':4,'또렷함':5,memo:'사인파 저장 검사'});
    await page.locator('#next').click();
    assert.notEqual(await page.locator('#take').inputValue(),token);
    await page.locator('#line').selectOption('X1');
    assert.match(await page.locator('#quote').innerText(),/말랑말랑/);
    await page.locator('#line').selectOption('N1');
    await page.locator('summary').click();
    assert.equal(await page.locator('#times tr.over').count(),5);
    for (const width of [380,1280]) {
      await page.setViewportSize({width,height:840});
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      assert.equal(scroll,width);
      await page.screenshot({path:path.join(sample,'listening-'+width+'.png'),fullPage:true});
      widths.push({viewport:width,scrollWidth:scroll});
    }
    assert.deepEqual(errors,[]); assert.deepEqual(external,[]);
    const result = {browser:browser.version(),widths,offline:true,httpRequests:external.length,
      playback:true,reloadPersistence:true,exportJoinedToKey:true,redOverflowRows:5,errors};
    fs.writeFileSync(path.join(sample,'browser-check.json'),JSON.stringify(result,null,2),{flag:'wx'});
    console.log(result);
  } finally {await browser.close()}
}
main().catch(e => {console.error(e);process.exitCode=1});
