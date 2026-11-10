async(page,options={})=>{
 const checks=[],errors=[],assert=(ok,msg)=>{if(!ok)throw Error(msg);checks.push(msg);};page.on('pageerror',e=>errors.push(String(e)));
 const fixtures={grid:{practice:['PA','AC','BD','CD','DE'],challenge:['AD','BE','CD','DE','DF','PA'],selector:id=>`.grid-board svg [data-edge="${id}"]`,wrong:'AB'},akari:{practice:['0,1','0,3','2,4','3,0','4,1'],challenge:['0,2','0,4','1,0','2,3','2,5','3,1','3,4','5,3'],selector:id=>`.akari-board [data-cell="${id}"]`,wrong:'1,2'}};
 for(const[kind,f]of Object.entries(fixtures)){
  await page.goto(new URL('puzzles.html?puzzle='+kind,options.baseURL).href);await page.waitForSelector('dialog[data-course-phase=practice]');assert(await page.locator('[data-action=guide]').count()===1,kind+' keeps practice guidance');
  for(const id of f.practice)await page.locator(f.selector(id)).click();await page.locator('[data-action=submit]').click();await page.waitForSelector('dialog[data-course-phase=challenge]');
  assert(await page.locator('[data-scene],.scene-callout,.scene-trail,[data-action=guide]').count()===0,kind+' real controller has no preview or guided next move');
  const before=await page.locator(kind==='grid'?'.grid-board':'.akari-board').innerHTML();await page.locator(f.selector(f.challenge[0])).hover();await page.keyboard.press('Tab');assert(await page.locator(kind==='grid'?'.grid-board':'.akari-board').innerHTML()===before,kind+' hover/focus cannot preview');
  await page.locator(f.selector(f.wrong)).click();await page.locator('[data-action=submit]').click();assert(await page.locator('dialog[data-course-phase=challenge]').count()===1,kind+' wrong answer remains editable');await page.locator(f.selector(f.wrong)).click();
  for(let i=0;i<3;i++)await page.locator('[data-action=hint]').click();assert(await page.locator('.guided,.grid-edge.emphasis').count()===0,kind+' hints never identify exact next location');
  await page.locator(f.selector(f.challenge[0])).click();await page.locator('[data-action=close]').click();await page.locator(`[data-puzzle=${kind}]`).click();await page.waitForSelector('dialog[data-course-phase=challenge]');assert(await page.locator(f.selector(f.challenge[0])).getAttribute('aria-pressed')==='true',kind+' resumes real selection');
  await page.locator('[data-course-switch=practice]').click();await page.locator('[data-course-switch=challenge]').click();assert(await page.locator(f.selector(f.challenge[0])).getAttribute('aria-pressed')==='true',kind+' preserves real selection across practice revisit');
  assert(await page.locator('[data-action=submit]').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}),kind+' desktop submit fits without scrolling');
  await page.screenshot({path:options.outputDir+'/'+kind+'-real-960.png'});
  for(const size of [{width:1280,height:800},{width:390,height:844},{width:320,height:568}]){
   await page.setViewportSize(size);await page.locator('[data-action=submit]').scrollIntoViewIfNeeded();assert(await page.locator('[data-action=submit]').isVisible(),kind+' submit accessible '+size.width);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),kind+' no overflow '+size.width);await page.screenshot({path:options.outputDir+'/'+kind+'-real-'+size.width+'.png'});
  }
  await page.setViewportSize({width:960,height:600});for(const id of f.challenge.slice(1))await page.locator(f.selector(id)).click();await page.locator('[data-action=submit]').click();await page.locator('[data-action=close]').click();await page.waitForSelector('dialog',{state:'detached'});assert((await page.locator('#preview-status').textContent()).includes('정답 확인 완료'),kind+' validated real success closes exactly once');
  await page.locator(`[data-puzzle=${kind}]`).click();await page.waitForSelector('dialog[data-course-phase=challenge]');assert(await page.locator('[data-action=guide]').count()===0,kind+' replay keeps practice completion');
 }
 assert(!errors.length,'no board course errors');return {status:'passed',checks,errors,scope:'Real pointer actions through independent course host; world gates are covered in campaign.'};
}
