import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {guideFrame,solveGuide,roots,keys} from './guide-driver.mjs';
const baseURL=process.env.XETOPIA_URL??'http://127.0.0.1:5192/';
const out=process.env.XETOPIA_EVIDENCE??'docs/evidence/cp16/browser';await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({viewport:{width:1280,height:800}}),page=await context.newPage();page.setDefaultTimeout(20000);
const report={baseURL,status:'running',checks:[],views:[],errors:[],external:[]};
page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
await context.route('**/*',route=>{const u=new URL(route.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(baseURL).origin){report.external.push(u.href);return route.abort();}return route.continue();});
async function capture(kind,label){
 for(const [width,height] of [[1280,800],[960,600],[390,844],[320,568]]){
  await page.setViewportSize({width,height});const f=await guideFrame(page);await f.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(80);
  const shell=await page.locator('.xeto-guide-dialog').evaluate(d=>{const r=d.getBoundingClientRect(),b=d.querySelector('header').getBoundingClientRect(),f=d.querySelector('iframe').getBoundingClientRect();return {width:r.width,height:r.height,scroll:d.scrollHeight>d.clientHeight+1,horizontal:document.documentElement.scrollWidth>innerWidth+1,overlap:b.bottom>f.top+1};});
  const content=await f.evaluate(id=>{const root=document.getElementById(id),r=root.getBoundingClientRect();const es=[...root.querySelectorAll('button,input,legend,[class$="-prompt"],[class$="-mission"]')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');return {phase:root.dataset.phase,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,horizontal:document.documentElement.scrollWidth>innerWidth+1,clipped:es.filter(e=>{const b=e.getBoundingClientRect();return b.left<r.left-1||b.right>r.right+1||b.bottom>r.bottom+1;}).map(e=>e.className),scrollContainers:es.filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+1).length};},roots[kind]);
  const path=`${out}/${kind}-${label}-${width}.png`;await page.screenshot({path});report.views.push({kind,label,width,height,path,shell,content});
  assert.equal(shell.horizontal||shell.scroll||shell.overlap||content.horizontal||content.clipped.length>0||content.scrollContainers>0,false,kind+' '+label+' layout '+width);
  if(content.scrollHeight>height-44){
   const last=f.locator('#'+roots[kind]+' button:visible').last();await last.scrollIntoViewIfNeeded();
   const reachable=await last.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);return y>=0&&y<innerHeight&&(hit===el||el.contains(hit));});
   assert.equal(reachable,true,kind+' bottom action reachable '+width);report.views.at(-1).bottomActionReachable=reachable;
   await page.screenshot({path:`${out}/${kind}-${label}-${width}-bottom.png`});
  }
 }
 await page.setViewportSize({width:1280,height:800});
}
try{
 for(const kind of ['sudoku','grid','akari']){
  console.log('Course: '+kind);await page.goto(baseURL+'puzzles.html?puzzle='+kind);
  if(process.argv.includes('--smoke')){await page.locator('.xeto-guide-frame').waitFor();await (await guideFrame(page)).locator('#'+roots[kind]).waitFor();await capture(kind,'smoke');continue;}
  await solveGuide(page,kind,{capture,checkLocked:async()=>assert.equal(await page.locator('[data-guide-return]:visible').count(),0),resume:async(k,label)=>{
   let f=await guideFrame(page);const before=await f.evaluate(key=>window.openai.widgetState?.privateContent?.[key],keys[k]);
   await f.locator('body').click({position:{x:2,y:2}});await page.keyboard.press('Escape');assert.match(await page.locator('#preview-status').innerText(),/닫은 위치/);
   await page.locator('[data-puzzle="'+k+'"]').click();f=await guideFrame(page);await f.locator('#'+roots[k]).waitFor();
   const after=await f.evaluate(key=>window.openai.widgetState?.privateContent?.[key],keys[k]);assert.deepEqual(after,before);report.checks.push(k+' '+label+' cancel/resume');
  }});
  assert.match(await page.locator('#preview-status').innerText(),/정답 확인 완료/);report.checks.push(kind+' full course solved');
  await page.reload();await (await guideFrame(page)).locator('#'+roots[kind]).waitFor();const raw=await (await guideFrame(page)).evaluate(key=>window.openai.widgetState.privateContent[key],keys[kind]);assert.equal(raw.introSeen??false,false);report.checks.push(kind+' reload resets');
 }
 assert.equal(report.errors.length,0,'Browser errors: '+report.errors.length);assert.deepEqual(report.external,[]);report.status='passed';
}catch(e){report.status='failed';report.failure=String(e.stack??e);await page.screenshot({path:out+'/failure.png'});console.error(report.failure);process.exitCode=1;}
finally{await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,checks:report.checks.length,views:report.views.length,errors:report.errors.length}));await browser.close();}
