// Independent component fixtures. This suite does not change campaign state.
async(page,options={})=>{
 const origin=new URL(options.baseURL??'http://127.0.0.1:5173/').origin,root=options.outputDir??'docs/evidence/cp10',checks=[],metrics=[],errors=[];
 const assert=(v,m)=>{if(!v)throw Error(m)},onError=e=>errors.push(String(e));page.on('pageerror',onError);
 await page.goto(origin+'/dev/');
 await page.evaluate(async()=>{
  for(const name of ['choice','grid','akari']){const l=document.createElement('link');l.rel='stylesheet';l.href='/minigames/'+name+'.css';document.head.append(l);}
  const choice=await import('/minigames/choice.mjs'),terrace=await import('/minigames/terrace-questions.mjs'),horror=await import('/minigames/horror-questions.mjs'),grid=await import('/minigames/grid-ui.mjs'),akari=await import('/minigames/akari-ui.mjs');
  const host=document.createElement('div');document.body.append(host);const puzzles=[choice.GYARU_RIDDLE,...Object.values(terrace.TERRACE_QUESTIONS),...Object.values(horror.HORROR_QUESTIONS)];
  const gp=await(await fetch('/minigames/data/power-grid.json')).json(),ap=await(await fetch('/minigames/data/akari-main.json')).json();
  window.__ui={host,puzzles,results:[],handle:null,mount(kind,index=0,snapshot){this.handle?.destroy();const mount=kind==='choice'?choice.mountChoice:kind==='grid'?grid.mountGrid:akari.mountAkari;this.results=[];this.handle=mount(host,{puzzle:kind==='choice'?puzzles[index]:kind==='grid'?gp:ap,stageId:'isolated-fixture',slotId:kind,attemptId:crypto.randomUUID(),snapshot},(r,s)=>{this.results.push(r);this.saved=s;});},destroy(){this.handle?.destroy();host.remove();}};
 });
 const mount=(kind,index=0,snapshot)=>page.evaluate(a=>window.__ui.mount(a.kind,a.index,a.snapshot),{kind,index,snapshot});
 const snap=()=>page.evaluate(()=>window.__ui.handle.getSnapshot());
 const geometry=()=>page.locator('dialog[open]').evaluate(d=>{const r=d.getBoundingClientRect();return {width:r.width,height:r.height,client:d.clientHeight,scroll:d.scrollHeight,overflow:d.scrollWidth>d.clientWidth+1,inViewport:r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1};});
 try{
  for(let i=0;i<5;i++){
   await page.setViewportSize({width:960,height:600});await mount('choice',i);const kind=await page.locator('dialog').getAttribute('data-toy-kind');
   if(kind==='king')await page.locator('[data-toy="tumble"]').click();
   if(kind==='balance'){await page.locator('[data-toy="diamond"][data-toy-value="1"]').click({clickCount:2});assert((await snap()).toy.diamond===3,'balance reaches actual equal values');}
   if(kind==='temperature'||kind==='clock')for(let n=0;n<(kind==='clock'?10:4);n++)await page.locator('[data-toy="step"]').click();
   if(kind==='marbles'){for(const n of [2,3,4])await page.locator('[data-toy="mark"][data-toy-value="'+n+'"]').click();await page.locator('[data-toy="mark"][data-toy-value="2"]').click();assert((await snap()).toy.marks.length===2,'count toggles without duplication');await page.locator('[data-toy="mark"][data-toy-value="2"]').click();}
   const before=await snap();assert(before.choice===null&&!before.submitted,'toy does not submit '+kind);await page.locator('[data-choice-act="close"]').click();await mount('choice',i,await page.evaluate(()=>window.__ui.saved));assert(JSON.stringify((await snap()).toy)===JSON.stringify(before.toy),'toy state resumes '+kind);
   await page.screenshot({path:root+'/toy-'+kind+'-960.png'});const m=await geometry();assert(m.width>=900&&m.inViewport&&!m.overflow,'large choice '+kind);metrics.push({kind,viewport:960,...m});
   for(const width of [390,320]){await page.setViewportSize({width,height:width===320?568:844});await page.locator('button[type="submit"]').scrollIntoViewIfNeeded();const m=await geometry();assert(m.inViewport&&!m.overflow,'small choice '+kind+' '+width);metrics.push({kind,viewport:width,...m});}
   checks.push(kind+': physical toy explains its rule, no automatic answer, close/resume and 960/390/320 access');
  }
  for(const kind of ['grid','akari']){
   await page.setViewportSize({width:960,height:600});await mount(kind);
   if(kind==='grid'){
    await page.locator('svg [data-edge="PA"]').click();assert(await page.locator('.grid-edge.powered').count()===1,'actual powered path animates');await page.locator('[data-node="E"] circle').click();assert(await page.locator('.grid-explain').textContent().then(t=>t.includes('아직')),'unconnected facility explains missing path');
   }else{
    await page.locator('[data-cell="0,0"]').click();assert(await page.locator('.ray-focus').count()>1,'lamp shows actual ray');await page.locator('[data-wall="4,0"]').click();assert(await page.locator('.rule-focus').count()===2,'wall 2 highlights exactly two orthogonal spaces');
   }
   await page.screenshot({path:root+'/'+kind+'-dynamic-960.png'});
   const before=await snap();await page.locator('[data-action="close"]').click();await mount(kind,0,await page.evaluate(()=>window.__ui.saved));assert(JSON.stringify((await snap()).view)===JSON.stringify(before.view),'view resumes '+kind);
   await page.locator('[data-action="reset"]').click();for(let i=0;i<3;i++)await page.locator('[data-action="hint"]').click();assert((await snap()).hintStage===3,'hints available immediately '+kind);assert(!(await snap()).submitted&&(await snap()).selection.length===0,'hints never solve '+kind);
   for(const width of [960,1280,390,320]){await page.setViewportSize({width,height:width===960?600:width===1280?800:width===390?844:568});await page.locator('[data-action="submit"]').scrollIntoViewIfNeeded();const m=await geometry();assert(m.inViewport&&!m.overflow,kind+' layout '+width);if(width>=960)assert(m.scroll===m.client,kind+' controls fit without desktop scrolling');metrics.push({kind,viewport:width,...m});}
   checks.push(kind+': actual animated rule feedback, saved focus, immediate hints without auto-solving, four viewport sizes');
  }
  assert(errors.length===0,'no runtime errors');return {status:'passed',checks,metrics,errors,scope:'Component fixtures; human understanding and enjoyment are not measured.'};
 }catch(e){await page.screenshot({path:root+'/ui-failure.png'});return{status:'failed',checks,metrics,failure:String(e.stack??e),errors};}
 finally{await page.evaluate(()=>window.__ui.destroy());page.off('pageerror',onError);}
}
