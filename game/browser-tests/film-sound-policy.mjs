import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {installReplayDriver} from './film-result-fixture.mjs';
process.env.XETOPIA_FILM_CHECKPOINT ??= 'cp24-r1';
const {evidence,localBrowser}=await import('./film-local.mjs');

const run=await localBrowser({args:['--autoplay-policy=document-user-activation-required']});
const report={browser:run.browser.version(),externalRequests:0,consoleErrors:0,pageErrors:0};
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function page(){
  const p=await run.page();
  p.on('console',msg=>{if(msg.type()==='error')report.consoleErrors++;});
  p.on('pageerror',()=>report.pageErrors++);
  await p.route(/^https?:\/\//,r=>{
    if(new URL(r.request().url()).origin===run.origin)return r.fallback();
    report.externalRequests++;return r.abort();
  });
  return p;
}
async function read(p){
  return p.evaluate(async()=>{
    const v=document.querySelector('#opening video');
    const runtime=(await import('/audio/runtime.mjs')).getAudioRuntime(), a=runtime.inspect();
    return {media:v.currentTime,paused:v.paused,muted:v.muted,master:a.buses.master.muted,
      ctx:a.contextState,reasons:a.pauseReasons,frame:a.film?.frame,gain:a.filmGains.bgm,
      active:a.film?.id,releasing:a.film?.releasing,samples:v.webkitAudioDecodedByteCount,
      release:runtime.trace().findLast(e=>e.kind==='film-release'),restored:runtime.trace().findLast(e=>e.kind==='film-restored')};
  });
}
try{
  const p=await page();
  await p.goto(run.url+'?audioTrace=1');
  const play=p.locator('[data-film-play]');
  await play.waitFor();
  assert.equal((await read(p)).paused,true);
  await play.click();
  await p.waitForFunction(()=>document.querySelector('#opening video').currentTime>.15);
  report.manualPlayback=!(await read(p)).muted&&(await read(p)).samples>0;
  assert.ok(report.manualPlayback);
  await p.locator('#opening video').evaluate(v=>{v.currentTime=55;});
  await p.waitForFunction(()=>document.querySelector('#opening video').currentTime>55.05);
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await pause(70);const stopped=await read(p);
  await pause(330);const held=await read(p);
  assert.equal(held.ctx,'suspended');assert.ok(held.paused);
  assert.equal(held.frame,stopped.frame);assert.equal(held.media,stopped.media);
  await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await p.waitForFunction(t=>document.querySelector('#opening video').currentTime>t+.15,held.media);
  const awake=await read(p);
  report.focus={heldSeconds:held.media-stopped.media,heldFrames:held.frame-stopped.frame,
    resumeFrameError:Math.abs(awake.frame-Math.round(awake.media*30)),context:awake.ctx};
  assert.ok(report.focus.resumeFrameError<=3&&awake.ctx==='running');
  await p.close();

  const muted=await page();
  await muted.addInitScript(()=>sessionStorage.setItem('xetopia.audio.muted','1'));
  await muted.goto(run.url+'?audioTrace=1');
  await muted.waitForFunction(()=>document.querySelector('#opening[open] video')?.currentTime>.1);
  const before=await read(muted);
  await muted.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',bubbles:true})));
  const after=await read(muted);
  report.mute={element:after.muted,master:after.master,keyIgnored:before.muted===after.muted&&before.master===after.master};
  assert.ok(after.muted&&after.master&&report.mute.keyIgnored);await muted.close();

  const replay=await page();await installReplayDriver(replay);
  await replay.goto(run.url+'?inspectStage=island&audioTrace=1');
  await replay.waitForFunction(()=>typeof window.i03ResultCase==='function'&&!!document.querySelector('#canvas-host canvas'));
  await replay.evaluate(async()=>{window.i05ObservedRuntime=(await import('/audio/runtime.mjs')).getAudioRuntime();});
  await replay.locator('#canvas-host canvas').click();
  report.terminals={};
  for(const outcome of ['skipped','failed']){
    const result=await replay.evaluate(outcome=>window.i03ResultCase('V06',outcome),outcome);
    assert.equal(result.state,outcome);assert.ok(result.same);
    const begin=await read(replay);assert.ok(begin.releasing);
    await replay.waitForFunction(()=>!window.i05ObservedRuntime.inspect().film);
    await pause(40);
    const end=await read(replay);
    report.terminals[outcome]={unchanged:result.same,releaseSeconds:begin.release.seconds,
      sampleClockRampSeconds:begin.release.rampEndAudio-begin.release.atAudio,
      observedAudioSeconds:end.restored.atAudio-begin.release.atAudio,context:end.ctx,restoredGain:end.gain};
    assert.equal(begin.release.seconds,.5);assert.equal(end.gain,1);
  }
  await replay.close();
  assert.equal(report.consoleErrors+report.externalRequests+report.pageErrors,0);
  console.log('I05 policy passed');
}catch(error){
  report.failure=error.name;
  const frame=String(error.stack).match(/film-sound-policy\.mjs:(\d+)/);
  console.log('I05 policy line '+(frame?.[1]??'unknown'));process.exitCode=1;
}finally{
  await writeFile(join(evidence,'sound-policy.json'),JSON.stringify(report,null,2)+'\n');
  await run.close();
}
