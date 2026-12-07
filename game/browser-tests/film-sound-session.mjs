import assert from 'node:assert/strict';
import {appendFile, mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import cues from '../media/film/s1/music.json' with {type:'json'};

export const listenIds = ['V00','V01','V05','V15','V20','V21'];
const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));

export function currentGuidePage(page,kind) {
  if(kind!=='akari')return page;
  return new Proxy(page,{get(target,key){
    if(key==='locator')return selector=>selector==='[data-guide-return]'
      ? target.frameLocator('iframe.xeto-guide-frame').locator('[data-act=exit-result]') : target.locator(selector);
    const value=target[key];return typeof value==='function'?value.bind(target):value;
  }});
}

export async function installSoundSession(page, evidence, origin) {
  const auditOnly=process.env.XETOPIA_FILM_AUDIT==='1';
  const incidents = {consoleErrors:0,pageErrors:0,externalRequests:0};
  const rows = [];
  const scratch = join(evidence,'browser-scratch');
  await mkdir(scratch,{recursive:true});
  const recordingFile = join(scratch,'game-'+Date.now()+'.webm');
  let sealed=false;
  page.on('pageerror',()=>incidents.pageErrors++);
  page.on('console',msg=>{if(msg.type()==='error')incidents.consoleErrors++;});
  await page.route(/^https?:\/\//,async route=>{
    if(new URL(route.request().url()).origin===origin)return route.fallback();
    incidents.externalRequests++; await route.abort();
  });
  await page.exposeFunction('i05Chunk',b64=>sealed?undefined:appendFile(recordingFile,Buffer.from(b64,'base64')));
  await page.exposeFunction('i05BossScreen',async()=>{
    if(sealed)return null;
    return (await page.screenshot({type:'jpeg',quality:82})).toString('base64');
  });
  await page.addInitScript(({auditOnly})=>{
    if(window.top!==window)return;
    const address=new URL(location.href);
    if(!address.pathname.startsWith('/checkpoints/'))return;
    address.searchParams.set('audioTrace','1');history.replaceState(history.state,'',address);
    let recorder, bus, capture, startTime, queue=Promise.resolve();
    let canvas, game, media, displayed, holdOpening=!auditOnly, afterBossGate=false;
    let foreground, sampling=false, sampledAt=0, foregroundFrames=0;
    const ends={}, starts={};
    const connect=AudioNode.prototype.connect;
    const tapped=new WeakMap();
    function tap(node) {
      if(tapped.has(node)||!capture||node.context===capture)return;
      const send=node.context.createMediaStreamDestination();
      connect.call(node,send);
      const recv=capture.createMediaStreamSource(send.stream);
      connect.call(recv,bus); tapped.set(node,{send,recv});
    }
    const outputs=new Set();
    AudioNode.prototype.connect=function(dest,...rest){
      if(dest===this.context.destination){outputs.add(this);tap(this);}
      return connect.call(this,dest,...rest);
    };
    function time(){return (performance.now()-startTime)/1000;}
    function begin(id){
      if(recorder)return;
      game=document.querySelector('#canvas-host canvas');media=document.querySelector('#opening video');
      if(auditOnly&&!['V18','V19','V20','V21'].includes(id)){startTime??=performance.now();return;}
      canvas=document.createElement('canvas');canvas.width=960;canvas.height=600;
      const painter=canvas.getContext('2d',{alpha:false});
      function draw(){
        const show=displayed&&media.readyState>=2;
        // DOM puzzles are separate surfaces. Only the actual Phaser canvas or decoded film enters this recorder.
        const bossSurface=afterBossGate&&!show&&!document.querySelector('#opening[open],#puzzle-container dialog[open]');
        if(bossSurface&&!sampling&&performance.now()-sampledAt>75){
          sampledAt=performance.now();sampling=true;
          window.i05BossScreen().then(async data=>{
            if(!data)return;
            const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
            const shot=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
            foreground?.close();foreground=shot;foregroundFrames++;
          }).catch(()=>{}).finally(()=>{sampling=false;});
        }
        try{
          if(bossSurface&&foreground){
            const b=game.getBoundingClientRect();
            painter.drawImage(foreground,b.left,b.top,b.width,b.height,0,0,canvas.width,canvas.height);
          }else painter.drawImage(show?media:(bossSurface&&document.querySelector('.boss-runtime canvas'))||game,0,0,canvas.width,canvas.height);
        }catch{}
        if(recorder?.state!=='inactive')requestAnimationFrame(draw);
      }
      capture=new AudioContext({sampleRate:48000});
      bus=capture.createMediaStreamDestination();
      for(const node of outputs)tap(node);
      const element=capture.createMediaElementSource(media);
      connect.call(element,capture.destination);connect.call(element,bus);
      void capture.resume();
      const stream=canvas.captureStream(30);
      stream.addTrack(bus.stream.getAudioTracks()[0]);
      recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:2000000,audioBitsPerSecond:192000});
      recorder.addEventListener('dataavailable',e=>{
        if(!e.data.size)return;
        queue=queue.then(async()=>{
          const bytes=new Uint8Array(await e.data.arrayBuffer());
          let str='';for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));
          await window.i05Chunk(btoa(str));
        });
      });
      media.addEventListener('playing',()=>{
        const id=media.closest('dialog').dataset.film;
        if(!starts[id])starts[id]=time();
        displayed=true;
      });
      startTime=performance.now();recorder.start(500);draw();
    }
    const show=HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal=function(...args){
      if(this.id==='opening'){begin(this.dataset.film);displayed=false;}
      return show.apply(this,args);
    };
    const close=HTMLDialogElement.prototype.close;
    HTMLDialogElement.prototype.close=function(...args){
      if(this.id==='opening'){ends[this.dataset.film]=time();displayed=false;if(this.dataset.film==='V20')afterBossGate=true;}
      return close.apply(this,args);
    };
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(...args){
      if(this===media && holdOpening && this.closest('dialog')?.dataset.film==='V00'){
        holdOpening=false;
        return Promise.reject(new DOMException('Listening pre-roll','NotAllowedError'));
      }
      return play.apply(this,args);
    };
    window.i05Capture={
      seconds:()=>time(),
      bounds:id=>({start:starts[id],end:ends[id]}),
      async stop(){
        if(recorder?.state==='recording'){
          const ended=new Promise(resolve=>recorder.addEventListener('stop',resolve,{once:true}));
          recorder.stop();await ended;await queue;
        }
        return {starts,ends,tapped:outputs.size,rate:capture?.sampleRate,foregroundFrames};
      }
    };
    // The historical route predates the approved G-04 staging and its explicit Next button.
    // Act only on those published UI controls. The original route still submits every puzzle.
    const explored=new WeakSet();
    const observer=new MutationObserver(()=>{
      const toy=document.querySelector('dialog[open][data-first-action=toy] [data-toy]');
      if(toy&&!explored.has(toy)){explored.add(toy);toy.click();}
      document.querySelector('dialog[open][data-first-action=result] [data-choice-act=next]:enabled')?.click();
    });
    observer.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-first-action','disabled','open']});
  },{auditOnly});
  async function inspect(id,newGame=false) {
    if(newGame)return;
    const cue=cues[id], listen=listenIds.includes(id);
    if(id==='V00'&&!auditOnly)await page.waitForFunction(()=>window.i05Capture.seconds()>=3.15);
    const control=page.locator('#opening [data-film-play]');
    await page.waitForFunction(()=>!document.querySelector('[data-film-play]').hidden||document.querySelector('#opening video').currentTime>0);
    if(await control.isVisible())await control.click();
    const first=await page.evaluate(async id=>{
      const r=(await import('/audio/runtime.mjs')).getAudioRuntime();
      const begin=r.trace().findLast(e=>e.kind==='film-begin'&&e.id===id);
      const world=window.xetopiaInspect().world;
      const video=document.querySelector('#opening video');
      const dialog=video.closest('dialog'), canvas=document.querySelector('#canvas-host canvas');
      const a=dialog.getBoundingClientRect(), b=canvas.getBoundingClientRect();
      return {begin,steps:world.steps,held:world.elapsedMs,paused:r.inspect().pauseReasons,videoMuted:video.muted,videoGain:video.volume,
        aligned:['left','top','width','height'].every(k=>Math.abs(a[k]-b[k])<1)};
    },id);
    await page.waitForFunction(()=>document.querySelector('#opening video').currentTime>.28,null,{timeout:12000});
    const quiet=await page.evaluate(async()=>{
      const r=(await import('/audio/runtime.mjs')).getAudioRuntime(), a=r.inspect(), s=window.xetopiaInspect().world;
      const v=document.querySelector('#opening video');
      return {amb:a.filmGains.amb,effects:a.filmGains.sfx,steps:s.steps,held:s.elapsedMs,paused:a.pauseReasons,
        ambientVoices:a.voices.filter(v=>v.eventId.startsWith('A')&&v.playing).length,
        effectsVoices:a.voices.filter(v=>!v.eventId.startsWith('M')&&!v.eventId.startsWith('A')&&v.playing).length,
        pictureDecoded:v.getVideoPlaybackQuality().totalVideoFrames>0,audioDecoded:v.webkitAudioDecodedByteCount>0};
    });
    const crossAt=cue.entry?.[1] ?? (cue.before===cue.after?null:cue.center);
    let crossing;
    if(crossAt!=null){
      if(auditOnly&&id!=='V20'&&id!=='V21'&&crossAt>30)await page.locator('#opening video').evaluate((v,f)=>{v.currentTime=(f-17)/30;},crossAt);
      await page.waitForFunction(frame=>document.querySelector('#opening video').currentTime*30>=frame, crossAt,
        {polling:'raf',timeout:(cue.length/30+12)*1000});
      crossing=await page.evaluate(async()=>{
        const v=document.querySelector('#opening video'), a=(await import('/audio/runtime.mjs')).getAudioRuntime().inspect();
        return {videoFrame:Math.round(v.currentTime*30),appliedFrame:a.film?.frame};
      });
    }
    if(auditOnly&&id!=='V20'&&id!=='V21'){
      await sleep(150);
      await page.locator('#opening video').evaluate(v=>{if(v.duration-v.currentTime>.3)v.currentTime=v.duration-.2;});
    }
    await page.waitForFunction(()=>!document.querySelector('#opening[open]'),null,{timeout:(cue.length/30+12)*1000});
    await sleep(540);
    const after=await page.evaluate(async({id,center,entry,startDb})=>{
      const r=(await import('/audio/runtime.mjs')).getAudioRuntime(), a=r.inspect(), trace=r.trace();
      const frames=trace.filter(e=>e.kind==='film-frame'&&e.id===id);
      const near=center==null?null:frames.reduce((b,e)=>!b||Math.abs(e.frame-center)<Math.abs(b.frame-center)?e:b,null);
      const onset=frames.filter(e=>e.frame<=3).find(e=>startDb===null?e.beforeGain===undefined&&e.afterGain===undefined:
        Math.abs(20*Math.log10(e.musicGain)-startDb)<.3);
      let equal;
      if(entry) equal=frames.find(e=>e.frame>=entry[0] && e.afterGain!==undefined && e.musicGain>=10**(-10/20)*.998);
      else if(center!=null){
        const cross=frames.filter(e=>e.beforeGain>.3&&e.afterGain>.3&&Math.abs(e.frame-center)<15);
        equal=cross.reduce((best,e)=>!best||Math.abs(e.beforeGain-e.afterGain)<Math.abs(best.beforeGain-best.afterGain)?e:best,null);
      }
      const release=trace.findLast(e=>e.kind==='film-release'&&e.id===id);
      const restored=trace.findLast(e=>e.kind==='film-restored'&&e.id===id);
      const music=a.voices.find(v=>v.voice===restored?.voice);
      const pending=a.pendingBackgrounds.filter(x=>x.startsWith('A'));
      const ambientOwners=a.voices.filter(v=>v.eventId.startsWith('A')&&!v.retiring);
      return {first:frames[0],onset,equal,near,release,restored,music:music&&{voice:music.voice,id:music.soundId,position:music.position},
        unity:a.filmGains.bgm,amb:a.filmGains.amb,ambientRequested:pending,
        ambientOwners:ambientOwners.map(v=>v.eventId),ambientPlaying:ambientOwners.some(v=>v.playing),
        bounds:window.i05Capture.bounds(id),
        resultUnchanged:window.i03Unchanged};
    },{id,center:crossAt,entry:cue.entry,startDb:cue.duck[0][1]});
    const row={id,earlyAudioRequest:first.begin?.requested,priorMusic:first.begin?.before,
      priorVoices:first.begin?.observed,expectedBefore:cue.before,muted:first.videoMuted,
      noFilmPause:![...first.paused,...quiet.paused].includes('film'),
      frozen:quiet.steps===first.steps&&quiet.held===first.held, startDb:after.first?.db,
      duckAtStart:cue.entry&&after.onset?0:after.onset?.musicGain,onsetReadFrame:after.onset?.frame??null,
      priorPosition:first.begin?.priorPosition,videoGainDb:20*Math.log10(first.videoGain),
      ambientDuring:quiet.amb,effectsDuring:quiet.effects,ambientVoices:quiet.ambientVoices,effectsVoices:quiet.effectsVoices,
      pictureDecoded:quiet.pictureDecoded,audioDecoded:quiet.audioDecoded,aligned:first.aligned,
      crossAt, actualCrossFrame:after.equal?.frame,crossing, beforeGain:after.equal?.beforeGain,afterGain:after.equal?.afterGain,
      releaseSeconds:after.release?.seconds,restoredGain:after.unity,ambientGainAfter:after.amb,
      ambientRequested:after.ambientRequested,ambientOwners:after.ambientOwners,
      ambientRestored:after.ambientOwners.length===after.ambientRequested.length&&
        after.ambientRequested.every(id=>after.ambientOwners.includes(id))&&(!after.ambientPlaying||after.amb>.999),
      rampEndSeconds:after.release?.rampEndAudio-after.release?.atAudio,
      ownershipUpdateSeconds:after.restored?.atAudio-after.release?.atAudio,
      continued:after.music?.voice!=null&&after.music.voice===after.release?.voice&&after.music.id===cue.after&&after.music.position>0,
      playhead:after.music?.position,unchanged:after.resultUnchanged,bounds:after.bounds};
    const expectedDb=cue.duck[0][1];
    // An inactive Web Audio subgraph can retain its last computed AudioParam.value.
    // Count every live source feeding the buses, including UI under SFX.
    row.passed=row.noFilmPause&&row.frozen&&row.pictureDecoded&&row.audioDecoded&&row.aligned&&
      row.startDb===expectedDb&&row.onsetReadFrame!=null&&row.ambientVoices===0&&row.effectsVoices===0&&
      (crossAt==null||Math.abs(crossAt-row.actualCrossFrame)<=3&&Math.abs(crossing.videoFrame-crossing.appliedFrame)<=3)&&
      row.releaseSeconds===.5&&row.restoredGain===1&&row.ambientRestored&&row.continued&&row.unchanged;
    rows.push(row);
    const resultFile=auditOnly?'sound-audit.json':'sound-campaign.json';
    await writeFile(join(evidence,resultFile),JSON.stringify({rows,incidents,recordingFile},null,2));
    console.log('I05',id,row.passed?'passed':'check');
    if(id==='V21'||listen&&!auditOnly&&id!=='V20')await sleep(2680);
    if(id==='V21'){
      const timing=await page.evaluate(()=>window.i05Capture.stop());
      sealed=true;
      await writeFile(join(evidence,auditOnly?'recording-audit.json':'recording.json'),JSON.stringify({recordingFile,timing,incidents},null,2));
    }
    return {id,outcome:'ended',worldFrozen:row.frozen,resultsUnchanged:row.unchanged};
  }
  return {inspect,rows,incidents};
}
