async(page,options={})=>{
 const base=new URL(options.baseURL??'http://127.0.0.1:5173/world/dist/'),root=options.outputDir??'docs/evidence/cp11/built';
 const errors=[],checks=[],metrics=[],requests=[];const assert=(v,m)=>{if(!v)throw Error(m)};
 const error=e=>errors.push(String(e)),request=r=>requests.push(r.url());page.on('pageerror',error);page.on('request',request);
 try{
  for(const kind of ['sudoku','grid','akari']){
   await page.setViewportSize({width:960,height:600});await page.goto(new URL('puzzles.html?puzzle='+kind,base).href);await page.locator('dialog[open] .scene-callout').waitFor();
   const control=kind==='sudoku'?'[data-act="digit"][data-value="3"]':kind==='grid'?'svg [data-edge="PA"]':'[data-cell="0,0"]';
   await page.locator(control).hover();await page.screenshot({path:root+'/'+kind+'-release-960.png'});
   for(const[width,height]of[[960,600],[1280,800],[390,844],[320,568]]){
    await page.setViewportSize({width,height});await page.locator(kind==='sudoku'?'[data-act="digit"][data-value="9"]':'[data-action="submit"]').scrollIntoViewIfNeeded();
    const m=await page.locator('dialog[open]').evaluate(d=>({w:d.offsetWidth,h:d.offsetHeight,scroll:d.scrollHeight,client:d.clientHeight,overflow:d.scrollWidth>d.clientWidth+1}));
    assert(!m.overflow,'release no horizontal overflow '+kind+' '+width);if(width>=960)assert(m.scroll===m.client,'release controls fit '+kind+' '+width);metrics.push({kind,width,...m});
   }
   await page.locator('[data-scene="inspect"]').click();await page.locator(control).click();assert(await page.locator('.scene-is-preview').count()===1,'release inspection works');
   await page.locator(kind==='sudoku'?'[data-act="close"]':'[data-action="close"]').click();assert((await page.locator('#preview-status').textContent()).includes('보관'),'close saves instead of completing');
   await page.locator('[data-puzzle="'+kind+'"]').click();assert(await page.locator('[data-scene="inspect"]').getAttribute('aria-pressed')==='true','release resume');
   checks.push(kind+': immutable bundle loads, preview, four viewports, close/resume and independent result');
  }
  const context=await page.context().browser().newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
  try{const touch=await context.newPage();await touch.goto(new URL('puzzles.html?puzzle=akari',base).href);await touch.locator('[data-scene="inspect"]').tap();await touch.locator('[data-cell="0,0"]').tap();assert(await touch.locator('[data-cell="0,0"]').getAttribute('aria-pressed')==='false','touch preview never commits');await touch.locator('[data-scene="inspect"]').tap();await touch.locator('[data-cell="0,0"]').tap();assert(await touch.locator('[data-cell="0,0"]').getAttribute('aria-pressed')==='true','touch normal input commits');await touch.locator('[data-cell="0,0"]').tap();for(const id of ['0,1','0,3','2,4','3,0','4,1'])await touch.locator('[data-cell="'+id+'"]').tap();await touch.locator('[data-action=submit]').tap();await touch.waitForSelector('dialog[data-course-phase=challenge]');await touch.locator('[data-cell="0,2"]').tap();assert(await touch.locator('[data-cell="0,2"]').getAttribute('aria-pressed')==='true'&&await touch.locator('[data-scene]').count()===0,'real touch directly commits without preview');await touch.screenshot({path:root+'/akari-touch-dpr2.png'});checks.push('DPR2 touch: practice inspection is read-only, validated practice transitions to real board, real tap commits without preview');}finally{await context.close();}
  assert(errors.length===0,'no page errors');assert(requests.filter(u=>u.startsWith('http')).every(u=>u.startsWith(base.href)),'all compiled resources stay inside checkpoint');
  return{status:'passed',checks,metrics,errors,resources:requests,scope:'Compiled independent entry; full story is tested separately.'};
 }catch(e){await page.screenshot({path:root+'/built-failure.png'});return{status:'failed',checks,metrics,errors,failure:String(e.stack??e)};}
 finally{page.off('pageerror',error);page.off('request',request);}
}
