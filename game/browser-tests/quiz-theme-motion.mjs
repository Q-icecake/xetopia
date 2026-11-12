import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve(import.meta.dirname,'../..'),out=resolve(root,process.env.XETOPIA_EVIDENCE??'docs/evidence/cp16-r2/motion');await mkdir(out,{recursive:true});
const probe=createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));const port=probe.address().port;await new Promise(r=>probe.close(r));
const server=spawn(process.execPath,[resolve(root,'game/server.mjs')],{cwd:root,env:{...process.env,PORT:String(port)},stdio:'pipe',windowsHide:true});
const base=`http://127.0.0.1:${port}`,report={status:'running',rows:[],errors:[]};let browser;
const cases=[['gyaru','.king-toy','[data-toy=tumble]','king-tumble'],['island','.scale-beam','[data-toy=diamond][data-toy-value="1"]','balance-tilt'],['ice','.thermo-fill','[data-toy=step]','thermo-grow'],['horror-clock','.clock-hand','[data-toy=step]','clock-turn'],['horror-marbles','.marble[data-toy-value="2"]','[data-toy=mark][data-toy-value="2"]','mark-pop']];
try{
 for(let i=0;i<100;i++){try{if((await fetch(base+'/browser-tests/quiz-theme.html')).ok)break;}catch{}await new Promise(r=>setTimeout(r,50));}
 browser=await chromium.launch({channel:'msedge',headless:true});const context=await browser.newContext();
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 for(const [key,target,action,name] of cases)for(const [width,height] of [[1280,800],[960,600],[390,844],[320,568]]){
  const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));await page.setViewportSize({width,height});await page.goto(base+'/browser-tests/quiz-theme.html?quiz='+key);await page.bringToFront();
  const layout=await page.locator('dialog').evaluate(d=>{
   const h=d.querySelector('header').getBoundingClientRect(),c=d.querySelector('.choice-content').getBoundingClientRect(),s=getComputedStyle(d),r=d.getBoundingClientRect();
   const bottom=r.bottom-d.clientTop-parseFloat(s.paddingBottom),available=bottom-h.bottom;
   return {chip:d.querySelector('.choice-location').textContent,available,contentHeight:c.height,topGap:c.top-h.bottom,bottomGap:bottom-c.bottom,headerTop:h.top,centerError:Math.abs((c.top-h.bottom)-(bottom-c.bottom))};
  });
  if(width>650&&layout.contentHeight<=layout.available)assert(layout.centerError<=2,key+' vertical center');
  if(key==='gyaru')assert.equal(layout.chip,'갸루 · 첫 번째 상자의 수수께끼');
  await page.locator(action).click();
  const playback=await page.locator(target).evaluate(async el=>{
   const sample=()=>{const cs=getComputedStyle(el);return {transform:cs.transform,translate:cs.translate,scale:cs.scale,opacity:cs.opacity,animations:el.getAnimations().map(a=>({name:a.animationName,time:a.currentTime,state:a.playState}))};};
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const first=sample();await new Promise(r=>setTimeout(r,90));return {first,second:sample()};
  });
  console.log(JSON.stringify({key,width,playback}));
  assert(playback.first.animations.some(a=>a.name===name&&a.state==='running'),key+' starts '+name);
  assert(playback.second.animations.some(a=>a.name===name&&a.time>playback.first.animations.find(a=>a.name===name).time),key+' time advances');
  assert.notEqual(JSON.stringify([playback.first.transform,playback.first.translate,playback.first.scale,playback.first.opacity]),JSON.stringify([playback.second.transform,playback.second.translate,playback.second.scale,playback.second.opacity]),key+' visible style changes');
  const sweep=await page.locator(target).evaluate(el=>{
   const panel=el.closest('.choice-toy').getBoundingClientRect(),animations=el.getAnimations(),samples=[];
   for(const progress of [0,.25,.5,.75,1]){
    for(const a of animations){a.pause();a.currentTime=a.effect.getComputedTiming().duration*progress;}
    const r=el.getBoundingClientRect();samples.push({progress,left:r.left-panel.left,right:panel.right-r.right,top:r.top-panel.top,bottom:panel.bottom-r.bottom});
   }
   return samples;
  });
  assert(sweep.every(r=>['left','right','top','bottom'].every(k=>r[k]>=-1)),key+' animated bounds '+JSON.stringify(sweep));
  await page.screenshot({path:resolve(out,`${key}-${width}x${height}-motion-end.png`)});
  const reduced=[];
  for(const mode of ['os','ancestor','dialog']){
   await page.reload();if(mode==='os')await page.emulateMedia({reducedMotion:'reduce'});
   else await page.evaluate(mode=>(mode==='ancestor'?document.documentElement:document.querySelector('dialog')).dataset.motion='off',mode);
   await page.locator(action).click();await page.locator('[data-choice-act=hint]').click();
   const check=await page.evaluate(()=>({animations:document.querySelector('dialog').getAnimations({subtree:true}).length,moving:[...document.querySelectorAll('dialog *')].filter(e=>{const s=getComputedStyle(e);return s.animationName!=='none'||s.transitionDuration.split(',').some(t=>parseFloat(t)>0);}).map(e=>e.className)}));
   assert.equal(check.animations,0,key+' '+mode+' animations');assert.deepEqual(check.moving,[],key+' '+mode+' motion styles');reduced.push({mode,...check});
   await page.emulateMedia({reducedMotion:'no-preference'});
  }
  report.rows.push({key,width,height,layout,playback,sweep,reduced});await page.close();console.log(`PASS ${key} ${width}: live animation / bounds / three reduced-motion modes`);
 }
 assert.deepEqual(report.errors,[]);report.status='passed';
}catch(e){report.status='failed';report.failure=String(e.stack);console.error(report.failure);process.exitCode=1;}
finally{await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser?.close();server.kill();await new Promise(r=>server.exitCode!==null?r():server.once('exit',r));}
