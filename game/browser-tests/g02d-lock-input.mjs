import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright';

const url=new URL('/checkpoints/cp21-r1/',process.env.XETOPIA_ORIGIN??'http://127.0.0.1:5173');
assert.equal(url.hostname,'127.0.0.1');
const out='docs/evidence/cp21-r1/browser/lock-input';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge'});
const page=await browser.newPage({viewport:{width:960,height:600}});
page.setDefaultTimeout(10000);
const errors=[],result={};page.on('pageerror',error=>errors.push(String(error)));
const state=()=>page.evaluate(()=>window.xetopiaInspect().world);
async function move(target){
  const right=(await state()).player.x<target,code=right?'d':'a';
  await page.keyboard.down(code);
  try{await page.waitForFunction(([x,right])=>right?window.xetopiaInspect().world.player.x>=x:window.xetopiaInspect().world.player.x<=x,[target,right]);}
  finally{await page.keyboard.up(code);}
}
async function jump(key,support){
  if(key)await page.keyboard.down(key);
  try{await page.keyboard.press('Space');await page.waitForFunction(id=>window.xetopiaInspect().world.support===id,support);}
  finally{if(key)await page.keyboard.up(key);}
}
try{
  await page.addInitScript(()=>sessionStorage.setItem('xetopia.film.V00.seen','1'));
  await page.goto(url.href);await page.locator('[data-film-skip]').click();await page.locator('#canvas-host canvas').focus();
  await move(500);await jump(null,'stair');await jump('a','floor2');await move(286);await move(90);
  await page.waitForFunction(()=>{const w=window.xetopiaInspect().world;return w.lift.state==='top'&&w.support==='lift';});
  await move(386);assert.equal((await state()).keys.key1,false);await page.keyboard.press('e');
  const lock=page.locator('.world-lock[data-slot=key1]');
  result.missing={message:await page.locator('#world-message').innerText(),state:await lock.getAttribute('data-state'),
    shake:await lock.evaluate(el=>el.getAnimations().some(a=>a.effect.getKeyframes().some(frame=>Number.parseFloat(frame.translate)===-5))),
    dialogs:await page.locator('dialog[open]').count()};
  assert.equal(result.missing.message,'첫 번째 열쇠가 필요해.');assert.equal(result.missing.state,'locked');assert(result.missing.shake);assert.equal(result.missing.dialogs,0);
  await page.screenshot({path:join(out,'missing-key.png')});

  await page.goto(url.href+'?inspectStage=ice');await page.locator('#canvas-host canvas').focus();
  await move(710);assert((await state()).keys.key1);await move(850);
  for(const foot of [506,464,422]){
    await page.keyboard.press('Space');
    await page.waitForFunction(y=>{const p=window.xetopiaInspect().world.player;return p.grounded&&p.y+40===y;},foot);
  }
  await page.keyboard.press('Space');await move(818);
  await page.waitForFunction(()=>{const w=window.xetopiaInspect().world;return w.player.grounded&&w.floor===2;});
  await move(336);assert.equal((await state()).nearby,'first');
  await page.keyboard.press('e');await page.locator('.world-lock[data-state=opening]').waitFor();
  await page.keyboard.press('Escape');await page.waitForTimeout(650);
  assert.equal((await state()).mode,'paused');assert.equal(await page.locator('dialog[open]').count(),0);
  assert.equal(await lock.getAttribute('data-state'),'ready');result.cancelledByPause=true;
  await page.locator('#resume').click();await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});await page.locator('#canvas-host canvas').focus();
  await page.screenshot({path:join(out,'mobile-ready.png')});
  // A bubbling observer runs after the game's listener, still in the original input turn.
  await page.evaluate(()=>window.addEventListener('keydown',e=>{
    if(e.code==='KeyE')window.g02dImmediate={
      mode:window.xetopiaInspect().world.mode,dialog:!!document.querySelector('dialog[open]'),
      flights:document.querySelectorAll('.flying-key').length,owned:window.xetopiaInspect().world.keys.key1,
      used:document.querySelector('#inventory [data-slot=key1]').textContent,
    };
  },{once:true}));
  await page.keyboard.press('e');result.reduced=await page.evaluate(()=>window.g02dImmediate);
  assert.equal(result.reduced.mode,'puzzle');assert(result.reduced.dialog&&result.reduced.owned);
  assert.equal(result.reduced.flights,0);assert.match(result.reduced.used,/사용함/);
  await page.keyboard.press('Escape');assert.equal((await state()).solvedCount,0);assert.equal(await lock.getAttribute('data-state'),'open');
  // Repeat only the horror chest in the built-in stage review. Keep the original first-paint capture.
  await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:960,height:600});
  await page.goto(url.href+'?inspectStage=horror');await page.locator('#canvas-host canvas').focus();
  await move(140);await page.waitForFunction(()=>{const r=window.xetopiaInspect().world.raft;return r.x<175&&r.dir===1;});
  await move(230);await page.waitForFunction(()=>window.xetopiaInspect().world.raft.x>=275);
  await move(348);await jump('d','lift');await move(460);await jump('d','raft2');
  await page.waitForFunction(()=>window.xetopiaInspect().world.raft2.x>=590);await move(738);
  await move(850);await jump(null,'stair1');await jump(null,'stair2');await jump(null,'floor2');await move(840);
  await page.keyboard.press('e');const quiz=page.locator('.story-quiz[open]');await quiz.waitFor();
  await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('horror-backdrop')&&r.responseEnd>0));
  await page.evaluate(async()=>{
    const asset=performance.getEntriesByType('resource').find(r=>r.name.includes('horror-backdrop'));
    const img=new Image();img.src=asset.name;await img.decode();await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  assert.equal(await quiz.locator('input:checked').count(),0);
  await page.screenshot({path:join(out,'horror-open-complete.png')});
  await quiz.locator('input[type=radio]').first().check();assert.equal(await quiz.locator('input:checked').count(),1);
  await page.screenshot({path:join(out,'horror-selected-complete.png')});
  result.horrorCapture={viewport:page.viewportSize(),stage:(await state()).stageId,solved:(await state()).solvedCount,
    backdropDecoded:true,source:url.href+'?inspectStage=horror'};
  assert.deepEqual(errors,[]);result.passed=true;
}catch(e){result.failure=String(e.stack??e);process.exitCode=1;await page.screenshot({path:join(out,'failure.png')});}
finally{await writeFile(join(out,'report.json'),JSON.stringify({...result,errors},null,2)+'\n');console.log(JSON.stringify(result));await browser.close();}
