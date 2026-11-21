import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {chromium} from 'playwright';

const url=process.env.XETOPIA_URL,old=url?.includes('cp17-r2'),out=process.env.XETOPIA_EVIDENCE??'docs/evidence/cp18-r1/restart';
assert(url?.includes('/checkpoints/'));await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge'});
const page=await browser.newPage({viewport:{width:960,height:600}});
const errors=[],external=[],events=[],summary={hazardRestartMs:[]};page.setDefaultTimeout(14000);
await page.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(url).origin){external.push(u.href);return r.abort();}return r.continue();});
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{
  if(window!==top)return;
  sessionStorage.setItem('xetopia.film.V00.seen','1');
  window.probes=[];
  for(const name of ['heart:lost','map:restart'])addEventListener(name,event=>{
    const entry={name,at:performance.now(),detail:event.detail};window.probes.push(entry);
    requestAnimationFrame(()=>{
      entry.visibleAt=performance.now();
      const host=document.querySelector('dialog[open]')??document;
      entry.broken=!!host.querySelector('.heart-lost');entry.text=host.querySelector('.choice-bubble,#heart-reason')?.textContent;
    });
  });
});
const state=()=>page.evaluate(()=>window.xetopiaInspect());
const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:20000});
const shot=name=>page.screenshot({path:out+'/'+name+'.png'});
const move=async x=>{const right=(await state()).world.player.x<x,key=right?'d':'a';await page.keyboard.down(key);
  try{await wait(({x,right})=>{const p=window.xetopiaInspect().world.player;return right?p.x>=x:p.x<=x;},{x,right});}finally{await page.keyboard.up(key);}};
const jump=async (dir,landing)=>{if(dir)await page.keyboard.down(dir);await page.keyboard.press('Space');
  try{await wait(id=>window.xetopiaInspect().world.support===id,landing);}finally{if(dir)await page.keyboard.up(dir);}};
async function open(suffix=''){
  await page.goto(url+suffix);await wait(()=>!!window.xetopiaInspect);
  if(!suffix)await page.locator('[data-film-skip]').click();await page.waitForTimeout(550);
}
async function quizAtZero(){
  await open('?inspectStage=horror');
  // Existing segment entry uses the same model, locks and chests. Walk its full route to floor four.
  const source=await readFile('game/verification/experience-campaign.playwright.js','utf8');
  const a=source.indexOf('    await move(140);'),b=source.indexOf("await shot('horror-ladder');",a);assert(a>0&&b>a);
  await runInNewContext('(async()=>{'+source.slice(a,b)+'})()',{page,move,jump,wait,assert,state,shot});
  for(const [i,x] of [[2,744],[1,672],[0,600]]){
    await move(x+28);
    await wait(i=>{const a=window.xetopiaInspect().world.elapsedMs/700-i*1.6;return Math.sin(a)<-.82&&Math.cos(a)<0;},i);
    await move(x-32);
  }
  await move(345);await page.keyboard.press('e');await page.locator('dialog.story-quiz[open]').waitFor();
  const initial=(await state()).world;assert(initial.quiz.first&&initial.keys.key1&&initial.keys.key2);
  assert.equal(initial.player.hp,old?8:4);
  await page.setViewportSize({width:320,height:568});const submit=page.locator('.story-quiz button[type=submit]');
  for(const [i,id] of ['two-five','one-two','three-two','two-five'].entries()){
    if(i===3){await page.keyboard.press('Escape');await page.keyboard.press('e');await page.locator('dialog.story-quiz[open]').waitFor();}
    await page.locator('input[value="'+id+'"]').check();await submit.click();
    assert.equal((await state()).world.player.hp,old?8:3-i);
    if(i===0)await shot('quiz-wrong-320');
    if(i===2&&!old){await page.locator('.choice-hint').waitFor();await shot('quiz-third-hint-320');}
  }
  await shot('last-heart-320');
  if(old){await shot('restart-middle');await page.keyboard.press('Escape');await shot('restart-after');return;}
  await page.locator('#heart-restart[data-phase="dark"]:visible').waitFor();
  summary.zeroLine=await page.locator('#heart-restart strong').innerText();assert.match(summary.zeroLine,/퀴즈 오답.*맵 처음부터/);
  await shot('restart-middle');
  await page.locator('#heart-restart').waitFor({state:'hidden'});
  const after=(await state()).world;assert.deepEqual(after.keys,{key1:false,key2:false});
  assert.equal(after.floor,1);assert.equal(after.player.x,56);assert.equal(after.player.y,518);assert(after.quiz.first&&!after.quiz.second&&after.bridge);
  assert.equal(after.player.hp,4);assert(after.enemies.every(e=>e.hp===3));await shot('restart-after');
  await page.keyboard.down('d');await wait(()=>window.xetopiaInspect().world.player.x>56);await page.keyboard.up('d');
  const end=await page.evaluate(()=>({now:performance.now(),log:window.probes}));
  const zero=end.log.findLast(e=>e.name==='heart:lost'&&e.detail.hp===0);
  summary.quizRestartMs=end.now-zero.at;summary.quizRestart={initial,after};events.push(...end.log);
  assert(summary.quizRestartMs<=3000);
}
async function identicalHazard(){
  await page.setViewportSize({width:960,height:600});await open();
  for(let cycle=0;cycle<3;cycle++){
    for(let i=0;i<4;i++){
      const hp=(await state()).world.player.hp;await page.keyboard.down('d');
      if(i===3&&cycle===0){await page.locator('#heart-warning:visible').waitFor();await shot('hazard-warning');}
      try{await wait(h=>window.xetopiaInspect().world.player.hp<h,hp);}finally{await page.keyboard.up('d');}
      if(cycle===0&&i===0){assert.equal(await page.locator('#heart-reason').textContent(),'용암 −1');await shot('lava-hit');}
      if(i===3){
        await page.locator('#heart-restart[data-phase="dark"]:visible').waitFor();await page.locator('#heart-restart').waitFor({state:'hidden'});
        assert.equal((await state()).campaign.hearts.gyaru.restarts,cycle+1);
        await page.keyboard.down('d');await wait(()=>window.xetopiaInspect().world.player.x>70);await page.keyboard.up('d');
        summary.hazardRestartMs.push(await page.evaluate(()=>performance.now()-window.probes.findLast(e=>e.name==='heart:lost'&&e.detail.hp===0).at));
        assert(summary.hazardRestartMs.at(-1)<=3000);
      }
    }
  }
  await page.setViewportSize({width:320,height:568});await page.locator('#heart-recap:visible').waitFor();
  assert.match(await page.locator('#heart-recap').innerText(),/용암/);assert(await page.locator('#heart-marker').isVisible());
  await shot('third-restart-320');await page.keyboard.down('d');await wait(()=>window.xetopiaInspect().world.player.x>70);await page.keyboard.up('d');
  summary.thirdRestart=(await state()).campaign.hearts.gyaru;events.push(...await page.evaluate(()=>window.probes));
}
try{await quizAtZero();if(!old)await identicalHazard();assert.deepEqual(errors,[]);assert.deepEqual(external,[]);summary.passed=true;}
catch(e){summary.failure=String(e.stack??e);summary.state=await state().catch(()=>null);await shot('failure').catch(()=>{});process.exitCode=1;}
finally{await writeFile(out+'/report.json',JSON.stringify({url,old,errors,external,events,...summary},null,2));console.log(JSON.stringify({passed:!!summary.passed,failure:summary.failure,quizRestartMs:summary.quizRestartMs}));await browser.close();}
