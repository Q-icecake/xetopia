async(page,options={})=>{
 const origin=new URL(options.baseURL??'http://127.0.0.1:5173/').origin,root=options.outputDir??'docs/evidence/cp11/scene';
 const checks=[],metrics=[],errors=[];const assert=(v,m)=>{if(!v)throw Error(m)};
 const error=e=>errors.push(String(e));page.on('pageerror',error);
 const state=()=>page.evaluate(()=>{const s=window.__scene.handle.getSnapshot();return {answers:s.answers,selection:s.selection,learning:s.learning,hintStage:s.hintStage,guided:s.guided,hintsUsed:s.hintsUsed,cumulativeHintsUsed:s.cumulativeHintsUsed,submitted:s.submitted,view:s.view};});
 const stable=s=>JSON.stringify({...s,view:undefined});
 const mount=(kind,saved)=>page.evaluate(a=>window.__scene.mount(a.kind,a.saved),{kind,saved});
 const screenshot=name=>page.screenshot({path:root+'/'+name+'.png'});
 try{
  await page.setViewportSize({width:960,height:600});await page.goto(origin+'/dev/');
  await page.evaluate(async()=>{
   for(const name of ['grid','akari']){const l=document.createElement('link');l.rel='stylesheet';l.href='/minigames/'+name+'.css';document.head.append(l);}
   const g=await import('/minigames/grid-ui.mjs'),a=await import('/minigames/akari-ui.mjs'),s=await import('/sudoku.mjs');
   const gp=await(await fetch('/minigames/data/power-grid.json')).json(),ap=await(await fetch('/minigames/data/akari-main.json')).json(),sp=(await(await fetch('/data/puzzles.proposed.json')).json()).puzzles[0];
   window.__scene={results:[],mount(kind,snapshot){this.handle?.destroy();this.results=[];this.kind=kind;this.handle=(kind==='grid'?g.mountGrid:kind==='akari'?a.mountAkari:s.mountMinigame)(document.body,{puzzle:kind==='grid'?gp:kind==='akari'?ap:sp,stageId:'scene-fixture',slotId:kind,attemptId:crypto.randomUUID(),snapshot},(r,saved)=>{this.results.push(r);this.saved=saved;});}};
  });
  for(const kind of ['grid','akari']){
   await mount(kind);const selector=kind==='grid'?'svg [data-edge]':'button[data-cell]';
   const before=await state();const candidates=page.locator(selector),count=await candidates.count();
   for(let i=0;i<count;i++){await candidates.nth(i).hover();assert(await page.locator('.scene-is-preview').count()===1,'hover previews '+kind);assert(stable(await state())===stable(before),'hover is read-only '+kind);}
   await candidates.first().focus();assert(stable(await state())===stable(before),'focus is read-only');
   await screenshot(kind+'-preview-960');
   await page.locator('[data-scene="inspect"]').click();await candidates.first().click();assert(stable(await state())===stable(before),'inspection tap is read-only');
   await candidates.first().focus();await page.keyboard.press('Enter');assert(stable(await state())===stable(before),'inspection keyboard is read-only');
   await page.locator('[data-scene="guide"]').click();assert(await page.locator('.scene-collapsed').count()===1,'guide folds');
   await page.locator('[data-action="close"]').click();const saved=await page.evaluate(()=>__scene.saved);assert((await page.evaluate(()=>__scene.results))[0].outcome==='cancelled','preview never solves');
   await mount(kind,saved);assert((await state()).view.guidance.open===false&&(await state()).view.guidance.inspect===true,'preferences resume');
   await page.locator('[data-scene="inspect"]').click();await candidates.first().click();assert((await state()).selection.length===1,'normal input works with guide folded');await candidates.first().click();assert((await state()).selection.length===0,'normal input cancels');
   await page.locator('[data-scene="guide"]').click();
   for(const [width,height]of[[960,600],[1280,800],[390,844],[320,568]]){
    await page.setViewportSize({width,height});await page.locator('[data-action="submit"]').scrollIntoViewIfNeeded();
    const m=await page.locator('dialog[open]').evaluate(d=>{const r=d.getBoundingClientRect(),b=d.querySelector('.grid-board,.akari-board').getBoundingClientRect(),c=d.querySelector('.scene-callout').getBoundingClientRect();return {w:r.width,h:r.height,scroll:d.scrollHeight,client:d.clientHeight,overflow:d.scrollWidth>d.clientWidth+1,inViewport:r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1,overlap:c.left<b.right&&c.right>b.left&&c.top<b.bottom&&c.bottom>b.top};});
    assert(!m.overflow&&m.inViewport&&!m.overlap,'geometry '+kind+' '+width);if(width>=960)assert(m.scroll===m.client,'desktop fits '+kind);metrics.push({kind,width,...m});
    if(width===390)await screenshot(kind+'-mobile-controls');
   }
   await page.setViewportSize({width:960,height:600});await page.emulateMedia({reducedMotion:'reduce'});
   assert(await page.locator('.scene-trail').evaluate(e=>getComputedStyle(e).animationName)==='none','reduced motion');await page.emulateMedia({reducedMotion:'no-preference'});
   assert(await page.locator('.scene-trail').evaluate(e=>getComputedStyle(e).animationDuration)==='3.8s','gentle breathing period');
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')));assert(await page.locator('.scene-trail').evaluate(e=>getComputedStyle(e).animationPlayState)==='paused','blur pauses motion');await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
   await page.evaluate(()=>{__scene.handle.destroy();__scene.handle.destroy();});await page.waitForTimeout(80);assert(await page.locator('.scene-callout,.scene-trail').count()===0,'cleanup removes presentation');
   checks.push(kind+': all hover candidates, keyboard/tap inspection, no mutation/hints/solve, close/resume, fold/input/cancel, four widths, reduced motion, blur and destroy');
  }
  await mount('sudoku');await page.setViewportSize({width:960,height:600});const initial=await state();
  await page.locator('[data-act="digit"][data-value="8"]').hover();assert(await page.locator('.scene-preview-conflict').count()===2,'duplicate preview compares visible column');assert(stable(await state())===stable(initial),'ghost digit never fills blank');await screenshot('sudoku-duplicate-preview-960');
  await page.locator('[data-scene="inspect"]').click();await page.locator('[data-act="select"]').click();await page.keyboard.press('3');assert(stable(await state())===stable(initial),'inspection cannot fill through keyboard');await page.locator('[data-scene="inspect"]').click();
  await page.locator('[data-act="skip"]').click();const main=await state();
  await page.locator('[data-act="look"][data-value="5"]').hover();
  assert(await page.locator('.su-corner.scene-preview-focus').count()===2,'only public fives highlighted');
  assert(await page.locator('.su-ring').evaluateAll(es=>es.every(e=>e.textContent==='?'&&Object.keys(e.dataset).sort().join(',')==='cell,region')),'hidden ring never leaks');
  assert(stable(await state())===stable(main),'look preview does not set focus or answers');await screenshot('sudoku-main-preview-960');
  await page.locator('[data-scene="inspect"]').click();await page.locator('label:has(input[data-digit="5"][value="2"])').click();await page.locator('input[data-digit="5"][value="2"]').focus();await page.keyboard.press('ArrowRight');assert(stable(await state())===stable(main),'inspection radio click/arrows do not answer');
  await page.locator('[data-scene="inspect"]').click();await page.locator('label:has(input[data-digit="5"][value="2"])').click();assert((await state()).answers['5']===2,'actual radio commits');
  await page.locator('[data-act="proof-open"]').click();const proof=await state();await page.locator('[data-act="proof-line"]').first().hover();assert(await page.locator('.scene-preview-add').count()===9,'prospective line shows nine layers');assert(stable(await state())===stable(proof),'proof preview does not select');await screenshot('proof-line-preview-960');
  await page.locator('[data-act="proof-back"]').click();assert((await state()).answers['5']===2,'proof preserves main answers');
  await page.locator('[data-scene="guide"]').click();await page.locator('[data-act="close"]').click();await mount('sudoku',await page.evaluate(()=>__scene.saved));assert((await state()).view.guidance.open===false&&(await state()).answers['5']===2,'Sudoku view and answer resume');
  for(const [d,n]of[[1,1],[3,3]])await page.locator(`label:has(input[data-digit="${d}"][value="${n}"])`).click();await page.locator('.su-submit').click();await page.locator('[data-act="close"]').click();await page.waitForTimeout(1300);assert((await page.evaluate(()=>__scene.results)).length===1&&(await page.evaluate(()=>__scene.results))[0].outcome==='solved','real Sudoku submission closes once');
  checks.push('Sudoku: duplicate ghost, inspection keyboard/radio isolation, public-only corner preview, proof copy, saved preferences/answer and exactly-once solved close');
  assert(errors.length===0,'no page errors');return{status:'passed',checks,metrics,errors,scope:'UI component tests with real validators. Human comprehension is not measured.'};
 }catch(e){await screenshot('failure');return{status:'failed',checks,metrics,errors,failure:String(e.stack??e)};}
 finally{await page.evaluate(()=>window.__scene?.handle.destroy());page.off('pageerror',error);}
}
