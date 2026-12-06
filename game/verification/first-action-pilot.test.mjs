import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import {guideReturnTimer} from '../minigames/guide-contract.mjs';

const {chromium}=createRequire(new URL('../browser-tests/package.json',import.meta.url))('playwright');
let server,browser,origin;
before(async()=>{
  const scratch=resolve('docs/evidence/cp23-p3/work');await mkdir(scratch,{recursive:true});
  process.env.TEMP=scratch;process.env.TMP=scratch;
  server=spawn(process.execPath,['game/server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','ignore'],windowsHide:true});
  origin=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  browser=await chromium.launch({channel:'msedge'});
});
after(async()=>{try{await browser?.close();}finally{server?.kill();}});

async function mountedQuiz(){
  const page=await browser.newPage({reducedMotion:'reduce'});
  await page.route(origin+'/probe',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><style>dialog{opacity:0}</style><main></main>'}));
  await page.goto(origin+'/probe');
  await page.evaluate(async()=>{
    const {mountChoice,GYARU_RIDDLE:p,validateChoiceResult}=await import('/minigames/choice.mjs');
    const context={stageId:'gyaru',slotId:'test-slot',attemptId:crypto.randomUUID()};
    let calls=0,validated=false,losses=0;
    const info=()=>({hp:4-losses,max:4,failures:losses,hintAfter:3});
    const handle=mountChoice(document.querySelector('main'),{...context,puzzle:p,hearts:{read:info,wrong:()=>{losses++;return info();}}},result=>{
      calls++;validated=result.outcome==='solved'&&validateChoiceResult(p,context,result);
    });
    const submit=()=>document.querySelector('form').requestSubmit();
    window.pick=correct=>{
      const radio=[...document.querySelectorAll('input[type=radio]')].find(r=>(r.value===p.answer)===correct);
      radio.click();submit();
    };
    window.proof=()=>({calls,validated,losses});
    window.teardown=()=>handle.destroy();
  });
  return page;
}
for(const method of ['next','Enter','Space','Escape','close','burst']){
  test('verified completion delivered once via '+method,async()=>{
    const p=await mountedQuiz();
    try{
      await p.evaluate(()=>window.pick(true));
      const next=p.locator('[data-choice-act=next]');await next.waitFor();
      if(method==='next')await next.click();
      else if(method==='close')await p.locator('[data-choice-act=close]').click();
      else if(method==='burst')await p.evaluate(()=>{
        const dialog=document.querySelector('dialog'),next=dialog.querySelector('[data-choice-act=next]');
        dialog.dispatchEvent(new Event('cancel',{cancelable:true}));next.click();next.click();
        dialog.querySelector('[data-choice-act=close]').click();
      });
      else await p.keyboard.press(method);
      await p.waitForFunction(()=>window.proof().calls>0);
      await p.evaluate(()=>{document.querySelector('[data-choice-act=close]').click();window.teardown();});
      assert.deepEqual(await p.evaluate(()=>window.proof()),{calls:1,validated:true,losses:0});
    }finally{await p.close();}
  });
}
test('Escape during the moving result cancels the pending focus callback and still completes once',async()=>{
  const p=await mountedQuiz();
  try{
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.evaluate(()=>window.pick(true));
    assert.ok(await p.locator('[data-choice-act=next]').evaluate(b=>!b.hidden&&b.disabled));
    await p.keyboard.press('Escape');
    await p.evaluate(()=>{document.querySelector('[data-choice-act=close]').click();window.teardown();});
    await p.waitForTimeout(1250);
    assert.deepEqual(await p.evaluate(()=>window.proof()),{calls:1,validated:true,losses:0});
  }finally{await p.close();}
});
test('same wrong, repeat and correct outcomes as the baseline played at the real chest',async()=>{
  const baseline=JSON.parse(await readFile('docs/evidence/cp23-p3/before/quiz-960-pointer.json','utf8'));
  const pilot=JSON.parse(await readFile('docs/evidence/cp23-p3/after/quiz-960-pointer.json','utf8'));
  const p=await mountedQuiz();
  try{
    await p.evaluate(()=>window.pick(false));
    const first=await p.evaluate(()=>window.proof().losses);
    await p.evaluate(()=>window.pick(false));
    const repeat=await p.evaluate(()=>window.proof().losses);
    await p.evaluate(()=>window.pick(true));await p.locator('[data-choice-act=next]').click();
    const result=await p.evaluate(()=>window.proof());
    assert.ok(baseline.noPreselection&&baseline.wrongShown&&baseline.correctShown);
    assert.ok(baseline.campaignValidated&&pilot.campaignValidated);
    assert.equal(pilot.solvedHeartDelta,baseline.solvedHeartDelta);
    assert.equal(-first,baseline.wrongHeartDelta);assert.equal(first-repeat,baseline.repeatHeartDelta);
    assert.equal(result.losses,repeat);assert.ok(result.validated&&result.calls===1);
  }finally{await p.close();}
});
test('default guide return schedules once at 800 ms and manual return never arms a callback',()=>{
  for(const automatic of [undefined,false]){
    let scheduled=[],calls=0;
    const session={solved:true,resultVisible:false,finish(){calls++;}};
    const timer=guideReturnTimer(session,(fn,ms)=>{scheduled.push({fn,ms});return scheduled.length;},()=>{},automatic);
    timer.refresh();assert.equal(scheduled.length,0);
    session.resultVisible=true;timer.refresh();timer.refresh();
    if(automatic===false)assert.equal(scheduled.length,0);
    else {assert.equal(scheduled.length,1);assert.equal(scheduled[0].ms,800);scheduled[0].fn();assert.equal(calls,1);}
    timer.stop();
  }
});

test('sealed first chest supports skipping the crown and connects feedback to the chosen control',async()=>{
  const page=await browser.newPage({viewport:{width:960,height:600},reducedMotion:'no-preference'});
  try{
    await page.goto(origin+'/checkpoints/cp23-p3/?firstAction=gyaru');
    const dialog=page.locator('.story-quiz[open]');
    await dialog.waitFor();
    const metrics=await dialog.evaluate(async el=>{
      const {GYARU_RIDDLE:p}=await import('/minigames/choice.mjs');
      const pick=correct=>[...el.querySelectorAll('input[type=radio]')].find(r=>(r.value===p.answer)===correct).click();
      const submit=()=>el.querySelector('form').requestSubmit();
      const luminance=color=>{
        const [r,g,b]=color.match(/\d+(?:\.\d+)?/g).slice(0,3).map(v=>{
          const s=Number(v)/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;
        });
        return .2126*r+.7152*g+.0722*b;
      };
      const arrivalError=(effect,target,time)=>{
        const motion=effect.getAnimations()[0];motion.pause();motion.currentTime=time;
        const a=effect.getBoundingClientRect(),b=target.getBoundingClientRect();
        return Math.hypot(a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2);
      };
      const crownStyle=getComputedStyle(el.querySelector('.king-toy'));
      const out={crownPeriod:crownStyle.animationDuration,crownCycles:crownStyle.animationIterationCount,
        hand:getComputedStyle(el.querySelector('.king-toy'),'::after').content.includes('☞')};
      pick(false);submit();
      const feedback=getComputedStyle(el.querySelector('.choice-feedback .choice-bubble'));
      const bg=luminance(feedback.backgroundColor),fg=luminance(feedback.color);
      out.contrast=(Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05);
      out.opaque=feedback.backgroundColor.startsWith('rgb(');
      out.heartArrivalErrorPx=arrivalError(el.querySelector('.choice-heart-trail'),el.querySelector('.heart-lost'),599.9);
      // Choose a different option immediately. An old wrong-choice timeout must not clear it.
      pick(true);await new Promise(done=>setTimeout(done,820));
      out.selectionSurvived=!!el.querySelector('input:checked');submit();
      const note=el.querySelector('.choice-sound-trail'),crown=el.querySelector('.king-toy span');
      out.noteCrownRatio=note.offsetWidth/crown.getBoundingClientRect().width;
      out.noteArrivalErrorPx=arrivalError(note,el.querySelector('label.correct'),960);
      out.nextReserved=el.querySelector('[data-choice-act=next]').disabled;
      return out;
    });
    assert(metrics.hand&&metrics.crownPeriod==='1.2s'&&Number(metrics.crownCycles)>=2);
    assert(metrics.contrast>=4.5&&metrics.opaque&&metrics.selectionSurvived&&metrics.nextReserved);
    assert(metrics.noteCrownRatio>=.6&&metrics.noteArrivalErrorPx<2&&metrics.heartArrivalErrorPx<2);
    await writeFile(resolve('docs/evidence/cp23-p3/presentation-metrics.json'),JSON.stringify(metrics,null,2)+'\n');
  }finally{await page.close();}
});
test('identical Akari evaluations in the sealed baseline and current confirmed fragment',async()=>{
  const p=await browser.newPage();
  try{
    await p.goto(origin+'/checkpoints/cp22-r2/puzzles.html?puzzle=akari');
    await p.frameLocator('.xeto-guide-frame').locator('#xeto-ice-akari').waitFor();
    assert.ok(await p.evaluate(async()=>{
      const old=document.querySelector('.xeto-guide-frame').contentWindow.AkariCore;
      const other=document.createElement('iframe');other.hidden=true;
      other.src='/minigames/guides/akari/run-latest.html?session=pilot-test';
      const ready=new Promise(r=>other.onload=r);document.body.append(other);await ready;
      try{
        const current=other.contentWindow.AkariCore;
        if(Object.keys(old).some(k=>String(old[k])!==String(current[k])))return false;
        // Exhaustively compare every bulb subset of a generated small board, including blocked rays.
        const board=Array.from({length:3},(_,r)=>Array.from({length:3},(_,c)=>r===c?(c===1?1:'#'):'.'));
        const whites=old.cells(board).filter(p=>p.kind==='white').map(p=>p.key);
        if(!whites.length)return false;
        for(let mask=0;mask<2**whites.length;mask++){
          const bulbs=whites.filter((_,i)=>mask&(1<<i));
          if(JSON.stringify(old.check(board,bulbs))!==JSON.stringify(current.check(board,bulbs)))return false;
        }
        return true;
      }finally{other.remove();}
    }));
  }finally{await p.close();}
});
