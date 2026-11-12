import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {guideFrame,solveGuide,roots,keys} from './guide-driver.mjs';
const baseURL=process.env.XETOPIA_URL??'http://127.0.0.1:5192/';
const outputDir=process.env.XETOPIA_EVIDENCE??'docs/evidence/cp16/campaign';await mkdir(outputDir,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true}),context=await browser.newContext({viewport:{width:960,height:600}}),page=await context.newPage();page.setDefaultTimeout(20000);
const reports=[],guideChecks=[],external=[],views=[];
await context.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(baseURL).origin){external.push(u.href);return r.abort();}return r.continue();});
const read=()=>page.evaluate(()=>window.xetopiaInspect());
const solve=async kind=>{
 console.log('Actual device: '+kind);
 const checkLocked=async()=>{const s=await read();assert.equal(kind==='sudoku'?s.world.quiz.math:s.world.quiz.second,false);assert.equal(s.world.mode,'puzzle');};
 await solveGuide(page,kind,{fullIntro:true,checkLocked,capture:async(k,label)=>{
  const before=(await read()).world;const f=await guideFrame(page);
  await f.locator('body').click({position:{x:2,y:2}});
  for(const key of ['a','d','Space','e','f','q'])await page.keyboard.press(key);
  const after=(await read()).world;assert.equal(after.elapsedMs,before.elapsedMs);assert.deepEqual(after.player,before.player);assert.equal(after.attackSerial,before.attackSerial);assert.deepEqual((await read()).held,[]);
  // Parent toolbar input is isolated too; do not activate close with Space here.
  await page.locator('[data-guide-close]').focus();for(const key of ['a','d','e','f','q'])await page.keyboard.press(key);assert.deepEqual((await read()).world.player,before.player);
  for(const [width,height] of [[1280,800],[960,600],[390,844],[320,568]]){
   await page.setViewportSize({width,height});await f.evaluate(()=>scrollTo(0,0));
   const m=await f.evaluate(id=>{const root=document.getElementById(id),r=root.getBoundingClientRect(),els=[...root.querySelectorAll('button,input,legend,[class$="-prompt"]')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');return {phase:root.dataset.phase,horizontal:document.documentElement.scrollWidth>innerWidth+1,clipped:els.filter(e=>{const b=e.getBoundingClientRect();return b.left<r.left-1||b.right>r.right+1||b.bottom>r.bottom+1;}).length,scrollHeight:document.documentElement.scrollHeight};},roots[k]);
   const shell=await page.locator('.xeto-guide-dialog').evaluate(d=>({horizontal:document.documentElement.scrollWidth>innerWidth+1,scroll:d.scrollHeight>d.clientHeight+1,overlap:d.querySelector('header').getBoundingClientRect().bottom>d.querySelector('iframe').getBoundingClientRect().top+1}));
   assert.equal(m.horizontal||m.clipped>0||shell.horizontal||shell.scroll||shell.overlap,false,k+' '+label+' '+width);
   const path=`${outputDir}/${k}-${label}-${width}.png`;await page.screenshot({path});
   let bottomActionReachable=true;
   if(m.scrollHeight>height-44){const last=f.locator('#'+roots[k]+' button:visible').last();await last.scrollIntoViewIfNeeded();bottomActionReachable=await last.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return hit===el||el.contains(hit);});assert.equal(bottomActionReachable,true);await page.screenshot({path:path.replace('.png','-bottom.png')});}
   views.push({kind:k,label,width,height,...m,shell,bottomActionReachable,path});
  }
  await page.setViewportSize({width:960,height:600});guideChecks.push(k+' '+label+' world/input frozen');
 },resume:async(k,label)=>{
  const f=await guideFrame(page),before=await f.evaluate(key=>window.openai.widgetState.privateContent[key],keys[k]);
  await f.locator('body').click({position:{x:2,y:2}});await page.keyboard.press('Escape');assert.equal((await read()).world.mode,'world');assert.equal((await read())[k].results.at(-1).outcome,'cancelled');
  await page.keyboard.press('e');const reopened=await guideFrame(page);await reopened.locator('#'+roots[k]).waitFor();assert.deepEqual(await reopened.evaluate(key=>window.openai.widgetState.privateContent[key],keys[k]),before);guideChecks.push(k+' '+label+' Esc/cancelled/resume');
 }});
 const s=await read();assert.equal(s[kind].results.filter(r=>r.outcome==='solved').length,1);assert.equal(s[kind].results.at(-1).course.id,kind+'-guide/1');assert.equal(kind==='sudoku'?s.world.quiz.math:s.world.quiz.second,true);guideChecks.push(kind+' independently solved once');
};
try{
 // Reuse the preserved route/boss oracle. Replace only old course UI operations in memory.
 let code=await readFile('game/verification/experience-campaign.playwright.js','utf8');
 const replaceBetween=(start,end,replacement)=>{const a=code.indexOf(start),b=code.indexOf(end,a);if(a<0||b<0)throw Error('Campaign source anchors changed');code=code.slice(0,a)+replacement+code.slice(b);};
 code=code.replace("await page.locator('dialog.sudoku[open]').waitFor();","await page.locator('dialog.xeto-guide-dialog[open]').waitFor();");
 replaceBetween("    await page.locator('[data-act=\"select\"]').click();","    assert((await state()).world.quiz.math&&(await state()).world.solvedCount===2", "    await solveGuideInWorld('sudoku');\n");
 replaceBetween("await page.locator('.grid-dialog[open]').waitFor();","await wait(()=>window.xetopiaInspect().world.bridgeReady);", "await page.locator('.xeto-guide-dialog[open]').waitFor();await solveGuideInWorld('grid');");
 replaceBetween("await page.locator('.akari-dialog[open]').waitFor();","await wait(()=>window.xetopiaInspect().world.gateOpen);", "await page.locator('.xeto-guide-dialog[open]').waitFor();await solveGuideInWorld('akari');");
 const fn=runInNewContext('('+code.trim()+')',{URL,console,setTimeout,clearTimeout,solveGuideInWorld:solve});
 const route=await fn(page,{baseURL,outputDir});reports.push({name:'campaign-route',...route});await writeFile(outputDir+'/route.json',JSON.stringify(route,null,2)+'\n');assert.equal(route.status,'passed',route.failure);console.log('Route passed; entering actual boss battle');
 const bossCode=await readFile('game/verification/experience-boss.playwright.js','utf8'),bossFn=runInNewContext('('+bossCode.trim()+')',{console,Date});
 const boss=await bossFn(page,{outputDir});reports.push({name:'boss-ending',...boss});assert.equal(boss.status,'passed',boss.failure);assert.deepEqual(external,[]);
}catch(e){console.error(e.stack);reports.push({status:'failed',failure:String(e.stack??e)});process.exitCode=1;}
finally{await writeFile(outputDir+'/report.json',JSON.stringify({baseURL,status:reports.length===2&&reports.every(r=>r.status==='passed')?'passed':'failed',guideChecks,views,reports,external},null,2)+'\n');console.log(JSON.stringify({reports:reports.map(r=>({name:r.name,status:r.status,failure:r.failure})),guideChecks:guideChecks.length,views:views.length}));await browser.close();}
