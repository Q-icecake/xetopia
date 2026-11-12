import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {GYARU_RIDDLE,validateChoiceResult} from '../minigames/choice.mjs';
import {TERRACE_QUESTIONS} from '../minigames/terrace-questions.mjs';
import {HORROR_QUESTIONS} from '../minigames/horror-questions.mjs';

const root=resolve(import.meta.dirname,'../..'),out=resolve(root,process.env.XETOPIA_EVIDENCE??'docs/evidence/cp16-r2/quiz');
const cases=[['gyaru','gyaru',GYARU_RIDDLE],['island','island',TERRACE_QUESTIONS.island],['ice','ice',TERRACE_QUESTIONS.ice],['horror-clock','horror',HORROR_QUESTIONS.first],['horror-marbles','horror',HORROR_QUESTIONS.second]];
const sizes=[[1280,800],[960,600],[390,844],[320,568]],records=[],errors=[];
await mkdir(out,{recursive:true});
async function availablePort(preferred){const server=createServer();return new Promise((res,rej)=>{server.once('error',e=>e.code==='EADDRINUSE'&&preferred?availablePort(0).then(res,rej):rej(e));server.listen(preferred,'127.0.0.1',()=>{const p=server.address().port;server.close(()=>res(p));});});}
const port=await availablePort(5191),base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,[resolve(root,'game/server.mjs')],{cwd:root,env:{...process.env,PORT:String(port)},stdio:'pipe',windowsHide:true});
let browser;
function measure(){
 const dialog=document.querySelector('dialog'),rect=dialog.getBoundingClientRect();
 const texts=[],horizontal=[],clipped=[],scrollers=[];
 const rgb=s=>{const n=s.match(/[\d.]+/g)?.map(Number)||[0,0,0,0];return [...n.slice(0,3),n[3]??1];};
 const over=(a,b)=>a.slice(0,3).map((x,i)=>x*a[3]+b[i]*(1-a[3]));
 const luminance=a=>a.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
 const ratio=(a,b)=>{a=luminance(a);b=luminance(b);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
 const backgrounds=el=>{const chain=[];let node=el;while(node&&node!==dialog){chain.unshift(rgb(getComputedStyle(node).backgroundColor));node=node.parentElement;}
  return [[0,0,0],[255,255,255]].map(base=>chain.reduce((bg,fg)=>over(fg,bg),base));};
 for(const el of dialog.querySelectorAll('*')){
  const cs=getComputedStyle(el),r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
  if(r.left<rect.left+dialog.clientLeft-1||r.right>rect.left+dialog.clientLeft+dialog.clientWidth+1)horizontal.push(el.className||el.tagName);
  if(/auto|scroll/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1)scrollers.push(el.className||el.tagName);
  for(const node of el.childNodes){if(node.nodeType!==Node.TEXT_NODE||!node.textContent.trim())continue;
   const range=document.createRange();range.selectNodeContents(node);const rr=range.getBoundingClientRect();if(!rr.width||!rr.height)continue;
   let ancestor=el;while(ancestor&&ancestor!==dialog){const ac=getComputedStyle(ancestor),ar=ancestor.getBoundingClientRect();
    if((/hidden|clip/.test(ac.overflowX)&&(rr.left<ar.left-1||rr.right>ar.right+1))||(/hidden|clip/.test(ac.overflowY)&&(rr.top<ar.top-1||rr.bottom>ar.bottom+1)))clipped.push({text:node.textContent.trim(),ancestor:ancestor.className});ancestor=ancestor.parentElement;}
   const color=rgb(cs.color),contrast=Math.min(...backgrounds(el).map(bg=>ratio(over(color,bg),bg)));
   const type=el.closest('.choice-options')?'option':el.closest('.choice-question')?'question':el.closest('.choice-location')?'chip':el.closest('.choice-bubble')?'bubble':el.closest('button')?'button':el.closest('.choice-toy')?'toy':'other';
   texts.push({text:node.textContent.trim(),type,size:parseFloat(cs.fontSize),contrast:Number(contrast.toFixed(3))});
  }
 }
 const min=type=>Math.min(...texts.filter(t=>t.type===type).map(t=>t.size));
 return {stage:dialog.dataset.stage,dialog:{width:rect.width,height:rect.height,scrollHeight:dialog.scrollHeight,clientHeight:dialog.clientHeight},pageOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),dialogOverflow:Math.max(0,dialog.scrollWidth-dialog.clientWidth),horizontal,clipped,nestedScrollers:scrollers,fonts:Object.fromEntries(['question','option','chip','bubble','button','toy'].map(type=>[type,Number.isFinite(min(type))?min(type):null])),minContrast:Math.min(...texts.map(t=>t.contrast)),texts,optionsMinHeight:Math.min(...[...dialog.querySelectorAll('.choice-options label')].map(e=>e.getBoundingClientRect().height)),layoutColumns:getComputedStyle(dialog.querySelector('.choice-layout')).gridTemplateColumns};
}
async function audit(page,key,size,state){
 // Browser compositor animations do not advance with the frozen callback clock.
 // Finish only the finite entrance animation before measuring/capturing its settled state.
 await page.evaluate(()=>document.getAnimations().forEach(animation=>{if(Number.isFinite(animation.effect.getComputedTiming().endTime))animation.finish();else animation.pause();}));
 const m=await page.evaluate(measure);records.push({key,size,state,...m});
 assert.equal(m.pageOverflow,0,`${key} ${size} ${state}: page overflow`);assert.equal(m.dialogOverflow,0,`${key} ${size} ${state}: dialog overflow`);
 assert.deepEqual(m.horizontal,[],`${key} ${size} ${state}: horizontal children`);assert.deepEqual(m.clipped,[],`${key} ${size} ${state}: text clipping`);assert.deepEqual(m.nestedScrollers,[]);
 assert(m.fonts.question>=(size[0]>650?26:19));assert(m.fonts.option>=(size[0]>650?20:17));assert(m.fonts.button>=16);assert(m.fonts.chip>=14);assert(m.fonts.toy>=15);if(m.fonts.bubble!==null)assert(m.fonts.bubble>=16);
 assert(m.optionsMinHeight>=64);assert(m.minContrast>=4.5,`${key} ${size} ${state}: contrast ${JSON.stringify(m.texts.filter(t=>t.contrast<4.5))}`);
 return m;
}
async function exercise(page,key){
 if(key==='gyaru'){await page.locator('[data-toy=tumble]').click();assert.equal((await page.evaluate(()=>quizTheme.getSnapshot())).toy.tumbled,true);}
 if(key==='island'){const plus=page.locator('[data-toy=diamond][data-toy-value="1"]');await plus.click();await plus.press('Enter');assert.equal((await page.evaluate(()=>quizTheme.getSnapshot())).toy.diamond,3);}
 if(key==='ice'||key==='horror-clock'){const steps=key==='ice'?4:10;await page.locator('[data-toy=step]').click();for(let i=1;i<steps;i++)await page.locator('[data-toy=step]').press('Enter');assert.equal((await page.evaluate(()=>quizTheme.getSnapshot())).toy.steps,steps);assert(await page.locator('[data-toy=step]').isDisabled());}
 if(key==='horror-marbles'){await page.locator('[data-toy-value="2"]').click();await page.locator('[data-toy-value="3"]').press('Space');await page.locator('[data-toy-value="4"]').press('Enter');assert.deepEqual((await page.evaluate(()=>quizTheme.getSnapshot())).toy.marks,[2,3,4]);}
}
try {
 for(let i=0;i<100;i++){try{if((await fetch(`${base}/browser-tests/quiz-theme.html`)).ok)break;}catch{}await new Promise(r=>setTimeout(r,50));}
 browser=await chromium.launch({channel:process.env.XETOPIA_BROWSER||'msedge',headless:true});
 const context=await browser.newContext({deviceScaleFactor:1});
 await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
 for(const [key,stage,puzzle] of cases)for(const size of sizes){
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('requestfailed',r=>errors.push(r.url()));
  await page.setViewportSize({width:size[0],height:size[1]});
  // Freeze only the time source: UI input and layout use real browser events.
  await page.clock.install({time:new Date('2026-11-13T00:00:00Z')});await page.clock.pauseAt(new Date('2026-11-13T00:00:01Z'));
  await page.goto(`${base}/browser-tests/quiz-theme.html?quiz=${key}`);await page.locator('dialog').waitFor();
  assert.equal(await page.locator('dialog').getAttribute('data-stage'),stage);
  assert.equal(await page.locator('.choice-question').textContent(),puzzle.question);
  assert.deepEqual(await page.locator('.choice-options span').allTextContents(),puzzle.options.map(o=>o.label));
  assert.equal(await page.locator('.choice-bubble:visible').count(),0);
  await page.evaluate(()=>document.querySelector('dialog').scrollTop=0);
  await audit(page,key,size,'initial');await page.screenshot({path:resolve(out,`${key}-${size.join('x')}.png`)});
  await exercise(page,key);await audit(page,key,size,'toy-operated');
  await page.locator('button[type=submit]').click();assert.equal(await page.locator('[role=status]').textContent(),'먼저 답을 하나 골라봐.');
  const wrong=puzzle.options.find(o=>o.id!==puzzle.answer).id;await page.locator(`input[value="${wrong}"]`).check();await page.locator('button[type=submit]').press('Enter');
  assert.equal(await page.locator('[role=status]').textContent(),'아직 맞지 않아. 다른 답도 생각해봐.');assert.equal(await page.evaluate(()=>quizTheme.results.length),0);
  await page.locator('[data-choice-act=hint]').click();assert.equal(await page.locator('.choice-hint').textContent(),puzzle.hint);
  await page.clock.runFor(200);await page.locator('footer').scrollIntoViewIfNeeded();
  await audit(page,key,size,'wrong-and-hint');
  await page.screenshot({path:resolve(out,`${key}-${size.join('x')}-feedback.png`)});
  const before=await page.evaluate(()=>quizTheme.getSnapshot());
  if(size[0]>=960)await page.locator('[data-choice-act=close]').click();else await page.keyboard.press('Escape');
  assert.deepEqual(await page.evaluate(()=>quizTheme.getSaved()),before);
  await page.locator('#resume').click();assert.deepEqual(await page.evaluate(()=>quizTheme.getSnapshot()),before);
  assert.equal(await page.locator('.choice-hint').textContent(),puzzle.hint);
  // Verify the existing tab trap and arrow-key radio selection after rerender.
  await page.locator('[data-choice-act=close]').focus();await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.dataset.focus),'submit');
  await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.dataset.focus),'close');
  await page.locator(`input[value="${wrong}"]`).focus();await page.keyboard.press('ArrowRight');
  assert.equal((await page.evaluate(()=>quizTheme.getSnapshot())).choice,puzzle.options[(puzzle.options.findIndex(o=>o.id===wrong)+1)%puzzle.options.length].id);
  await page.locator(`input[value="${puzzle.answer}"]`).focus();await page.keyboard.press('Space');
  await audit(page,key,size,'selected');await page.locator('button[type=submit]').click();
  assert.equal(await page.locator('[role=status]').textContent(),puzzle.explanation);assert.equal(await page.locator('.choice-options label.correct').count(),1);
  await page.clock.runFor(200);await page.locator('footer').scrollIntoViewIfNeeded();
  await audit(page,key,size,'correct');await page.screenshot({path:resolve(out,`${key}-${size.join('x')}-correct.png`)});
  await page.clock.runFor(701);await page.clock.runFor(1000);
  const results=await page.evaluate(()=>quizTheme.results);assert.equal(results.length,2);assert.equal(results[0].result.outcome,'cancelled');assert.equal(results[1].result.outcome,'solved');
  assert(validateChoiceResult(puzzle,{stageId:stage,slotId:key,attemptId:'t14-preview'},results[1].result));
  await writeFile(resolve(out,`${key}-${size.join('x')}-lifecycle.json`),JSON.stringify({before,results},null,2)+'\n');
  await page.close();console.log(`PASS ${key} ${size.join('x')}`);
 }
 const page=await context.newPage();await page.goto(`${base}/browser-tests/quiz-theme.html`);await page.emulateMedia({reducedMotion:'reduce'});await page.locator('[data-choice-act=hint]').click();
 assert.equal(await page.locator('.choice-hint').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.emulateMedia({reducedMotion:'no-preference'});await page.evaluate(()=>document.documentElement.dataset.motion='off');
 assert.equal(await page.locator('.choice-hint').evaluate(el=>getComputedStyle(el).animationName),'none');
 assert.deepEqual(errors,[]);await page.close();
 await writeFile(resolve(out,'measurements.json'),JSON.stringify({status:'passed',channel:process.env.XETOPIA_BROWSER||'msedge',version:browser.version(),port,screenshots:60,states:records.length,contrastMethod:'Settled text: finite CSS entrance animations are finished before measurement/screenshots. WCAG relative luminance; alpha-composited computed backgrounds over both black and white map extrema; minimum 4.5 for all text, including large text. Shadows not credited.',timerNote:'Playwright virtual time freezes snapshot elapsed time and the existing 700ms callback; real pointer/keyboard events; clock then advances past callback twice.',errors,records},null,2)+'\n');
 console.log(`PASS ${records.length} layout/contrast states; 20 lifecycles; reduced motion`);
} catch(error) {
 await writeFile(resolve(out,'measurements.json'),JSON.stringify({status:'failed',error:String(error),stack:error.stack,port,errors,records},null,2)+'\n');throw error;
} finally {
 await browser?.close();server.kill();await new Promise(r=>server.exitCode!==null?r():server.once('exit',r));
}
