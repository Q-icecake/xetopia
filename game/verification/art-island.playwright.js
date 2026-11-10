async (page,options={}) => {
 const root=(options.outputDir??'docs/evidence/cp07').replace(/[\\/]?$/,'/');
 const errors=[],failed=[],checks=[],onError=e=>errors.push(String(e)),onFailed=r=>failed.push(r.url());page.on('pageerror',onError);page.on('requestfailed',onFailed);
 const state=()=>page.evaluate(()=>window.xetopiaInspect());
 const assert=(v,m)=>{if(!v)throw Error(m);checks.push(m);};
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:15000,polling:'raf'});
 const shot=async n=>page.screenshot({path:root+n+'.png'});
 const move=async x=>{const w=(await state()).world;const right=w.player.x<x,key=right?'d':'a';await page.keyboard.down(key);try{await wait(({x,right})=>{const p=window.xetopiaInspect().world.player;return right?p.x>=x:p.x<=x;},{x,right});}finally{await page.keyboard.up(key);}};
 const jump=async foot=>{await page.keyboard.press('Space');await wait(y=>{const w=window.xetopiaInspect().world;return w.player.grounded&&Math.abs(w.player.y+40-y)<1;},foot);};
 try{
  await page.setViewportSize({width:960,height:600});await page.goto((options.baseURL??'http://127.0.0.1:5173/checkpoints/cp07-r1/').split('?')[0]+'?inspectStage=island');await page.waitForSelector('canvas');await page.waitForTimeout(250);await shot('island-entry');
  assert((await state()).buildScope==='segment-review','segment entry explicitly separate from campaign');
  assert(await page.locator('canvas').evaluate(c=>c.width===1920&&c.height===1200),'2x drawing buffer with 960x600 logical scene');
  await move(330);await wait(()=>{const l=window.xetopiaInspect().world.log;return l.x<=345&&l.dir===1;});await move(365);assert((await state()).world.support==='log','actual log boarding');await wait(()=>window.xetopiaInspect().world.log.x>=500);await shot('log-ride');
  await move(710);assert((await state()).world.keys.key1,'first key physically collected');await move(850);await jump(506);await jump(464);await jump(422);await page.keyboard.press('Space');await move(818);await wait(()=>{const w=window.xetopiaInspect().world;return w.player.grounded&&w.floor===2;});
  // Real attacks while walking past the two optional enemies.
  await page.keyboard.down('a');for(let i=0;i<9;i++){await page.keyboard.press('f');await page.waitForTimeout(330);}await page.keyboard.up('a');await move(336);
  await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();assert((await state()).islandFirst.mounted,'first chest mounts its own question');
  const frozen=JSON.stringify((await state()).world);await page.keyboard.press('d');await page.waitForTimeout(160);assert(JSON.stringify((await state()).world)===frozen,'puzzle freezes log enemies and all world time');
  await page.locator('input[value="3"]').check();await page.locator('.story-quiz button[type=submit]').click();assert(!(await state()).world.quiz.first,'wrong answer stays unsolved');await page.locator('[data-choice-act=hint]').click();await page.keyboard.press('Escape');assert(!(await state()).world.powerRestored,'hint and close cannot restore power');
  await move(336);await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();assert(await page.locator('input[value="3"]').isChecked(),'first chest resumes selected answer');await page.locator('input[value="4"]').check();await page.locator('.story-quiz button[type=submit]').click();await page.locator('.story-quiz').waitFor({state:'detached'});assert((await state()).world.quiz.first&&!(await state()).world.powerRestored,'one correct chest does not open bridge');await shot('first-chest-solved');
  await move(174);assert((await state()).world.keys.key2,'second key physically collected');await move(90);await jump(338);await jump(296);await jump(254);await page.keyboard.press('Space');await move(145);await wait(()=>{const w=window.xetopiaInspect().world;return w.player.grounded&&w.floor===3;});
  await move(351);await page.keyboard.press('e');await page.locator('.grid-dialog[open]').waitFor();assert((await state()).grid.context.slotId==='island.power_console','existing Choi device identity retained in second chest');
  await page.locator('[data-action=submit]').click();assert(!(await state()).world.powerRestored,'empty grid rejected');
  for(const id of ['PA','AC','BD','CD','DE'])await page.locator('.grid-board svg [data-edge="'+id+'"]').click();
  assert(!(await state()).world.powerRestored,'valid preview is not success');await shot('second-chest-grid');
  await page.keyboard.press('Escape');await move(351);await page.keyboard.press('e');await page.locator('.grid-dialog[open]').waitFor();assert((await state()).grid.snapshot.selection.length===5,'second chest restores roads');
  await page.setViewportSize({width:390,height:844});await page.locator('[data-action=submit]').scrollIntoViewIfNeeded();await shot('grid-390');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'small-screen grid accessible without horizontal overflow');await page.setViewportSize({width:960,height:600});
  await page.locator('[data-action=submit]').click();await page.locator('.grid-dialog').waitFor({state:'detached'});await wait(()=>window.xetopiaInspect().world.bridgeReady);assert((await state()).world.solvedCount===2,'two separately verified answers create bridge');await shot('bridge-open');await move(878);await page.keyboard.press('e');assert((await state()).world.completed,'actual bridge crossing and exit interaction complete segment');
  await page.setViewportSize({width:1280,height:800});await shot('island-1280');assert(errors.length===0&&failed.length===0,'no page or resource errors');
  const result={checks,errors,failed,final:(await state()).world,scope:'real keyboard and pointer input; standalone segment, not full campaign'};return result;
 }catch(e){await shot('failure');const result={checks,errors,failed,error:String(e),state:await state()};return result;}finally{page.off('pageerror',onError);page.off('requestfailed',onFailed);}
}
