async(page,options={})=>{
 const url=new URL('puzzles.html?puzzle=sudoku',options.baseURL).href,root=options.outputDir,checks=[],errors=[];
 const assert=(ok,msg)=>{if(!ok)throw Error(msg);checks.push(msg);};page.on('pageerror',e=>errors.push(String(e)));
 const click=async act=>{await page.locator(act).click();};
 const step=async(n,view='proof')=>page.waitForSelector(`dialog[data-view="${view}"][data-step="${n}"]`);
 await page.goto(url);await step(0,'learn');assert(await page.locator('[data-act=skip]').count()===0,'first lesson has no skip');
 for(const[i,n]of [3,6,9].entries()){
  await click('[data-act=select]');if(i===0){await click('[data-act=digit][data-value="8"]');assert(await page.locator('.su-conflict').count()>=2,'wrong fill exposes actual duplicate');}
  await click(`[data-act=digit][data-value="${n}"]`);await step(i+1,'learn');
 }
 const marks=await page.locator('[data-act=mark]').evaluateAll(nodes=>nodes.filter(n=>n.textContent==='9').map(n=>n.dataset.value));
 for(const id of marks)await click(`[data-act=mark][data-value="${id}"]`);await step(4,'learn');await click('[data-act=predict][data-value="1"]');await step(0);
 for(const id of ['r2','r6','b3','b5'])await click(`[data-act=proof-a][data-value="${id}"]`);await step(1);
 for(const id of ['c0','c1','c7','c8'])await click(`[data-act=proof-b][data-value="${id}"]`);await step(2);await page.screenshot({path:root+'/sudoku-four-units.png'});
 await click('[data-act=proof-digit]');await step(3);await click('[data-act=proof-first-a]');assert((await page.locator('.su-token-counter strong').allTextContents()).join(',')==='3,4','one-side removal visibly breaks balance');
 await click('[data-act=close]');await click('[data-puzzle=sudoku]');await step(3);assert((await page.locator('.su-token-counter strong').allTextContents()).join(',')==='3,4','proof resumes midway through paired removal');
 await click('[data-act=proof-first-b]');await step(4);await page.screenshot({path:root+'/sudoku-paired-cancellation.png'});
 const proofViewport=page.viewportSize();
 for(const[width,height]of [[960,600],[1280,800],[390,844],[320,568]]){
  await page.setViewportSize({width,height});await page.locator('[data-act=proof-remove][data-value=right]').scrollIntoViewIfNeeded();
  assert(await page.locator('dialog[open]').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'proof has no horizontal overflow '+width);
  assert(await page.locator('[data-act=proof-remove][data-value=right]').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'proof action reachable '+width);
  if(width===320)await page.screenshot({path:root+'/sudoku-proof-320-controls.png'});
 }
 await page.setViewportSize(proofViewport);
 for(const id of ['top','bottom','left','right'])await click(`[data-act=proof-remove][data-value="${id}"]`);await step(5);
 // New teaching board's exposed corners alone determine the prediction.
 const count=await page.locator('.su-corner').evaluateAll(nodes=>nodes.filter(n=>n.textContent==='3').length);await click(`[data-act=proof-transfer][data-value="${count}"]`);await step(6);
 await click('[data-act=proof-sum][data-value=wrong]');assert(await page.locator('dialog').getAttribute('data-step')==='6','incorrect same-sum conclusion does not advance');await click('[data-act=proof-sum][data-value=counts]');await step(7);await click('[data-act=proof-meaning][data-value=counts]');await page.waitForSelector('dialog[data-view=main]');
 assert(await page.locator('dialog').getAttribute('data-course-phase')==='practice','learning never completes the course');
 for(const[d,n]of [[5,2],[1,1],[3,3]])await page.locator(`input[data-digit="${d}"][value="${n}"]`).check();await click('.su-submit');await page.waitForSelector('dialog[data-course-phase=challenge]');
 assert(await page.locator('[data-scene],[data-act=look],[data-action=guide],.scene-guide-card,.scene-projection').count()===0,'challenge has no preview/guidance controller UI');
 await page.locator('input[data-question=total-nine][value="2"]').check();
 const hiddenBefore=await page.locator('.su-ring').evaluateAll(cells=>cells.filter(c=>c.textContent==='?').map(c=>c.outerHTML));
 await page.locator('input[data-question=remaining-two][value="0"]').hover();await page.keyboard.press('Tab');
 assert(JSON.stringify(await page.locator('.su-ring').evaluateAll(cells=>cells.filter(c=>c.textContent==='?').map(c=>c.outerHTML)))===JSON.stringify(hiddenBefore),'hover/focus does not reveal hidden cells');
 await click('[data-course-switch=practice]');await page.waitForSelector('dialog[data-course-phase=practice]');await click('[data-course-switch=challenge]');await page.waitForSelector('dialog[data-course-phase=challenge]');assert(await page.locator('input[data-question=total-nine][value="2"]').isChecked(),'practice revisit preserves challenge input');
 await click('[data-action=close]');await click('[data-puzzle=sudoku]');await page.waitForSelector('dialog[data-course-phase=challenge]');assert(await page.locator('input[data-question=total-nine][value="2"]').isChecked(),'challenge cancel/resume keeps answers');
 for(let i=0;i<3;i++)await click('[data-action=hint]');assert(await page.locator('.su-ring').evaluateAll(c=>c.filter(x=>x.textContent==='?').length)===12,'hints preserve all 12 hidden cells');
 await page.screenshot({path:root+'/sudoku-real-960.png'});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:root+'/sudoku-real-390.png'});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'small-screen no page overflow');
 await page.locator('input[data-question=remaining-two][value="0"]').check();await page.locator('input[data-question=remaining-one-three][value="5"]').check();await click('.su-submit');await click('[data-action=close]');await page.waitForSelector('dialog',{state:'detached'});
 assert((await page.locator('#preview-status').textContent()).includes('정답 확인 완료'),'verified success close returns once');
 await click('[data-puzzle=sudoku]');await page.waitForSelector('dialog[data-course-phase=challenge]');assert(await page.locator('dialog[data-view=learn]').count()===0,'replay does not force completed first lesson');
 await page.setViewportSize({width:960,height:600});assert(!errors.length,'no browser errors');return {status:'passed',checks,errors};
}
