async(page,options={})=>{
 const url=options.baseURL,root=options.outputDir,checks=[],errors=[];
 const assert=(ok,msg)=>{if(!ok)throw Error(msg);checks.push(msg);};
 page.on('pageerror',e=>errors.push(String(e)));
 for(const stage of ['gyaru','island','ice','horror']){
  const u=new URL(url);if(stage!=='gyaru')u.searchParams.set('inspectStage',stage);
  await page.goto(u.href);await page.waitForFunction(()=>window.xetopiaInspect?.().world.steps>0);
  await page.locator('#canvas-host canvas').focus();
  const initial=await page.evaluate(()=>window.xetopiaInspect().world);
  await page.keyboard.down('KeyD');await page.waitForTimeout(220);await page.keyboard.up('KeyD');
  const walked=await page.evaluate(()=>window.xetopiaInspect().world);assert(walked.player.x>initial.player.x,stage+' real walking');
  await page.keyboard.press('Space');await page.waitForTimeout(120);
  const jumped=await page.evaluate(()=>window.xetopiaInspect().world);assert(jumped.player.y<walked.player.y,stage+' actual jump');
  await page.screenshot({path:root+'/'+stage+'-jump.png'});await page.waitForTimeout(850);
  await page.keyboard.press('KeyF');await page.screenshot({path:root+'/'+stage+'-attack.png'});
  await page.keyboard.press('Escape');const frozen=await page.evaluate(()=>window.xetopiaInspect().world);await page.waitForTimeout(180);
  assert((await page.evaluate(()=>window.xetopiaInspect().world.elapsedMs))===frozen.elapsedMs,stage+' paused simulation clock');
 }
 await page.goto(new URL('/dev/',url).href);
 await page.evaluate(async()=>{
  const style=document.createElement('link');style.rel='stylesheet';style.href='/boss/style.css';document.head.append(style);
  const {mountBoss}=await import('/boss/runtime.mjs');const host=document.createElement('div');host.style.cssText='position:fixed;inset:0;z-index:100';document.body.append(host);
  window.qaBoss=mountBoss(host,{runId:'x-render-check',attemptId:'isolated'},()=>{});
 });
 await page.waitForFunction(()=>window.qaBoss?.inspect().time>.1);
 await page.keyboard.down('KeyD');await page.waitForTimeout(200);await page.keyboard.up('KeyD');await page.keyboard.press('Space');await page.waitForTimeout(140);
 await page.screenshot({path:root+'/boss-jump.png'});
 await page.waitForFunction(()=>window.qaBoss.inspect().p.hp===4,{},{timeout:15000});
 const hurt=await page.evaluate(()=>window.qaBoss.inspect());assert(hurt.p.inv>0,'boss damage still grants invulnerability');
 await page.screenshot({path:root+'/boss-hit.png'});await page.keyboard.press('Escape');const paused=await page.evaluate(()=>window.qaBoss.inspect());await page.waitForTimeout(200);
 assert((await page.evaluate(()=>window.qaBoss.inspect().time))===paused.time,'boss pause freezes render time');
 await page.evaluate(()=>window.qaBoss.destroy());
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url);await page.waitForFunction(()=>window.xetopiaInspect?.().world.steps>0);await page.keyboard.down('KeyD');await page.waitForTimeout(200);await page.keyboard.up('KeyD');await page.screenshot({path:root+'/reduced-motion.png'});
 await page.emulateMedia({reducedMotion:'no-preference'});assert(errors.length===0,'no page errors');
 return {status:'passed',checks,errors,scope:'Real keyboard movement on four maps; isolated boss render/hit check. Complete campaign is tested separately.'};
}
