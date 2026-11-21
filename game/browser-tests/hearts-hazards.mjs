import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {chromium} from 'playwright';
const url=process.env.XETOPIA_URL,out=process.env.XETOPIA_EVIDENCE??'docs/evidence/cp18-r1/hazards';
assert(url?.endsWith('/cp18-r1/'));await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge'}),page=await browser.newPage({viewport:{width:960,height:600}});
const events=[],errors=[],external=[],report={};
await page.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(url).origin){external.push(u.href);return r.abort();}return r.continue();});
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{
  if(window!==top)return;
  sessionStorage.setItem('xetopia.film.V00.seen','1');window.hits=[];
  addEventListener('heart:lost',e=>{
    const row={cause:e.detail.site?.cause,at:performance.now()};window.hits.push(row);
    requestAnimationFrame(()=>{
      const host=document.querySelector('dialog[open]')??document;
      row.frame=performance.now();row.text=host.querySelector('.choice-bubble,#heart-reason')?.textContent;
      row.broken=!!host.querySelector('.heart-lost');
    });
  });
});
const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:15000});
const state=()=>page.evaluate(()=>window.xetopiaInspect()),shot=k=>page.screenshot({path:out+'/'+k+'.png'});
async function open(stage){
  await page.goto(url+(stage?'?inspectStage='+stage:''));await wait(()=>!!window.xetopiaInspect);
  if(!stage)await page.locator('[data-film-skip]').click();
}
async function move(x){const right=(await state()).world.player.x<x,key=right?'d':'a';await page.keyboard.down(key);try{
  await wait(({right,x})=>{const p=window.xetopiaInspect().world.player;return right?p.x>=x:p.x<=x;},{right,x});
}finally{await page.keyboard.up(key);}}
async function jump(dir,support){if(dir)await page.keyboard.down(dir);await page.keyboard.press('Space');try{
  await wait(id=>window.xetopiaInspect().world.support===id,support);
}finally{if(dir)await page.keyboard.up(dir);}}
async function hit(cause){await wait(c=>window.hits.some(e=>e.cause===c&&e.frame!==undefined),cause);}
const collect=async()=>events.push(...await page.evaluate(()=>window.hits));
async function fallBelowFloor(){
  await open('horror');
  const route=await readFile('game/verification/experience-campaign.playwright.js','utf8');
  const a=route.indexOf('    await move(140);'),b=route.indexOf('    await move(850);',a);assert(a>0&&b>a);
  await runInNewContext('(async()=>{'+route.slice(a,b)+'})()',{page,move,jump,wait,state,assert,shot});
  assert((await state()).world.keys.key1);
  // The right safe point is close to the lava. During its normal protection
  // window it is possible to walk under the right platform and fall below it.
  await wait(()=>{const r=window.xetopiaInspect().world.raft2;return r.x<526&&r.dir===-1;});
  await page.keyboard.press('Escape');await page.locator('#respawn').click();
  await move(649);await wait(()=>window.xetopiaInspect().world.player.y>592);
  await page.keyboard.down('d');try{await hit('fall');}finally{await page.keyboard.up('d');}
  await shot('fall-hit');await collect();assert.equal((await state()).world.player.hp,3);
}
try{
  if(process.argv[2]==='fall'){await fallBelowFloor();}
  else{
  await open();await move(600);await jump('d','floor1b');await move(848);
  await page.keyboard.down('a');
  try{await hit('lava');await wait(()=>window.xetopiaInspect().world.player.x<=686);}finally{await page.keyboard.up('a');}
  await wait(()=>window.hits.length>=2&&window.hits[1].frame!==undefined);
  report.fallBoundaryObserved=await page.evaluate(()=>window.hits.some(e=>e.cause==='fall'));
  await shot(report.fallBoundaryObserved?'fall':'lava-again');await collect();
  await open('island');await move(290);await wait(()=>{const l=window.xetopiaInspect().world.log;return l.x>480&&l.dir===1;});
  await page.keyboard.down('d');try{await hit('water');}finally{await page.keyboard.up('d');}await shot('water');await collect();
  await open('horror');
  const route=await readFile('game/verification/experience-campaign.playwright.js','utf8');
  const start=route.indexOf('    await move(140);'),end=route.indexOf('    for(const x of [365,575])',start);
  assert(start>0&&end>start);
  let segment=route.slice(start,end).replace("await page.locator('input[value=\"one\"]').check();","await quizCheck();await page.locator('input[value=\"one\"]').check();");
  async function quizCheck(){
    await page.setViewportSize({width:320,height:568});
    await page.locator('input[value="three"]').check();
    await page.locator('.story-quiz button[type=submit]').click();await hit('quiz');
    await page.locator('input[value="five"]').check();
    report.retryMs=await page.evaluate(()=>performance.now()-window.hits.find(e=>e.cause==='quiz').at);
    assert(report.retryMs<=2000);await page.locator('.story-quiz button[type=submit]').click();
    const bubble=page.locator('.choice-bubble[role=status]');await bubble.scrollIntoViewIfNeeded();await page.waitForTimeout(200);
    report.mobile=await bubble.evaluate(el=>{
      const range=document.createRange();range.selectNodeContents(el);const rects=Array.from(range.getClientRects());
      const header=el.closest('dialog').querySelector('.heart-pips').getBoundingClientRect();
      return {lines:rects.length,inside:rects.every(b=>b.left>=0&&b.right<=innerWidth+1),headerVisible:header.top>=0&&header.bottom<=innerHeight};
    });
    assert.deepEqual(report.mobile,{lines:1,inside:true,headerVisible:true});await shot('quiz-line-320');
    await page.setViewportSize({width:960,height:600});
  }
  await runInNewContext('(async()=>{'+segment+'})()',{page,move,jump,wait,state,assert,shot,quizCheck});
  await move(435);await hit('bat');await shot('bat-hit');await move(650);await hit('ghost');await shot('ghost-hit');await collect();
  // Use the same fourth-floor entrance on a fresh route so an earlier hit cannot hide a spike contact.
  await open('horror');const ladder=route.indexOf("await shot('horror-ladder');",end);
  segment=route.slice(start,ladder);await runInNewContext('(async()=>{'+segment+'})()',{page,move,jump,wait,state,assert,shot});
  await move(744);await hit('spike');await shot('spike-hit');await collect();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);report.passed=true;
}catch(e){report.failure=String(e.stack??e);report.state=await state().catch(()=>null);await collect().catch(()=>{});await shot('failure').catch(()=>{});process.exitCode=1;}
finally{await writeFile(out+'/report.json',JSON.stringify({url,events,errors,external,...report},null,2));console.log(JSON.stringify({passed:report.passed,failure:report.failure,mobile:report.mobile,retryMs:report.retryMs}));await browser.close();}
