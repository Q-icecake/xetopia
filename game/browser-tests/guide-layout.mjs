// Same-size hosted/standalone comparison. Gameplay reaches every sampled state through real input.
// Only the reference page receives a copy of that state, through the guide's public globals event.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
import {guideFrame,solveGuide,roots} from './guide-driver.mjs';
import {enumerateAkari} from '../minigames/akari.mjs';
const root=resolve(import.meta.dirname,'../..'),out=resolve(root,process.env.XETOPIA_EVIDENCE??'docs/evidence/cp16-r2/layout');
const build=resolve(root,process.env.XETOPIA_LAYOUT_BUILD??'docs/evidence/cp16-r2/build');
await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/favicon.ico'){res.writeHead(204).end();return;}
 const base=path.startsWith('/standalone/')?resolve(root,'game/minigames/guides'):build;
 const name=path.startsWith('/standalone/')?path.slice(12):path.slice(1);
 const file=resolve(base,name||'index.html');if(!file.startsWith(base+'/')&&!file.startsWith(base+'\\'))throw Error('Path');
 res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp'})[extname(file)]??'application/octet-stream'}).end(await readFile(file));
}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/`;
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
const page=await context.newPage(),reference=await context.newPage(),compositor=await context.newPage();page.setDefaultTimeout(20000);
const report={status:'running',base,build,method:'Real hosted inputs; reference-only state sync. Reduced motion on both pages for deterministic geometry. iframe size equals standalone viewport.',rows:[],errors:[],external:[]};
for(const p of [page,reference]){p.on('pageerror',e=>report.errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});}
await context.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){report.external.push(u.href);return r.abort();}return r.continue();});
function measure(id){
 const root=document.getElementById(id),prefix=id.includes('gyaru')?'gg':id.includes('island')?'gd':'ak';
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom};};
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
 const actions=[...root.querySelectorAll('button[data-act]')].filter(e=>visible(e)&&!e.closest(`.${prefix}-board,.${prefix}-settings`));
 const nodes={root,prompt:root.querySelector(`.${prefix}-prompt`),board:root.querySelector(`.${prefix}-board`)};
 for(const [i,el] of actions.entries())nodes['action-'+i+'-'+el.dataset.act]=el;
 return {phase:root.dataset.phase,viewport:{width:innerWidth,height:innerHeight},scroll:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,x:scrollX,y:scrollY},rects:Object.fromEntries(Object.entries(nodes).map(([k,e])=>[k,e?rect(e):null])),actions:actions.map(e=>({act:e.dataset.act,text:e.textContent,disabled:e.disabled,...rect(e),visibleWithoutScroll:rect(e).y>=0&&rect(e).bottom<=innerHeight+.5}))};
}
async function capture(kind,label){
 const f=await guideFrame(page),widget=await f.evaluate(()=>window.openai.widgetState);
 for(const [width,height] of [[1280,800],[960,600],[390,844],[320,568]]){
  await page.setViewportSize({width,height});
  const frameSize=await page.locator('.xeto-guide-frame').evaluate(e=>({width:e.clientWidth,height:e.clientHeight}));
  await reference.setViewportSize(frameSize);
  // Preserve the actual standalone adapter; update its data and let its own listener render.
  if(label!=='first-rule-ready')await reference.evaluate(widget=>{window.openai.setWidgetState(widget);window.dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:widget}}}));},widget);
  await f.evaluate(()=>scrollTo(0,0));await reference.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(100);
  const hosted=await f.evaluate(measure,roots[kind]),standalone=await reference.evaluate(measure,roots[kind]);
  const deltas={};for(const [key,a] of Object.entries(hosted.rects)){
   const b=standalone.rects[key];deltas[key]=a&&b?Math.max(...['x','y','width','height'].map(p=>Math.abs(a[p]-b[p]))):a===b?0:Infinity;
  }
  const maxDelta=Math.max(...Object.values(deltas)),scrollDelta=Math.abs(hosted.scroll.height-standalone.scroll.height);
  const stem=`${kind}-${label}-${width}x${height}`;
  const hostPath=`${stem}-host.png`,refPath=`${stem}-standalone.png`,pairPath=`${stem}-pair.png`;
  await page.screenshot({path:resolve(out,hostPath)});
  const hostImage=await page.locator('.xeto-guide-frame').screenshot(),referenceImage=await reference.screenshot({path:resolve(out,refPath)});
  const png=await compositor.evaluate(async({a,b,width,height})=>{
   const images=await Promise.all([a,b].map(src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src='data:image/png;base64,'+src;})));
   const c=document.createElement('canvas');c.width=width*2;c.height=height+32;const g=c.getContext('2d');g.fillStyle='#15131b';g.fillRect(0,0,c.width,c.height);g.fillStyle='white';g.font='16px sans-serif';g.fillText('HOST IFRAME',12,22);g.fillText('STANDALONE',width+12,22);images.forEach((im,i)=>g.drawImage(im,width*i,32));return c.toDataURL('image/png').split(',')[1];
  },{a:hostImage.toString('base64'),b:referenceImage.toString('base64'),...frameSize});
  await writeFile(resolve(out,pairPath),Buffer.from(png,'base64'));
  const row={kind,label,width,height,frameSize,maxDelta,deltas,scrollDelta,hosted,standalone,hostPath,refPath,pairPath};report.rows.push(row);
  console.log(JSON.stringify({kind,label,width,maxDelta,scrollDelta,buttons:hosted.actions.map(b=>({act:b.act,bottom:b.bottom,visible:b.visibleWithoutScroll}))}));
  assert(maxDelta<=4,`${stem}: rectangle delta ${maxDelta}`);assert(scrollDelta<=4,`${stem}: scroll delta ${scrollDelta}`);
  assert.equal(hosted.viewport.width,standalone.viewport.width);assert.equal(hosted.viewport.height,standalone.viewport.height);
 }
 await page.setViewportSize({width:1280,height:800});await page.bringToFront();
}
try{
 for(const kind of ['sudoku','grid','akari']){
  await reference.goto(base+`standalone/${kind}/run-latest.html?mode=beginner&session=t15-${kind}`);await reference.locator('#'+roots[kind]).waitFor();
  await page.goto(base+'puzzles.html?puzzle='+kind);await page.bringToFront();
  if(process.argv.includes('--rules-ready')){
   const f=await guideFrame(page);
   // Identical clicks reproduce nonpersisted feedback notices too; state sync alone cannot.
   for(const surface of [f,reference]){
    const r=surface.locator('#'+roots[kind]);await r.waitFor();const act=name=>r.locator(`[data-act="${name}"]`).first().click();
    console.log('Rule input '+kind+' '+(surface===f?'host':'reference')+' '+await r.getAttribute('data-phase'));
    await r.locator('[data-act="intro-skip"],[data-act="start"]').first().waitFor({timeout:45000});
    if(await r.locator('[data-act="intro-skip"]').count())await act('intro-skip');await act('start');
    if(kind==='sudoku')await r.locator('[data-act="digit"][data-value="9"]').click();
    else if(kind==='grid')for(const id of ['PA','AB','BC'])await r.locator(`button.gd-cost[data-edge="${id}"]`).click();
    else for(const [row,col] of enumerateAkari({puzzleId:'rule-light',board:[['.','.','.','.','.'],['.','.','#','.','.'],['.','.','.','.','.']]}).solutions[0])await r.locator(`button.ak-cell[data-cell="${row},${col}"]`).click();
   }
   await capture(kind,'first-rule-ready');
   assert((await f.evaluate(measure,roots[kind])).actions.length>0,'Forward action now exists');
  }else await solveGuide(page,kind,{capture,fullIntro:false});
 }
 assert.equal(report.rows.length,process.argv.includes('--rules-ready')?12:60);assert.deepEqual(report.errors,[]);assert.deepEqual(report.external,[]);
 report.desktopScrollExceptions=report.rows.filter(r=>r.width>=960&&r.hosted.actions.some(a=>!a.visibleWithoutScroll));
 report.status=report.desktopScrollExceptions.length?'layout-equal-with-standalone-scroll-conflict':'passed';
}catch(e){report.status='failed';report.failure=String(e.stack);console.error(report.failure);process.exitCode=1;
 report.failurePages=[];for(const surface of [await guideFrame(page),reference])report.failurePages.push(await surface.evaluate(()=>({phase:document.querySelector('[data-phase]')?.dataset.phase,buttons:[...document.querySelectorAll('button')].map(e=>({act:e.dataset.act,text:e.textContent})).filter(x=>x.act),state:window.openai?.widgetState?.privateContent})).catch(()=>null));
 await page.screenshot({path:resolve(out,'failure-host.png')});await reference.screenshot({path:resolve(out,'failure-reference.png')});
}
finally{
 await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({status:report.status,rows:report.rows.length,desktopScrollExceptions:report.desktopScrollExceptions?.length,errors:report.errors}));
 await browser.close();await new Promise(r=>server.close(r));
}
