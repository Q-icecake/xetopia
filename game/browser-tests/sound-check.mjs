import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {evidence, localSession, recordScreen} from './sound-check-session.mjs';

const sizes=[[1920,1080],[1366,768],[1280,720],[1024,768],[800,600],[844,390],[1180,820]];
const result={};
let phase='launch', run;
class CheckFailed extends Error {}
const check=(condition, label)=>{ if (!condition) throw new CheckFailed(label); };
const near=(x,y,limit=1e-5)=>Math.abs(x-y)<=limit;
const save=()=>writeFile(join(evidence,'browser.json'),JSON.stringify(result,null,2)+'\n');
async function recordOpening(page, finishRecording) {
  await page.locator('[data-start]').click();
  // Include AAC encoder priming and a final complete screen frame beyond ten seconds.
  await page.waitForFunction(()=>document.querySelector('#opening video').currentTime>=10.2);
  const recording=await finishRecording(), playback=await page.evaluate(()=>window.soundObservation.spans());
  const start={closeMs:playback.closeMs,playMs:playback.playMs,playingMs:playback.playingMs,offered:playback.offered,
    livePreview:playback.livePreview,fadeStopSeconds:playback.fadeStops,
    muted:await page.locator('#opening video').evaluate(v=>v.muted)};
  check(!start.livePreview&&!start.offered&&!start.muted&&start.playingMs<=300&&
    start.fadeStopSeconds.some(n=>near(n,.2,.005)),'audition to opening');
  return {recording,start};
}
async function listeningOnly() {
  run=await localSession();phase='sealed listening capture';
  check(run.sealed,'sealed listen target');result.target='checkpoint';result.edge=run.browser.version();
  const {page}=run;
  await page.goto(run.url);await page.waitForFunction(()=>document.activeElement?.hasAttribute('data-start'));
  const finish=await recordScreen(run.context,page);
  await page.locator('[data-listen]').click();
  await page.waitForFunction(()=>window.soundObservation.spans().phases.length>=4,null,{timeout:25000});
  Object.assign(result,await recordOpening(page,finish));
  check(Object.values(run.counters).every(v=>v===0),'listening capture browser errors');
  result.status='passed';
}
async function exercise() {
  run=await localSession();
  const {page,context,url,counters}=run;
  result.edge=run.browser.version();result.target=run.sealed?'checkpoint':'isolated-build';
  const gate=page.locator('#sound-check'), start=gate.locator('[data-start]'), listen=gate.locator('[data-listen]');
  const slider=gate.getByRole('slider');
  const spans=()=>page.evaluate(()=>window.soundObservation.spans());
  const sample=()=>page.evaluate(()=>window.soundObservation.sample());
  const media=()=>page.evaluate(()=>{
    const v=document.querySelector('#opening video');
    return {volume:v.volume,muted:v.muted,time:v.currentTime,paused:v.paused};
  });
  const inspect=()=>page.evaluate(async()=>{
    const r=(await import('/audio/runtime.mjs')).getAudioRuntime(), s=r.inspect();
    return {voices:s.voices.length,pending:s.pendingBackgrounds.length,film:s.film?.id??null,
      master:s.effectiveGains.master,context:s.contextState,unlocked:s.unlocked};
  });
  const auditionPart=t=>page.waitForFunction(min=>{
    const p=window.soundObservation.spans().phases;
    return p.length && (performance.now()-p[0].at)/1000>=min;
  },t);
  const setVolume=async percent=>{
    await slider.focus(); await slider.press('Home');
    for(let i=0;i<percent;i+=10)await slider.press('ArrowRight');
    check(await slider.inputValue()===String(percent),'native slider');
  };
  let movies=0;
  page.on('request',r=>{if(new URL(r.url()).pathname.endsWith('.mp4'))movies++;});
  phase='entry';
  await page.goto(url);await page.waitForFunction(()=>document.activeElement?.hasAttribute('data-start'));
  const before=await inspect();
  for (const key of ['ArrowRight','KeyE','KeyF','KeyQ','KeyP','Escape']) await page.keyboard.press(key);
  const quiet=await inspect();
  result.gate={firstFocus:await start.evaluate(el=>el===document.activeElement),
    noWorld:await page.evaluate(()=>!document.querySelector('#canvas-host canvas')&&!window.xetopiaInspect),
    voiceCount:quiet.voices,pendingBackgrounds:quiet.pending,videoRequests:movies,film:quiet.film,
    idleContext:before.context,visible:await gate.isVisible()};
  check(result.gate.firstFocus&&result.gate.noWorld&&result.gate.visible&&!movies&&!quiet.voices&&!quiet.pending&&!quiet.film,'quiet input gate');
  phase='seven viewports';
  const geometry=[];
  await mkdir(join(evidence,'screens'),{recursive:true});
  for(const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    const box=await gate.evaluate(root=>{
      const viewport=root.parentElement.getBoundingClientRect(), card=root.querySelector('.sound-card').getBoundingClientRect();
      const contains=(a,b)=>b.top>=a.top-.5&&b.bottom<=a.bottom+.5&&b.left>=a.left-.5&&b.right<=a.right+.5;
      const buttons=[...root.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
      return {cardFits:contains(viewport,card),controlsFit:[...root.querySelectorAll('button,input,.sound-readout')].every(n=>contains(card,n.getBoundingClientRect())),
        minButtonPx:Math.min(...buttons.map(b=>b.height)),cardWidth:card.width,cardHeight:card.height};
    });
    check(box.cardFits&&box.controlsFit&&box.minButtonPx>=44&&box.cardWidth<=560,'card geometry at '+width+'x'+height);
    const file='screens/'+width+'x'+height+'.png';
    await page.screenshot({path:join(evidence,file)});geometry.push({width,height,file,...box});
  }
  result.screens=geometry;
  await page.setViewportSize({width:960,height:600});
  phase='mute, keyboard and reload';
  await page.keyboard.press('KeyM');
  check(await listen.isDisabled()&&await start.textContent()==='소리 없이 시작하기','mute state');
  await page.keyboard.press('Space');check(await listen.getAttribute('aria-pressed')==='false','muted sample');
  await page.reload();check(await listen.isDisabled(),'mute survives reload');
  await gate.locator('[data-silent]').click();check(await listen.isEnabled(),'mute button restores sound');
  await setVolume(50);await page.reload();check(await slider.inputValue()==='50','tab volume survives reload');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.keyboard.press('Space');await page.waitForSelector('.sound-parts [aria-current]');
  const reduced=await gate.evaluate(root=>({
    active:!!root.querySelector('[aria-current]'),moving:root.querySelectorAll('.sound-meter .lit').length,
    live:root.querySelector('[aria-live]').textContent}));
  check(reduced.active&&reduced.moving===0&&reduced.live.includes('재생 중'),'reduced motion static meter');
  const liveLevels=[];
  for (const percent of [0,50,100]) {
    await setVolume(percent); await page.waitForTimeout(100);
    const actual=(await spans()).masterGain;
    liveLevels.push({percent,master:actual});
    check(near(actual,(percent/100)**2),'live preview gain');
  }
  await page.keyboard.press('Space');await page.waitForTimeout(260);
  const halted=await spans();check(!halted.livePreview&&halted.fadeStops.some(n=>near(n,.2,.005)),'Space stops with fade');
  result.controls={muteDisabledPreview:true,muteAndLevelRestored:true,spaceStopSeconds:halted.fadeStops[0],reduced,liveLevels};
  phase='volume levels and real V00 starts';
  result.volume=[];
  for(const percent of [50,0,100]) {
    await page.goto(url);await setVolume(percent);
    const expected=(percent/100)**2;
    if(percent===50)await page.keyboard.press('Enter');else await start.click();
    await page.waitForFunction(()=>{const v=document.querySelector('#opening video');return !v.paused&&v.currentTime>.3;});
    const s=await spans(),m=await media(),r=await inspect();
    const row={percent,nativeMaster:s.masterGain,master:r.master,videoVolume:m.volume,videoMuted:m.muted,
      closeMs:s.closeMs,playMs:s.playMs,playingMs:s.playingMs,offered:s.offered,audioRunning:r.context==='running'};
    result.volume.push(row);await save();
    check(near(s.masterGain,expected)&&near(r.master,expected)&&near(m.volume,10**(-8.36/20)*expected),'video and master scale');
    check(!row.videoMuted&&row.audioRunning&&!s.offered&&s.closeMs<=300&&s.playingMs<=300,'start latency at '+percent+'%');
    if(percent===50) {
      // Extra volume check only. The full listening run below watches V00 in real time.
      await page.evaluate(()=>{const v=document.querySelector('#opening video');v.currentTime=v.duration-1.2;});
      await page.waitForFunction(()=>!document.querySelector('#opening[open]')&&
        Math.abs(window.soundObservation.sample().M01?.gain-.25)<1e-5&&window.soundObservation.sample().A04);
      row.mapMusicGain=(await sample()).M01.gain;
      check(near(row.mapMusicGain,expected),'post-opening map volume');
    }
  }
  phase='developer entries';
  await page.goto(url+'&inspectStage=island');
  await page.waitForFunction(()=>!!window.xetopiaInspect);
  check(!await gate.count()&&(await inspect()).film===null,'segment review bypass');
  await page.goto(run.origin+'/checkpoints/cp23-p3/?firstAction=gyaru');
  await page.waitForFunction(()=>!!window.xetopiaInspect);
  check(!await gate.count()&&!await page.locator('#opening[open]').count(),'sealed pilot preview');
  await page.goto(url+'&firstAction=gyaru');check(await gate.isVisible(),'preview parameter limited to its checkpoint');
  result.developerEntries={segment:true,sealedFirstAction:true,normalAddressProtected:true};
  await page.emulateMedia({reducedMotion:'no-preference'});
  phase='recording audition';
  await page.goto(url);await setVolume(100);
  const finishRecording=await recordScreen(context,page);
  await listen.click();
  await auditionPart(1);const filmSample=await sample();
  await auditionPart(6);const musicSample=await sample();
  await auditionPart(9.30);const jumpSample=await sample();
  await auditionPart(9.86);const chestSample=await sample();
  await auditionPart(10.90);const heartSample=await sample();
  await page.waitForFunction(()=>window.soundObservation.spans().phases.length>=4);
  const loop=await spans();
  const names=loop.phases.slice(0,4).map(s=>s.part);
  const durations=loop.phases.slice(1,4).map((p,i)=>(p.at-loop.phases[i].at)/1000);
  result.audition={names,durations,peakBars:loop.peakBars,filmSample,musicSample,jumpSample,chestSample,heartSample};
  await save();
  check(names.join('/')==='영상/음악/효과음/영상'&&durations.every((d,i)=>near(d,[5,4,3][i],.2)),'preview chronology');
  check(loop.peakBars>0&&filmSample.V00&&filmSample.M01&&musicSample.A04&&jumpSample.W01&&chestSample.W10&&heartSample.X03,'native preview sources and meter');
  phase='recording V00';
  Object.assign(result,await recordOpening(page,finishRecording));
  await save();
  phase='natural V00 and first map';
  await page.waitForFunction(()=>document.querySelector('#opening video').currentTime>=61,null,{timeout:70000});
  const filmRef={media:await media(),...await sample()};
  await page.waitForFunction(()=>!document.querySelector('#opening[open]')&&window.soundObservation.sample().A04,
    null,{timeout:24000});
  await page.waitForTimeout(850);
  const mapRef=await sample();
  const handoff=await page.evaluate(async()=>{
    const r=(await import('/audio/runtime.mjs')).getAudioRuntime(), t=r.trace(), s=r.inspect();
    const music=s.voices.find(v=>v.eventId==='M01'&&v.scene==='world:gyaru');
    const release=t.find(e=>e.kind==='film-release'&&e.id==='V00'),restored=t.find(e=>e.kind==='film-restored'&&e.id==='V00');
    return {sameVoice:!!music&&music.voice===release?.voice&&music.voice===restored?.voice,
      releaseSeconds:release?.seconds,positionSeconds:music?.position,musicGate:s.filmGains.bgm,ambientGate:s.filmGains.amb,
      filmPause:s.pauseReasons.includes('film')};
  });
  check(handoff.sameVoice&&handoff.positionSeconds>20&&handoff.releaseSeconds===.5&&handoff.musicGate===1&&handoff.ambientGate===1,'natural V00 to first map');
  result.handoff=handoff;
  phase='map reference effects';
  const effectsRef=await page.evaluate(async()=>{
    const r=(await import('/audio/runtime.mjs')).getAudioRuntime(), scene='world:gyaru';
    const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
    const ref={};
    for(const id of ['W01','W10']) {
      await r.play(id,scene);await wait(45);ref[id]=window.soundObservation.sample()[id]?.gain;
    }
    await r.play('P07',scene);await wait(150);await r.play('X03',scene);await wait(45);
    const s=window.soundObservation.sample(); ref.X03=s.X03?.gain; ref.duck=s.M01?.gain;return ref;
  });
  const delta=(a,b)=>20*Math.log10(a/b);
  const differences={filmAAC:delta(filmSample.V00.gain,filmRef.media.volume),filmB09:delta(filmSample.M01.gain,filmRef.M01.gain),
    mapB09:delta(musicSample.M01.gain,mapRef.M01.gain),mapA04:delta(musicSample.A04.gain,mapRef.A04.gain),
    W01:delta(jumpSample.W01.gain,effectsRef.W01),W10:delta(chestSample.W10.gain,effectsRef.W10),
    X03:delta(heartSample.X03.gain,effectsRef.X03),rewardB09:delta(heartSample.M01.gain,effectsRef.duck)};
  result.reference={filmRef,mapRef,effectsRef,deltaDb:differences,method:'product of native source-to-speaker gains and HTMLMediaElement.volume'};
  check(Object.values(differences).every(v=>Number.isFinite(v)&&Math.abs(v)<=1),'level comparison');
  check(Object.values(counters).every(v=>v===0),'browser error or external request');
  result.status='passed';
}
const captureOnly=process.argv.includes('--listen-only');
try { if(captureOnly)await listeningOnly();else await exercise(); }
catch(e) { result.status='failed'; result.failure={phase,reason:e instanceof CheckFailed?e.message:e.name}; process.exitCode=1; }
finally {
  if (run) result.counters=run.counters;
  await run?.close();
  if(captureOnly)await writeFile(join(evidence,'listen-capture.json'),JSON.stringify(result,null,2)+'\n');
  else await save();
  console.log(JSON.stringify({status:result.status,failure:result.failure,volume:result.volume,start:result.start,counters:result.counters}));
}
