import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {evidence,localBrowser} from './film-local.mjs';

const run=await localBrowser({args:['--autoplay-policy=document-user-activation-required']});
const page=await run.page();
const report={browser:run.browser.version(),checkpoint:run.checkpoint};
let phase='policy';
try{
  await page.addInitScript(()=>{
    const original=HTMLMediaElement.prototype.play;
    window.i03Denied=0;
    HTMLMediaElement.prototype.play=function(){
      return original.call(this).catch(e=>{if(e.name==='NotAllowedError')window.i03Denied++;throw e;});
    };
  });
  await page.goto(run.url);
  const play=page.locator('[data-film-play]'), video=page.locator('#opening video');
  await play.waitFor();assert.ok(await page.evaluate(()=>window.i03Denied>0));
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#opening[open]').isVisible());
  assert.ok(await page.locator('[data-film-skip]').isHidden());
  await play.click();
  await page.waitForFunction(()=>{const v=document.querySelector('#opening video');
    return !v.paused&&!v.muted&&v.volume>0&&v.currentTime>0&&v.webkitAudioDecodedByteCount>0;});
  await video.evaluate(v=>{v.currentTime=v.duration-.12;});
  await page.waitForFunction(()=>window.xetopiaInspect().film.V00.state==='ended'&&window.xetopiaInspect().world.steps>0);
  report.autoplay={browserRejected:true,firstEscapeBlocked:true,manualPlayback:true,unmutedAudioDecoded:true};
  phase='missing';
  await page.route('**/*V00*.mp4',r=>r.fulfill({status:404,contentType:'video/mp4',body:''}));
  await page.goto(run.url);
  await page.waitForFunction(()=>window.xetopiaInspect?.().film.V00.state==='failed'&&window.xetopiaInspect().world.steps>0);
  report.fileMissing=await page.evaluate(()=>{const s=window.xetopiaInspect();return {
    released:!document.querySelector('#opening[open]')&&s.world.steps>0,
    noReward:!s.world.solvedCount&&!s.campaign.bossResults.length,seen:s.film.V00.seenBefore};});
  assert.deepEqual(report.fileMissing,{released:true,noReward:true,seen:false});
  phase='death';
  await page.locator('#canvas-host canvas').focus();
  const before=await page.evaluate(()=>Object.values(window.xetopiaInspect().film).map(f=>f.state).join());
  // Walk into the normal map hazard until the real heart/restart flow completes.
  for(let i=0;i<8;i++){
    if(await page.evaluate(()=>window.xetopiaInspect().campaign.hearts.gyaru.restarts>0))break;
    const hp=await page.evaluate(()=>window.xetopiaInspect().world.player.hp);
    await page.keyboard.down('d');
    try{await page.waitForFunction(hp=>{const s=window.xetopiaInspect();
      return s.world.player.hp!==hp||s.campaign.hearts.gyaru.restarts>0;},hp,{timeout:15000});}
    finally{await page.keyboard.up('d');}
    await page.waitForTimeout(900);
  }
  await page.waitForFunction(()=>window.xetopiaInspect().campaign.hearts.gyaru.restarts>0&&document.querySelector('#heart-restart').hidden);
  assert.equal(await page.evaluate(()=>Object.values(window.xetopiaInspect().film).map(f=>f.state).join()),before);
  report.mapDeath={realRestart:true,additionalFilms:0};
  await writeFile(join(evidence,'browser-policy.json'),JSON.stringify(report,null,2)+'\n');
  console.log('PASS native autoplay, manual sound, 404, physical map death');
}catch(e){
  console.error('FAILED',phase,e.name);process.exitCode=1;
}finally{await run.close();}
