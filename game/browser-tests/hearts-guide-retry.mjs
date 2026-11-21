// One real device across a depleted life, including its last editable board.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {solveGuide,guideFrame} from './guide-driver.mjs';
const url=process.env.XETOPIA_URL,out=process.env.XETOPIA_EVIDENCE??'docs/evidence/cp18-r1/guide-retry';
assert(url?.endsWith('/cp18-r1/'));await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge'}),page=await browser.newPage({viewport:{width:960,height:600}});
const errors=[],external=[],report={};await page.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(url).origin){external.push(u.href);return r.abort();}return r.continue();});
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.addInitScript(()=>{if(window===top)sessionStorage.setItem('xetopia.film.V00.seen','1');});
const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:14000}),state=()=>page.evaluate(()=>window.xetopiaInspect());
const shot=k=>page.screenshot({path:out+'/'+k+'.png'});
async function move(x){const right=(await state()).world.player.x<x,key=right?'d':'a';await page.keyboard.down(key);
  try{await wait(({x,right})=>{const p=window.xetopiaInspect().world.player;return right?p.x>=x:p.x<=x;},{x,right});}finally{await page.keyboard.up(key);}}
async function leap(dir,support){if(dir)await page.keyboard.down(dir);await page.keyboard.press('Space');
  try{await wait(id=>window.xetopiaInspect().world.support===id,support);}finally{if(dir)await page.keyboard.up(dir);}}
async function device(){
  await move(600);await leap('d','floor1b');await move(848);
  // Keep left held while jumping at the lip, without a stop-and-resume round trip.
  await page.keyboard.down('a');try{await wait(()=>window.xetopiaInspect().world.player.x<=735);await page.keyboard.press('Space');await wait(()=>window.xetopiaInspect().world.support==='floor1a');}finally{await page.keyboard.up('a');}
  await move(500);await leap(null,'stair');await leap('a','floor2');await move(286);await move(90);
  await wait(()=>{const w=window.xetopiaInspect().world;return w.lift.state==='top'&&w.support==='lift';});
  if(!(await state()).world.quiz.riddle){
    await move(386);await page.keyboard.press('e');await page.locator('input[value="king-kong"]').check();await page.locator('.story-quiz button[type=submit]').click();
    await page.locator('.story-quiz').waitFor({state:'detached'});
  }
  await move(846);await page.keyboard.down('w');try{await wait(()=>window.xetopiaInspect().world.player.y===260);}finally{await page.keyboard.up('w');}
  for(const x of [580,475,370,265]){await move(x);for(let i=0;i<2;i++){await page.keyboard.press('f');await page.waitForTimeout(390);}}
  await move(100);await move(80);await leap(null,'upper-step1');await leap(null,'upper-step2');await leap('d','upper');
  await page.keyboard.down('d');try{await wait(()=>window.xetopiaInspect().world.stone.x===672);}finally{await page.keyboard.up('d');}
  await leap('d','stone');await leap('d','ledge');await move(812);await page.keyboard.press('e');await page.locator('.xeto-guide-dialog[open]').waitFor();
}
try{
  await page.goto(url);await page.locator('[data-film-skip]').click();await device();assert.equal((await state()).world.player.hp,4);
  const end=Symbol();
  try{await solveGuide(page,'sudoku',{fullIntro:false,capture:async(_,label)=>{
    if(label!=='challenge-wrong')return;
    const f=await guideFrame(page);
    for(const n of [0,1,6]){await f.locator('[data-act="b-answer"][data-value="'+n+'"]').click();await f.locator('[data-act="b-check"]').click();}
    const empty=await state();assert.equal(empty.world.player.hp,0);assert(empty.sudoku.mounted);
    await page.keyboard.press('Escape');await page.keyboard.press('d');assert((await state()).sudoku.mounted);
    await page.locator('#heart-restart[data-phase=dark]:visible').waitFor();await shot('guide-zero');
    await page.locator('#heart-restart').waitFor({state:'hidden'});throw end;
  }});}catch(error){if(error!==end)throw error;}
  const reset=await state(),saved=reset.sudoku.snapshot;
  assert.equal(reset.world.player.hp,4);assert.equal(reset.world.player.x,70);assert(reset.world.quiz.riddle&&!reset.world.quiz.math);
  assert.deepEqual(reset.world.keys,{key1:false,key2:false});assert.equal(saved.widget.privateContent.gyaruSudokuGuideV3.bridge[2].answer,6);
  assert(saved.practiceEvidence);assert.deepEqual(reset.sudoku.results,[]);await device();
  const f=await guideFrame(page);await f.locator('[data-phase=challenge]').waitFor();
  const restored=await f.evaluate(()=>window.openai.widgetState.privateContent.gyaruSudokuGuideV3);assert.equal(restored.bridge[2].answer,6);
  await f.locator('[data-act=b-check]').click();assert.equal((await state()).world.player.hp,4);
  await f.locator('[data-act=b-answer][data-value="3"]').click();await f.locator('[data-act=b-check]').click();
  const start=await page.evaluate(()=>performance.now());await f.locator('[data-act=challenge-finish]').click();await page.locator('[data-guide-return]').click();
  await page.locator('.xeto-guide-dialog').waitFor({state:'detached'});report.manualReturnMs=await page.evaluate(()=>performance.now())-start;
  const final=await state();assert(final.world.quiz.math&&final.world.quiz.riddle);assert.equal(final.sudoku.results.length,1);assert(report.manualReturnMs<800);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);Object.assign(report,{passed:true,restoredAnswer:restored.bridge[2].answer,practiceEvidence:saved.practiceEvidence,chargedBoards:saved.chargedBoards.length,verified:final.sudoku.results[0].outcome});
}catch(e){report.failure=String(e.stack??e);report.state=await state().catch(()=>null);await shot('failure').catch(()=>{});process.exitCode=1;}
finally{await writeFile(out+'/report.json',JSON.stringify({url,errors,external,...report},null,2));console.log(JSON.stringify({passed:report.passed,failure:report.failure,manualReturnMs:report.manualReturnMs}));await browser.close();}
