import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {access,mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import {chromium} from 'playwright';
import {GYARU_RIDDLE} from '../minigames/choice.mjs';
import {enumerateAkari} from '../minigames/akari.mjs';
import {guideFrame,roots,keys} from './guide-driver.mjs';
import {observeInput,maskQuiz,maskGuide,isolateGuideFeedback,navigateWithKeys,record} from './first-action-observe.mjs';

const [edition='after',flow='quiz',widthText='960',mode='pointer']=process.argv.slice(2);
const before=edition==='before',latest=edition==='after',keyboard=mode==='keyboard',width=Number(widthText);
assert(['before','previous','after'].includes(edition)&&['quiz','akari'].includes(flow));
const viewport={width,height:({390:844,960:600,1280:800})[width]};
assert(viewport.height);
const evidence=resolve('docs/evidence/cp23-p3'),out=resolve(evidence,edition);
const scratch=resolve(evidence,'work');
await mkdir(out,{recursive:true});await mkdir(scratch,{recursive:true});process.env.TEMP=scratch;process.env.TMP=scratch;
const server=spawn(process.execPath,['game/server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','ignore'],windowsHide:true});
const [banner]=await once(server.stdout,'data');
const origin=banner.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
const base=origin+'/checkpoints/'+(before?'cp22-r2':latest?'cp23-p3':'cp23-p2')+'/';
const media=width===960&&!keyboard;
const pace=()=>media?page.waitForTimeout(1250):Promise.resolve();
let browser,stopRecording,page,step='launch',errors=0,external=0;
const facts={},stages=new Set();
const dimensions=new Set();
async function capture(stage){
  if(!media||stages.has(stage))return;
  stages.add(stage);await page.screenshot({path:resolve(out,flow+'-'+stage+'.jpg'),type:'jpeg',quality:86,timeout:5000});
}
async function press(locator,key='Enter'){
  await pace();
  if(keyboard){await navigateWithKeys(page,locator);await page.keyboard.press(key);}
  else await locator.click({timeout:4500});
}
async function settleMask(surface){
  await surface.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
}
async function playToChest(){
  step='world load';await page.goto(base);await page.locator('#canvas-host canvas').waitFor();
  await page.locator('#opening video').evaluate(v=>{v.playbackRate=8;});
  const play=page.locator('[data-film-play]:visible');
  if(await play.count())await play.click();
  await page.waitForFunction(()=>window.xetopiaInspect?.().film.V00.state==='ended',null,{timeout:90000});
  await page.locator('#canvas-host canvas').focus();
  await page.waitForFunction(()=>window.xetopiaInspect().world.steps>0);
  step='world route';
  // Reuse the shipped traversal up to the first chest. No model setters or saved progress.
  const path=await readFile('game/verification/experience-campaign.playwright.js','utf8');
  const legacy=await readFile('game/browser-tests/hearts-campaign.mjs','utf8');
  const cross=legacy.slice(legacy.indexOf('async function crossBack()'),legacy.indexOf('async function layout'));
  const helpers=path.slice(path.indexOf('  const move='),path.indexOf('  const onError='));
  let route=path.slice(path.indexOf('    await move(600)'),path.indexOf("await page.locator('.story-quiz[open]')"));
  route=route.split('\n').filter(line=>!line.trim().startsWith('assert(')&&!line.trim().startsWith('checks.push')).join('\n');
  route=route.replace("await move(724);await jump('a','floor1a');","await crossBack();");
  await runInNewContext('(async(page)=>{const state=()=>page.evaluate(()=>({world:window.xetopiaInspect().world}));const wait=f=>page.waitForFunction(f);'+helpers+cross+route+'})')(page);
  const film=page.locator('#opening[open]');
  if(await film.count())await film.waitFor({state:'hidden',timeout:75000});
}
async function quiz(){
  const campaign=before||media;
  if(campaign)await playToChest();else await page.goto(base+'?firstAction=gyaru');
  facts.entry=campaign?'캠페인 첫 상자':'고정본 전용 바로가기';
  const d=page.locator('.story-quiz[open]'),toy=d.locator('[data-toy]').first(),submit=d.locator('button[type=submit]');
  await d.waitFor();await page.addStyleTag({content:maskQuiz});
  await settleMask(page);
  assert(await d.locator('.choice-options label span').first().evaluate(e=>getComputedStyle(e).filter.includes('blur')));
  assert(await d.locator('.heart-pips .heart-cell').evaluateAll(cells=>cells.length>0&&cells.every(cell=>getComputedStyle(cell).opacity==='0')));
  const submitDrift=()=>d.evaluate(el=>{
    const b=el.querySelector('[type=submit]'),r=b.getBoundingClientRect();
    const prev=window.pilotSubmitBox;
    window.pilotSubmitBox={left:r.left,top:r.top};
    return prev?Math.max(Math.abs(prev.left-r.left),Math.abs(prev.top-r.top)):0;
  });
  const armMeasurement=()=>d.evaluate(el=>{
    for(const event of ['click','submit'])el.addEventListener(event,()=>{
      const b=el.querySelector('[type=submit]');if(!b)return;
      const r=b.getBoundingClientRect();
      window.pilotSubmitBox={left:r.left,top:r.top};
    },true);
  });
  await armMeasurement();
  if(latest){
    facts.entryOpacity=await d.locator('.choice-options').evaluate(e=>+getComputedStyle(e).opacity);
    assert.equal(facts.entryOpacity,.55);
  }
  facts.emptySubmit=await submit.evaluate(e=>getComputedStyle(e).backgroundColor);
  const hp=()=>d.locator('.heart-cell:not(.empty)').count();
  const initialHp=await hp();
  facts.initialFocus=await d.evaluate(el=>el.querySelector('[data-toy]:focus')?'장난감':el.querySelector('input:focus')?'보기':'기타');
  facts.noPreselection=await d.locator('input:checked').count()===0;
  if(media)stopRecording=await record(page,resolve(out,'quiz.webm'));
  await capture('01-entry');step='toy';await press(toy);await capture('02-first');
  await press(submit);facts.emptyFeedback=await d.locator('[role=status]').evaluate(e=>!!e.textContent.trim());
  facts.emptyButtonDrift=await submitDrift();if(latest)assert.equal(facts.emptyButtonDrift,0);
  await capture('03-empty');
  const choose=async correct=>{
    await pace();
    const index=GYARU_RIDDLE.options.findIndex(o=>(o.id===GYARU_RIDDLE.answer)===correct);
    const l=d.locator('.choice-options label').nth(index);
    if(keyboard){await navigateWithKeys(page,l.locator('input'));await page.keyboard.press('Space');}
    else await l.click();
  };
  await choose(false);
  facts.selectionCheck=await d.locator('label:has(:checked)').evaluate(e=>getComputedStyle(e,'::after').content.includes('✓'));
  if(!before)assert(facts.selectionCheck===!latest&&facts.initialFocus==='장난감'&&facts.noPreselection);
  if(latest){
    facts.selectedSubmit=await submit.evaluate(e=>getComputedStyle(e).backgroundColor);
    assert.notEqual(facts.selectedSubmit,facts.emptySubmit);
    const label=d.locator('label:has(:checked)');
    facts.selectedColor=await label.evaluate(e=>getComputedStyle(e).backgroundColor);
    if(keyboard){
      await navigateWithKeys(page,label.locator('input'));
      facts.quizRing=await label.evaluate(e=>({visible:e.querySelector('input').matches(':focus-visible'),style:getComputedStyle(e).outlineStyle,offset:parseFloat(getComputedStyle(e).outlineOffset)}));
      assert(facts.quizRing.visible&&facts.quizRing.style==='dashed'&&facts.quizRing.offset>0);
    }
  }
  await capture('04-selected');step='quiz wrong';
  await d.evaluate(el=>{
    el.addEventListener('submit',()=>{
      window.pilotFrames={seen:0,checked:0};
      const started=performance.now();
      const sample=()=>{
        const f=window.pilotFrames;f.seen++;
        if([...el.querySelectorAll('.choice-options label')].some(label=>
          label.matches(':has(:checked)')||getComputedStyle(label,'::after').content.includes('✓')))f.checked++;
        if(performance.now()-started<810)requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    },{once:true,capture:true});
  });
  await press(submit);
  facts.wrongButtonDrift=await submitDrift();if(latest)assert.equal(facts.wrongButtonDrift,0);
  if(latest){facts.wrongMark=await d.locator('.choice-wrong').evaluate(e=>getComputedStyle(e,'::after').content.includes('✗'));assert(facts.wrongMark);}
  facts.wrongShown=!!await d.locator('.choice-wrong').count();
  facts.wrongHeartDelta=(await hp())-initialHp;
  await page.evaluate(()=>window.pilotObservedError());await capture('05-wrong');
  if(latest){
    await page.waitForTimeout(840);
    facts.wrongFrames=await page.evaluate(()=>window.pilotFrames);
    assert(facts.wrongFrames.seen>1&&facts.wrongFrames.checked===0);
    assert.equal(await d.locator('.choice-wrong,:checked').count(),0);
  }
  await press(toy);await press(d.locator('[data-choice-act=hint]'));facts.hintButtonDrift=await submitDrift();if(latest)assert.equal(facts.hintButtonDrift,0);await capture('06-help');
  await choose(false);await press(submit);facts.repeatHeartDelta=(await hp())-initialHp-facts.wrongHeartDelta;
  await page.evaluate(()=>document.documentElement.dataset.privateResult='');
  await choose(true);step='quiz result';await press(submit);await page.waitForTimeout(280);await capture('07-success');
  if(latest){
    const result=await d.locator('label.correct').evaluate(e=>({color:getComputedStyle(e).backgroundColor,check:getComputedStyle(e,'::after').content.includes('✓')}));
    assert(result.check&&result.color!==facts.selectedColor);facts.correctStyle=result;
  }
  facts.correctShown=!!await d.locator('label.correct').count();
  if(!before){
    const next=d.locator('[data-choice-act=next]');await next.waitFor();
    facts.nextPlaceholder=await next.isDisabled();if(latest)assert(facts.nextPlaceholder);
    await page.waitForTimeout(1500);facts.resultHeld=await d.count()===1;
    facts.nextSize=await next.evaluate(b=>{const r=b.getBoundingClientRect(),p=b.closest('.choice-layout').getBoundingClientRect();
      return {widthRatio:r.width/p.width,height:r.height,centerOffset:Math.abs(r.left+r.width/2-p.left-p.width/2)};});
    if(latest)assert(facts.nextSize.widthRatio>=.4&&facts.nextSize.height>=48&&facts.nextSize.centerOffset<1);
    facts.focusNext=await next.evaluate(b=>b===document.activeElement);assert(facts.focusNext&&facts.resultHeld);
    await capture('07b-next');
    await press(next,'Space');
  }
  await d.waitFor({state:'detached'});
  const finalHp=await page.evaluate(()=>window.xetopiaInspect().world.player.hp);
  facts.solvedHeartDelta=finalHp-initialHp-facts.wrongHeartDelta-facts.repeatHeartDelta;
  facts.campaignValidated=await page.evaluate(()=>window.xetopiaInspect().world.quiz.riddle===true);
  assert(facts.campaignValidated&&facts.wrongHeartDelta===-1&&facts.repeatHeartDelta===0);
  if(before)await capture('07b-next');await capture('08-return');
  facts.firstTry=await page.evaluate(()=>window.pilotObservation);
}

async function akari(){
  await page.goto(base+'puzzles.html?puzzle=akari');
  const f=await guideFrame(page);await f.locator('#'+roots.akari).waitFor();
  await page.addStyleTag({content:'pre,output,#result,#results{opacity:0!important}'});
  await f.addStyleTag({content:maskGuide});await f.evaluate(isolateGuideFeedback);
  await settleMask(f);
  const privateBoard=()=>f.locator('.ak-row > *').evaluateAll(ns=>ns.every(n=>getComputedStyle(n).opacity==='0'));
  assert(!await privateBoard());
  if(media)stopRecording=await record(page,resolve(out,'akari.webm'));
  let finalObservation;
  let wallSample=false;
  async function sampleWall(){
      // Exercise an overfilled wall and undo the inputs before following the normal course.
      const adjacent=await f.evaluate(()=>{
        const walls=[...document.querySelectorAll('.ak-wall[data-n]')];
        const cells=[...document.querySelectorAll('button.ak-cell')];
        for(const w of walls){const [y,x]=w.dataset.wall.split(',').map(Number);
          const adj=cells.filter(b=>{const [r,c]=b.dataset.cell.split(',').map(Number);return Math.abs(r-y)+Math.abs(c-x)===1;});
          const placed=adj.filter(b=>b.dataset.bulb==='true').length;
          if(adj.length>+w.dataset.n&&placed<=+w.dataset.n)return adj.filter(b=>b.dataset.bulb!=='true').slice(0,Number(w.dataset.n)+1-placed).map(b=>cells.indexOf(b));
        }return [];
      });
      for(const i of adjacent)await press(f.locator('button.ak-cell').nth(i),'Space');
      facts.wallOver=!!await f.locator('.ak-wall[data-status=over]').count();assert(facts.wallOver);
      if(latest){
        facts.removalPrompt=await f.locator('[data-bulb=true] > .ak-remove').count()===1;
        assert(facts.removalPrompt&&await f.locator('.ak-rule-board .ak-arrow,.ak-rule-board [data-cue=true]').count()===0);
      }
      if(media)await page.waitForTimeout(700);await capture('07-over');
      facts.wallDots=!!await f.locator('.ak-wall[data-status=over] .ak-wall-dots').count();if(!before)assert(facts.wallDots);
      for(const i of adjacent)await press(f.locator('button.ak-cell').nth(i),'Space');

  }
  async function observed(locator,focusOnly=false){
    const meta=await locator.evaluate(e=>({act:e.dataset.act,cell:e.matches('button.ak-cell'),intro:e.hasAttribute('data-intro-target'),phase:document.getElementById('xeto-ice-akari')?.dataset.phase}));
    step='akari '+(meta.phase||'')+' '+(meta.act||(meta.cell?'cell':'target'));
    if(focusOnly){if(keyboard)await navigateWithKeys(page,locator);else await locator.focus();return;}
    if(meta.act==='intro-go')await capture('01-entry');
    if(meta.intro){assert(!await privateBoard());facts.introCue=await locator.evaluate(e=>getComputedStyle(e,'::before').animationName!=='none'||getComputedStyle(e,'::after').animationName!=='none');await capture('02-target');}
    if(meta.act==='check'&&meta.phase==='challenge')await f.evaluate(()=>{
      const root=document.querySelector('#xeto-ice-akari');
      root.addEventListener('click',()=>{const r=root.querySelector('[data-act=check]').getBoundingClientRect();
        window.pilotCheckBox={left:r.left,top:r.top};window.pilotCheckAt=performance.now();},{capture:true,once:true});
    });
    const openingHelp=meta.act==='help'&&await locator.getAttribute('aria-expanded')==='false';
    if(openingHelp)await f.evaluate(()=>{
      const root=document.querySelector('#xeto-ice-akari');
      window.pilotHelpGeometry=()=>['.ak-play .ak-board','[data-act=check]','[data-act=tool]','[data-act=help]','[data-act=practice-review]'].flatMap(sel=>{
        const r=root.querySelector(sel).getBoundingClientRect();return [r.left,r.top];
      });
      root.addEventListener('click',()=>{window.pilotBeforeHelp=window.pilotHelpGeometry();},{capture:true,once:true});
    });
    const lightView=()=>f.evaluate(()=>({lit:document.querySelectorAll('.ak-cell[data-lit=true]').length,
      meter:Number(document.querySelector('.ak-bigmeter b,.ak-meter span:first-child b')?.textContent)}));
    const priorLight=(meta.intro||meta.cell&&meta.phase==='rule-light')?await lightView():null;
    await press(locator,meta.cell||meta.intro?'Space':'Enter');
    if(openingHelp){
      facts.helpDrift=await f.evaluate(()=>Math.max(...window.pilotHelpGeometry().map((n,i)=>Math.abs(n-window.pilotBeforeHelp[i]))));if(latest)assert.equal(facts.helpDrift,0);
    }
    if(meta.act==='check'&&meta.phase==='challenge'){
      facts.checkDrift=await locator.evaluate(e=>{const r=e.getBoundingClientRect(),p=window.pilotCheckBox;
        return Math.max(Math.abs(p.left-r.left),Math.abs(p.top-r.top));});if(latest)assert.equal(facts.checkDrift,0);
      facts.boardFeedback=await f.locator('.ak-checked-now [data-dark=true]').count()>0;if(latest){
        assert(facts.boardFeedback);
        facts.checkActions=await f.locator('.ak-play .ak-primary:visible').count();
        facts.namedReason=await f.locator('.ak-checked-now [data-show-reason] > .ak-reason:visible').count()===1;
        assert(facts.checkActions===1&&facts.namedReason);
      }
    }
    if(meta.intro&&!facts.introLitChange){
      await f.waitForFunction(old=>document.querySelectorAll('.ak-cell[data-lit=true]').length>old.lit&&Number(document.querySelector('.ak-bigmeter b')?.textContent)>old.meter,priorLight,{timeout:3000});
      facts.introLitChange=true;
      if(media){await f.locator('[data-act=intro-rest]').waitFor();await page.waitForTimeout(180);}
      await capture('03-first');
    }
    if(meta.act==='start')await capture('04-rule');
    const frameHeight=await f.locator('#'+roots.akari).evaluate(e=>e.getBoundingClientRect().height);
    dimensions.add(frameHeight);
    if(meta.cell&&meta.phase==='rule-light'){
      const flash=await f.locator('[data-new=true]').count();
      if(flash){const current=await lightView();if(current.lit>priorLight.lit&&current.meter>priorLight.meter){
        facts.lightSpread=true;await page.waitForTimeout(330);await capture('05-light');}}
    }
    if(meta.phase==='practice'&&meta.act==='next'){
      if(latest){
      facts.actionStyles=await f.evaluate(()=>{
        const style=selector=>getComputedStyle(document.querySelector(selector));
        const primary=style('[data-act=check]'),secondary=style('[data-act=practice-review]');
        const tool=document.querySelector('[data-act=tool][aria-pressed=true]');
        return {primaryHeight:parseFloat(primary.height),primaryBackground:primary.backgroundColor,
          secondaryBackground:secondary.backgroundColor,selectedBackground:getComputedStyle(tool).backgroundColor,
          selectedMark:getComputedStyle(tool,'::after').content.includes('✓')};
      });
      const selectedBrightness=()=>f.evaluate(()=>{
        function luminance(el){
          const layers=[];
          for(let n=el;n;n=n.parentElement)layers.push(getComputedStyle(n).backgroundColor.match(/[\d.]+/g).map(Number));
          const rgb=layers.reverse().reduce((base,[r,g,b,a=1])=>[r,g,b].map((c,i)=>c*a+base[i]*(1-a)),[255,255,255])
              .map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
          return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
        }
        const tool=pressed=>document.querySelector('[data-act=tool][aria-pressed='+pressed+']');
        return {selected:luminance(tool(true)),idle:luminance(tool(false)),outlineOnly:/rgba\(0, 0, 0, 0\)/.test(getComputedStyle(tool(false)).backgroundColor)};
      });
      facts.toolBrightness=[];
      for(let toggle=0;toggle<2;toggle++){
        const measured=await selectedBrightness();facts.toolBrightness.push(measured);
        assert(measured.selected>measured.idle&&measured.outlineOnly);await press(f.locator('[data-act=tool][aria-pressed=false]'));
      }
      const st=facts.actionStyles;assert(st.primaryHeight>=48&&st.selectedMark&&new Set([st.primaryBackground,st.secondaryBackground,st.selectedBackground]).size===3);
      if(keyboard){
        const control=f.locator('[data-act=check]');await navigateWithKeys(page,control);
        facts.focusRing=await control.evaluate(e=>({style:getComputedStyle(e).outlineStyle,offset:parseFloat(getComputedStyle(e).outlineOffset)}));
        assert(facts.focusRing.style==='dashed'&&facts.focusRing.offset>0);
      }
      }
      assert(await privateBoard());await capture('10-challenge');}
    if(meta.cell&&meta.phase==='rule-number'&&!wallSample&&await f.locator('.ak-wall[data-status=under]').count()){
      await capture('06-under');wallSample=true;await sampleWall();
    }
    if(meta.cell&&await f.locator('.ak-cell[data-conflict=true]').count()>1){
      facts.conflict=true;
      facts.stripedRay=!!await f.locator('.ak-crossing').count();
      facts.pairedShake=await f.locator('.ak-cell[data-conflict=true] .ak-bulb').evaluateAll(ns=>ns.length>=2&&ns.every(n=>getComputedStyle(n).animationName.includes('conflict-shake')));
      if(!before){
        const stripe=await f.locator('.ak-crossing').first().evaluate(e=>{
          const r=e.getBoundingClientRect(),c=e.parentElement.getBoundingClientRect();
          return e.matches('.east,.west')?r.height/c.height:r.width/c.width;
        });
        facts.stripeFraction=stripe;assert(facts.stripedRay&&facts.pairedShake);if(latest)assert(stripe>=.4);
      }await capture('08-conflict');
    }
    if(meta.phase==='practice'&&meta.cell)facts.practiceBulb=true;
    if(meta.phase==='challenge'&&meta.cell)facts.challengeBulb=true;
    if(meta.act==='check'&&meta.phase==='challenge')await f.evaluate(()=>window.pilotObservedError());
    if(meta.act==='help-next'){
      facts.helpAtBoard=!!await f.locator('.ak-stage-board > .ak-help-body').count();
      if(!before)assert(facts.helpAtBoard);await capture('12-help');
    }
    if(meta.act==='finish'){
      facts.resultIlluminated=await f.locator('.ak-board .ak-cell').evaluateAll(cells=>cells.length>0&&cells.every(c=>c.dataset.lit==='true'));
      assert(facts.resultIlluminated);
      if(latest){
        facts.exits={primary:await f.locator('[data-act=exit-result]:visible').count(),close:await page.locator('[data-guide-close]:visible').count(),topReturn:await page.locator('[data-guide-return]:visible').count()};
        assert.deepEqual(facts.exits,{primary:1,close:1,topReturn:0});
        facts.resultOrder=await f.evaluate(()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          return rect('.ak-prompt').bottom<=rect('.ak-board').top&&rect('.ak-board').bottom<=rect('[data-act=exit-result]').top&&rect('[data-act=exit-result]').bottom<=rect('[data-act=retry]').top;
        });assert(facts.resultOrder);
      }
      assert(await privateBoard());
      finalObservation=await f.evaluate(()=>window.pilotObservation);
      await capture('13-success');
    }
  }
  function wrap(locator){
    return new Proxy(locator,{get(obj,key){
      if(key==='click')return ()=>observed(obj);
      if(key==='focus')return ()=>observed(obj,true);
      if(key==='locator'||key==='first')return (...args)=>wrap(obj[key](...args));
      const v=obj[key];return typeof v==='function'?v.bind(obj):v;
    }});
  }
  const frame=new Proxy(f,{get(obj,key){if(key==='locator')return (...a)=>wrap(obj.locator(...a));const v=obj[key];return typeof v==='function'?v.bind(obj):v;}});
  // Keep the original test's fixture inputs private in memory. Only the observed action labels are recorded.
  const src=await readFile('game/browser-tests/guide-driver.mjs','utf8');
  const body=src.slice(src.indexOf('export async function solveGuide')+7,src.indexOf(" await page.locator('[data-guide-return]').waitFor()"));
  const checks={equal:assert.equal,deepEqual:(a,b)=>assert.deepEqual(structuredClone(a),structuredClone(b))};
  const solve=runInNewContext('('+body+'})',{guideFrame:async()=>frame,roots,keys,enumerateAkari,assert:checks});
  const pacedPage=new Proxy(page,{get(obj,key){if(key==='keyboard')return {press:async k=>{await pace();return page.keyboard.press(k);}};return obj[key];}});
  await solve(pacedPage,'akari',{capture:async(k,label)=>{
    if(label==='practice'){
      assert(await privateBoard());
      await capture('09-practice');
    }
    if(label==='challenge-wrong'){
      await capture('11-wrong');
      if(latest&&media){
        await f.waitForFunction(()=>!document.querySelector('.ak-checked-now'),null,{timeout:3000,polling:'raf'});
        facts.reasonElapsedMs=await f.evaluate(()=>performance.now()-window.pilotCheckAt);
        assert(facts.reasonElapsedMs>=1450&&facts.reasonElapsedMs<1950);
        assert.equal(await f.locator('.ak-reason:visible').count(),0);
      }
    }
  },checkLocked:async()=>{},resume:async()=>{}});
  const back=!latest?page.locator('[data-guide-return]'):f.locator('[data-act=exit-result]');
  if(!before){
    await page.waitForTimeout(1500);facts.resultHeld=await back.isVisible();assert(facts.resultHeld);
    facts.returnSize=await back.evaluate(b=>({height:b.getBoundingClientRect().height,width:b.getBoundingClientRect().width,focused:b===document.activeElement}));
    if(latest)assert(facts.returnSize.height>=48&&facts.returnSize.focused);
    await press(back,'Space');
  }
  await page.locator('.xeto-guide-dialog').waitFor({state:'detached'});
  assert.match(await page.locator('#preview-status').innerText(),/정답 확인 완료/);
  facts.course=await page.evaluate(()=>window.pilotGuideTotals);
  assert(facts.course&&facts.course.practiceMs>0&&facts.course.challengeMs>0);
  await capture('14-return');facts.firstTry=finalObservation;
  facts.frameHeightVariation=Math.max(...dimensions)-Math.min(...dimensions);if(latest)assert.equal(facts.frameHeightVariation,0);
}
try{
  browser=await chromium.launch({channel:'msedge',headless:true});
  const context=await browser.newContext({viewport});await context.addInitScript(observeInput);
  await context.route('**/*',route=>{const u=new URL(route.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==origin){external++;return route.abort();}return route.continue();});
  if(latest&&(process.env.G04_REVIEW_BUILD||!await access('game/checkpoints/cp23-p3/checkpoint.json').then(()=>true,()=>false))){
    await context.route(base+'**',route=>{
      const relative=new URL(route.request().url()).pathname.slice(new URL(base).pathname.length)||'index.html';
      assert(/^(index\.html|puzzles\.html|assets\/[\w.-]+)$/.test(relative));
      return route.fulfill({path:resolve(process.env.G04_REVIEW_BUILD||resolve(evidence,'build'),relative)});
    });
  }
  page=await context.newPage();page.setDefaultTimeout(12000);
  page.on('pageerror',()=>errors++);page.on('console',m=>{if(m.type()==='error')errors++;});
  if(flow==='quiz')await quiz();else await akari();
  assert.equal(errors+external,0);assert(facts.firstTry?.firstAction);
  if(stopRecording){await stopRecording();stopRecording=null;}
  await writeFile(resolve(out,flow+'-'+width+'-'+mode+'.json'),JSON.stringify({edition,flow,viewport,mode,errors,external,...facts},null,2)+'\n');
  console.log('PASS',edition,flow,width,mode);
}catch(e){
  // Playwright error call logs can contain exact locators and evidence. Keep them out of reports.
  const reason=e.name==='AssertionError'?'assertion':e.name==='TimeoutError'?'timeout':String(e.message).includes('keyboard navigation')?'keyboard navigation':String(e.message).match(/ERR_[A-Z_]+|Target closed|not a function|SyntaxError|video encoding|crossBack|결과|keyboard navigation|ReferenceError/)?.[0]||e.name;
  console.error('FAIL',edition,flow,width,mode,step,reason,String(e.stack??'').split('\n').filter(s=>s.includes('first-action-')).map(s=>s.match(/mjs:(\d+)/)?.[1]).filter(Boolean).join('/'));process.exitCode=1;
}finally{try{if(stopRecording)await stopRecording();}finally{await browser?.close();server.kill();}}
