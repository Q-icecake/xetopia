// Runs the existing physical route with the approved current quiz/guide inputs.
// Source adaptations below affect only the test driver. The checkpoint is served unchanged.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {runInNewContext} from 'node:vm';
import {chromium} from 'playwright';

const mode=process.argv[2]??'clean', old=mode==='previous', clean=mode==='clean';
const url=process.env.XETOPIA_URL;
assert(url?.includes('/checkpoints/'+(old?'cp17-r2':'cp18-r1')+'/'));
const out=process.env.XETOPIA_EVIDENCE??'docs/evidence/cp18-r1/'+mode;
await mkdir(out,{recursive:true});
function between(source,start,end,replacement){
  const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
  assert(a>=0&&b>a,'Missing test anchors '+start+' / '+end);
  return source.slice(0,a)+replacement+source.slice(b);
}
registerHooks({load(url,ctx,next){
  const result=next(url,ctx);
  if(!url.endsWith('/guide-driver.mjs'))return result;
  let s=result.source.toString();
  if(clean){
    s=between(s,"  await act('b-answer','[data-value=\"4\"]')","  await act('b-answer','[data-value=\"3\"]')","");
    s=between(s,"   await edge('PA');await act('check')","   for(const id of enumerateGrid(gc)", "   await edge('PA');\n");
    s=between(s,"   await cell('0,2');await act('check')","   for(const id of ['0,4'","   await cell('0,2');\n");
  }
  if(!old)s=between(s," await page.waitForTimeout(500);","await page.locator('.xeto-guide-dialog').waitFor({state:'detached'});","");
  return {...result,source:s};
}});
const {solveGuide,guideFrame}=await import('./guide-driver.mjs');
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({viewport:{width:960,height:600}});
const page=await context.newPage();
page.setDefaultTimeout(12000);
const failures=[],external=[],layouts=[],guides=[],times=[],outputs={},cancelledMedia=[];
let skippingMovie=false;
function recordFailed(request,failed){
  const reason=request.failure()?.errorText,asset=new URL(request.url());
  if(skippingMovie&&asset.origin===new URL(url).origin&&/\/V00-[^/]+\.mp4$/.test(asset.pathname)&&reason==='net::ERR_ABORTED'){
    cancelledMedia.push({url:asset.href,reason});return;
  }
  failed.push({url:asset.href,reason});
}
page.on('pageerror',e=>failures.push(e.message));page.on('console',m=>{if(m.type()==='error')failures.push(m.text());});
await context.route('**/*',r=>{
  const addr=new URL(r.request().url());
  if(/^https?:$/.test(addr.protocol)&&addr.origin!==new URL(url).origin){external.push(addr.href);return r.abort();}
  return r.continue();
});
await page.addInitScript(()=>{
  if(window!==window.top)return;
  sessionStorage.setItem('xetopia.film.V00.seen','1');
  window.heartObservations=[];
  for(const name of ['heart:lost','heart:gained','map:restart','puzzle:return'])window.addEventListener(name,event=>{
    const row={name,detail:event.detail,at:performance.now()};window.heartObservations.push(row);
    if(name==='heart:lost'||name==='heart:gained')requestAnimationFrame(()=>{
      const dialog=document.querySelector('dialog[open]'),boss=document.querySelector('.boss-runtime');
      const host=dialog??boss??document;
      row.frame=performance.now();row.text=(host.querySelector('.choice-feedback,.guide-hearts,.boss-hit-reason,#heart-reason')?.textContent??'').trim();
      row.animated=!!host.querySelector('.heart-lost,.heart-gained');row.visible=host.getBoundingClientRect?host.getBoundingClientRect().width>0:true;
    });
  });
  document.addEventListener('submit',e=>{if(e.target.closest('.story-quiz'))window.heartObservations.push({name:'quiz-submit',at:performance.now()});},true);
  new MutationObserver(records=>{
    for(const record of records)if(record.target.matches?.('[data-guide-return]')&&!record.target.hidden){
      if(window.heartObservations.at(-1)?.name!=='guide-result')window.heartObservations.push({name:'guide-result',at:performance.now()});
    }
  }).observe(document,{attributes:true,attributeFilter:['hidden'],subtree:true});
});
const read=()=>page.evaluate(()=>window.xetopiaInspect());
const shot=name=>page.screenshot({path:out+'/'+name+'.png'});
const trace=()=>page.evaluate(()=>window.heartObservations);
async function crossBack(){
  // Dispatch the same movement and jump keys on observed animation frames. A
  // CDP round trip between releasing left and pressing jump misses this narrow lip.
  await page.locator('#canvas-host canvas').focus();
  await page.evaluate(()=>new Promise((resolve,reject)=>{
    const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
    const start=performance.now(),hp=window.xetopiaInspect().world.player.hp;let jumped=false;
    key('keydown','KeyA');
    const frame=()=>{
      const w=window.xetopiaInspect().world;
      if(w.player.hp!==hp||performance.now()-start>7500){key('keyup','KeyA');reject(Error('용암 복귀 점프 '+JSON.stringify(w.player)));return;}
      if(!jumped&&w.player.x<=733){key('keydown','Space');key('keyup','Space');jumped=true;}
      if(jumped&&w.support==='floor1a'&&w.player.x<640){key('keyup','KeyA');resolve();return;}
      requestAnimationFrame(frame);
    };requestAnimationFrame(frame);
  }));
}
async function layout(kind,selector){
  for(const [width,height] of [[1280,800],[960,600],[390,844],[320,568]]){
    await page.setViewportSize({width,height});
    const metrics=await page.locator(selector).evaluate(el=>{
      const r=el.getBoundingClientRect(),pips=el.querySelectorAll('i'),boxes=Array.from(pips,e=>e.getBoundingClientRect());
      const parent=el.closest('header')?.getBoundingClientRect();
      const options=[...el.closest('header')?.querySelectorAll('button:not([hidden])')??[]].map(e=>e.getBoundingClientRect());
      return {count:boxes.length,visible:r.width>0&&r.height>0,inside:r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1&&(!parent||r.y>=parent.y-1&&r.bottom<=parent.bottom+1),
        overlap:boxes.some((b,i)=>i&&b.x<boxes[i-1].right-.6)||options.some(b=>r.left<b.right-1&&r.right>b.left+1&&r.top<b.bottom-1&&r.bottom>b.top+1)};
    });
    layouts.push({kind,width,height,...metrics});await shot(kind+'-'+width);
    assert(metrics.visible&&metrics.inside&&!metrics.overlap&&metrics.count===4,JSON.stringify(layouts.at(-1)));
  }
  await page.setViewportSize({width:960,height:600});
}
async function quiz(){
  if(clean)return;
  const before=await read();
  await page.locator('.story-quiz input[value="crown"]').check();
  await page.locator('.story-quiz button[type=submit]').click();
  await shot('quiz-wrong');
  if(old)return;
  assert.equal((await read()).world.player.hp,before.world.player.hp-1);
  await page.locator('.story-quiz button[type=submit]').click();
  assert.equal((await read()).world.player.hp,before.world.player.hp-1);
  assert.equal(await page.locator('.choice-feedback [role=status]').innerText(),'이미 틀린 답이야.');
  await layout('quiz','.choice-heading .heart-pips');
}
async function probe(kind){
  const s=await read(),from=s.world.player.x;
  await page.keyboard.down('d');
  try{await page.waitForFunction(x=>window.xetopiaInspect().world.player.x>x,from,{timeout:1500});}
  finally{await page.keyboard.up('d');}
  const t=await page.evaluate(()=>({now:performance.now(),log:window.heartObservations}));
  const fromEvent=t.log.findLast(e=>e.name===(kind==='quiz'?'quiz-submit':'guide-result'));
  assert(fromEvent);times.push({kind,ms:t.now-fromEvent.at});
}
async function solve(kind){
  const before=(await read()).world.player.hp;
  await solveGuide(page,kind,{fullIntro:false,capture:async(_,label)=>{
    if(label==='practice'&&!old)assert(await page.locator('.guide-hearts').isHidden());
    if(label==='challenge-wrong'){
      await shot(kind+'-wrong');if(old)return;
      assert.equal((await read()).world.player.hp,before-1);
      const f=await guideFrame(page),check=kind==='sudoku'?'b-check':'check';
      await f.locator('[data-act="'+check+'"]').click();
      assert.equal((await read()).world.player.hp,before-1);
      if(kind==='sudoku'){
        await layout('guide','.guide-hearts');
        if(before===4){
          await page.setViewportSize({width:320,height:568});
          for(const n of [0,1]){await f.locator('[data-act="b-answer"][data-value="'+n+'"]').click();await f.locator('[data-act="b-check"]').click();}
          await page.getByText('막히면 도움 버튼을 눌러 봐').waitFor();await shot('guide-third-hint');
          await f.locator('[data-act="b-answer"][data-value="4"]').click();await page.setViewportSize({width:960,height:600});
        }
      }
    }
    if(label==='result')await shot(kind+'-result');
  }});
  const s=await read();assert.equal(s[kind].results.filter(r=>r.outcome==='solved').length,1);
  if(!old)await probe(kind);
  guides.push({kind,before,after:s.world.player.hp,result:s[kind].results.at(-1)});
  if(kind==='sudoku')await shot('return');
}
const navigate=page.goto.bind(page);
let start=0,ending;
page.goto=async address=>{
  start=Date.now();const response=await navigate(address);
  await page.waitForFunction(()=>!!window.xetopiaInspect);
  if(clean&&!process.env.XETOPIA_SKIP_OPENING)await page.waitForFunction(()=>window.xetopiaInspect().film.V00.state==='ended',null,{timeout:100000});
  else{skippingMovie=true;await page.locator('[data-film-skip]').click();assert.equal((await read()).film.V00.state,'skipped');}
  await page.waitForTimeout(550);await shot('start');
  if(!clean&&!old)await layout('hud','#hearts');
  return response;
};
try{
  let source=await readFile('game/verification/experience-campaign.playwright.js','utf8');
  source=source.replace('const onFailed=r=>failed.push(r.url())','const onFailed=r=>recordFailed(r,failed)');
  source=source.replace("await move(724);await jump('a','floor1a');","await crossBack();");
  source=between(source,"    await page.locator('.story-quiz button[type=\"submit\"]').click();","    await page.locator('.story-quiz label:has(input[value=\"king-kong\"])')","    await quiz();\n");
  source=source.replace("await page.locator('dialog.sudoku[open]').waitFor();","await page.locator('dialog.xeto-guide-dialog[open]').waitFor();");
  source=between(source,"    await page.locator('[data-act=\"select\"]').click();","    assert((await state()).world.quiz.math&&(await state()).world.solvedCount===2","    await solve('sudoku');\n");
  for(const [kind,target] of [['grid','bridgeReady'],['akari','gateOpen']])source=between(source,"await page.locator('."+kind+"-dialog[open]').waitFor();","await wait(()=>window.xetopiaInspect().world."+target+");","await page.locator('.xeto-guide-dialog[open]').waitFor();await solve('"+kind+"');");
  if(!old){
    source=source.replace("await page.locator('#respawn').click();","const safeHP=(await state()).world.player.hp;await page.locator('#respawn').click();")
      .replace("quiz.riddle&&(await state()).world.player.hp===8","quiz.riddle&&(await state()).world.player.hp===safeHP")
      .replaceAll('player.hp===8','player.hp===4').replace('final.boss.p.hp===8','final.boss.p.hp===4').replace('boss.config.bossDamage===4','boss.config.bossDamage===1')
      .replace("assert((await state()).world.quiz.riddle&&","await probe('quiz');assert((await state()).world.quiz.riddle&&");
  }
  const route=runInNewContext('('+source.trim()+')',{URL,console,setTimeout,clearTimeout,quiz,solve,probe,crossBack,recordFailed});
  outputs.route=await route(page,{baseURL:url,outputDir:out});assert.equal(outputs.route.status,'passed',outputs.route.failure);
  let fight=await readFile('game/verification/experience-boss.playwright.js','utf8');
  if(clean){
    fight=between(fight,'    while((await state()).campaign.bossFailures<2){','    const start=Date.now()', '    let s=await state();\n');
    fight=fight.replace("outcome==='defeat').length===2","outcome==='defeat').length===0");
  }else{
    const hp=old?8:4;
    await page.waitForFunction(h=>window.xetopiaInspect().boss?.p.hp<h,hp,{timeout:12000});await shot('boss-hit');
    if(!old){fight=fight.replaceAll('.hp===8','.hp===4').replace('bossDamage===4','bossDamage===1').replace('timeout:20000','timeout:42000');}
  }
  fight=fight.replace("assert(await page.getByRole('heading'", "await endTime();assert(await page.getByRole('heading'");
  const endTime=async()=>{ending=Date.now()-start;outputs.events=await trace();};
  const battle=runInNewContext('('+fight.trim()+')',{console,Date,endTime});
  outputs.boss=await battle(page,{outputDir:out});assert.equal(outputs.boss.status,'passed',outputs.boss.failure);
  assert.deepEqual(external,[]);assert.deepEqual(failures,[]);
  if(!old){const fresh=await read();assert(Object.values(fresh.campaign.hearts).every(h=>!h.restarts&&!Object.keys(h.failures).length));}
  outputs.passed=true;
}catch(e){outputs.failure=String(e.stack??e);outputs.events=await trace().catch(()=>[]);await shot('failure').catch(()=>{});process.exitCode=1;}
finally{
  await writeFile(out+'/report.json',JSON.stringify({mode,url,endingMs:ending,layouts,guides,times,failures,external,cancelledMedia,...outputs},null,2));
  console.log(JSON.stringify({mode,passed:!!outputs.passed,failure:outputs.failure,ending,times}));
  await browser.close();
}
