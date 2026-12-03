import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const folder=resolve('docs/evidence/cp21-r1/compare');
const browser=await chromium.launch({channel:'msedge'});
const context=await browser.newContext({offline:true,viewport:{width:1180,height:820}});
const page=await context.newPage(),network=[],errors=[];
page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
page.on('pageerror',e=>errors.push(String(e)));
try{
  await page.goto(pathToFileURL(join(folder,'index.html')).href);
  const cards=page.locator('.card');assert.equal(await cards.count(),7);
  const checks=[];
  for(const card of await cards.all()){
    await card.scrollIntoViewIfNeeded();
    for(const i of [0,1,2]){
      await card.locator('.strip').first().locator('button').nth(i).click();
      const samples=await card.locator('figure').evaluateAll(async figs=>Promise.all(figs.map(async fig=>{
        const img=fig.querySelector('.main img'),btn=fig.querySelector('[aria-pressed=true]');await img.decode();
        return {index:Number(btn.dataset.index),width:img.naturalWidth,height:img.naturalHeight,source:img.getAttribute('src')};
      })));
      assert(samples.every(s=>s.index===i&&s.width===960&&s.height===600));
      checks.push({section:await card.getAttribute('id'),frame:i,images:samples.map(s=>s.source)});
    }
  }
  const size=await page.locator('.sheet').evaluate(async a=>{const i=new Image();i.src=a.href;await i.decode();return [i.naturalWidth,i.naturalHeight];});
  assert.deepEqual(size,[4038,1969]);
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:join(folder,'desktop.png')});
  await page.setViewportSize({width:390,height:844});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:join(folder,'mobile.png')});
  assert.deepEqual(network,[]);assert.deepEqual(errors,[]);
  const result={passed:true,protocol:'file:',offline:true,pairedFrames:checks.length,imagesChecked:checks.length*2,
    sheet:size,mobileWidth:390,errors,network,checks};
  await writeFile(join(folder,'offline-check.json'),JSON.stringify(result,null,2)+'\n');
  console.log('Offline comparison:',checks.length,'frame pairs, sheet',size.join('x'),', HTTP requests',network.length);
}finally{await browser.close();}
