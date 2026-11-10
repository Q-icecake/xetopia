async(page,options={})=>{
 const url=options.baseURL??'http://127.0.0.1:5173/checkpoints/cp09-r1/',root=options.outputDir??'docs/evidence/cp09',metrics=[],errors=[],failed=[];
 const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
 for(const dpr of [1,2])for(const size of [{width:960,height:600},{width:1280,height:800}]){
  const context=await page.context().browser().newContext({viewport:size,deviceScaleFactor:dpr}),p=await context.newPage();
  p.on('pageerror',e=>errors.push(String(e)));p.on('requestfailed',r=>failed.push(r.url()));
  try{
   for(const stage of ['gyaru','island','ice','horror']){
    const u=new URL(url);if(stage!=='gyaru')u.searchParams.set('inspectStage',stage);
    await p.goto(u.href);await p.waitForFunction(()=>window.xetopiaInspect?.().world.steps>0);
    const m=await p.locator('canvas').evaluate(c=>{const b=c.getBoundingClientRect();return {width:c.width,height:c.height,displayWidth:b.width,displayHeight:b.height,dpr:devicePixelRatio};});
    assert(m.width===1920&&m.height===1200,'world 2x buffer');assert(Math.abs(m.displayWidth/m.displayHeight-1.6)<.01,'no stretched world');
    const before=await p.evaluate(()=>window.xetopiaInspect());await p.keyboard.press('Escape');await p.waitForTimeout(180);const paused=await p.evaluate(()=>window.xetopiaInspect());assert(paused.world.elapsedMs===before.world.elapsedMs||paused.world.elapsedMs-before.world.elapsedMs<100,'pause stops objects');await p.keyboard.press('Escape');
    await p.screenshot({path:root+'/'+stage+'-'+size.width+'-dpr'+dpr+'.png'});metrics.push({stage,...size,...m});
   }
   await p.goto(new URL('/dev/',url).href);
   await p.evaluate(async()=>{
    const style=document.createElement('link');style.rel='stylesheet';style.href='/boss/style.css';document.head.append(style);
    const {mountBoss}=await import('/boss/runtime.mjs');window.qaHost=document.createElement('div');window.qaHost.style.cssText='position:fixed;inset:0;z-index:100';document.body.append(window.qaHost);
    window.qaBoss=mountBoss(window.qaHost,{runId:'visual-only',attemptId:'visual-only'},()=>{});
   });
   await p.waitForFunction(()=>window.qaBoss.inspect().time>.3);await p.keyboard.press('Escape');
   await p.waitForTimeout(150);
   const m=await p.locator('.boss-runtime canvas').evaluate(c=>{const b=c.getBoundingClientRect();return{width:c.width,height:c.height,displayWidth:b.width,displayHeight:b.height};});
   assert(m.width===2000&&m.height===1120,'boss 2x buffer');assert(Math.abs(m.displayWidth/m.displayHeight-1000/560)<.01,'no stretched boss');
   await p.screenshot({path:root+'/boss-'+size.width+'-dpr'+dpr+'.png'});metrics.push({stage:'boss',...size,dpr,...m});await p.evaluate(()=>window.qaBoss.destroy());
  }finally{await context.close();}
 }
 assert(!errors.length&&!failed.length,'no visual asset errors');
 return {status:'passed',checks:['four maps and boss at960x600/1280x800, DPR1/2','world1920x1200 and boss2000x1120 buffers, preserved aspect ratios','all illustrated scene resources loaded without errors'],metrics,errors,failed,scope:'Visual boss is an isolated fixture; actual battle completion is recorded separately.'};
}
