// Browser-side instrumentation. Both taps are digital audio. No display or puzzle pixels are recorded.
export function observeFirstMap(){
  if(window!==top)return;
  const ids=['P06','W10','P07','X03'], samples={}, proof={}, boundaries={};
  let runtime, master, capture, recorder, started, lastClick, chunks=[], done;
  void import('/audio/runtime.mjs').then(m=>runtime=m.getAudioRuntime());
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest,...args){
    if(dest===this.context.destination && this.context!==capture)master=this;
    return connect.call(this,dest,...args);
  };
  function armRecording(){
    if(recorder||!master)return;
    capture=new AudioContext({sampleRate:48000});
    const sink=capture.createMediaStreamDestination();
    const send=master.context.createMediaStreamDestination();
    connect.call(master,send);
    connect.call(capture.createMediaStreamSource(send.stream),sink);
    const media=capture.createMediaElementSource(document.querySelector('#opening video'));
    connect.call(media,sink);connect.call(media,capture.destination);
    void capture.resume();
    recorder=new MediaRecorder(sink.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000});
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    done=new Promise(resolve=>recorder.addEventListener('stop',resolve,{once:true}));
    started=capture.currentTime;recorder.start(250);
  }
  const time=()=>capture?capture.currentTime-started:null;
  document.addEventListener('click',e=>{
    if(e.target.closest?.('#puzzle-container button'))lastClick=time();
  },true);
  // The older movement route confirms the choice. G-04 also requires the player's Next button.
  const waiting=new WeakSet();
  new MutationObserver(()=>{
    const next=document.querySelector('#puzzle-container [data-choice-act=next]');
    if(next&&!next.hidden&&!next.disabled&&!waiting.has(next)){
      waiting.add(next);setTimeout(()=>{if(next.isConnected)next.click();},3200);
    }
  }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','disabled']});
  const model=()=>{
    const s=window.xetopiaInspect?.();
    if(!s)return null;
    const w=s.world;
    return JSON.stringify([s.campaign.stage,w.player.hp,w.keys,w.quiz,w.solvedCount,w.completed,s.campaign.bossResults,s.boss,
      ...[s.riddle,s.sudoku,s.grid,s.akari,s.iceFirst,s.islandFirst,...Object.values(s.horrorQuizzes)].map(b=>b.results)]);
  };
  const show=HTMLDialogElement.prototype.showModal,close=HTMLDialogElement.prototype.close;
  HTMLDialogElement.prototype.showModal=function(...args){
    const result=show.apply(this,args);
    if(this.id!=='opening')return result;
    const id=this.dataset.film;
    if(id==='V01')armRecording();
    boundaries[id]={at:time(),lastClick};
    proof[id]={before:model()};
    const state=window.xetopiaInspect();
    if(id==='V02'||id==='V04')proof[id].validated=(id==='V02'?state.riddle:state.sudoku).results.at(-1)?.outcome==='solved';
    if(id==='V05')proof[id].enteredNextMap=state.world.stageId==='island';
    const stats=samples[id]={observations:0,maxProduct:0,paused:false,seenAmbAtQuiet:false,quietChecked:false,
      maxFrameDelta:0,firstMediaTime:null,firstProduct:null};
    const start=performance.now(),video=this.querySelector('video');
    const sample=()=>{
      if(!this.open||this.dataset.film!==id)return;
      const a=runtime?.inspect();
      if(a){
        stats.paused ||= a.pauseReasons.includes('film');
        if(performance.now()-start<=300){
          const product=Math.max(0,...a.voices.filter(v=>ids.includes(v.eventId)&&v.playing&&v.gain!==undefined&&
            (!master||v.startedAt<=master.context.currentTime)).map(v=>v.gain*a.filmGains.sfx*a.effectiveGains.sfx));
          stats.firstProduct??=product;stats.maxProduct=Math.max(stats.maxProduct,product);stats.observations++;
        }
        if(performance.now()-start>230&&a.film&&!a.film.releasing){
          stats.quietChecked=true;stats.seenAmbAtQuiet ||= a.voices.some(v=>v.playing&&v.eventId.startsWith('A'));
        }
        if(!video.paused&&video.currentTime>0&&a.film&&!a.film.releasing){
          stats.firstMediaTime??=video.currentTime;
          stats.maxFrameDelta=Math.max(stats.maxFrameDelta,Math.abs(Math.round(video.currentTime*30)-a.film.frame));
        }
      }
      setTimeout(sample,performance.now()-start<320?4:30);
    };
    sample();void window.firstMapCue(id);
    return result;
  };
  HTMLDialogElement.prototype.close=function(...args){
    if(this.id==='opening'){
      const id=this.dataset.film;
      proof[id].unchanged=proof[id].before===model(); delete proof[id].before;
      boundaries[id].end=time();
    }
    return close.apply(this,args);
  };
  window.firstMapObservation={
    film(id){return {stats:samples[id],proof:proof[id]};},
    async finishRecording(){
      recorder.stop();await done;
      const b=new Blob(chunks,{type:recorder.mimeType});chunks=[];
      const data=await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.readAsDataURL(b);});
      return {data,...boundaries.V02,stop:time()};
    },
  };
}

export function summarizeFilm({id,cue}){
  return import('/audio/runtime.mjs').then(m=>{
    const r=m.getAudioRuntime(),a=r.inspect(),trace=r.trace();
    const index=trace.findLastIndex(e=>e.kind==='film-begin'&&e.id===id),events=trace.slice(index);
    const frames=events.filter(e=>e.kind==='film-frame'&&e.id===id);
    const release=events.find(e=>e.kind==='film-release'),restored=events.find(e=>e.kind==='film-restored');
    const center=cue.entry?.[1]??(cue.before!==cue.after?cue.center:null);
    const crossing=center===null?null:frames.filter(e=>Math.abs(e.frame-center)<15&&
      (cue.entry?e.musicGain>=10**(-10/20)*.998:e.beforeGain>.3&&e.afterGain>.3)).reduce((best,e)=>{
        const distance=p=>cue.entry?Math.abs(p.frame-center):Math.abs(p.beforeGain-p.afterGain);
        return !best||distance(e)<distance(best)?e:best;},null);
    const db=cue.duck[0][1],unity=a.filmGains.bgm;
    const onset=frames.find(e=>e.frame<=3&&(cue.entry?e.musicGain===0:Math.abs(20*Math.log10(e.musicGain)-db)<.3));
    const ids=['P06','W10','P07','X03'],edge=trace[index].at;
    const burst=trace.filter(e=>e.at>=edge-300&&e.at<=edge+300);
    const requests=burst.filter(e=>e.kind==='request'&&ids.includes(e.eventId));
    const heart=burst.find(e=>e.kind==='heart-timing'&&e.name==='heart:gained'&&e.anchorId==='P07');
    const requestTime=id=>requests.find(e=>e.eventId===id)?.at;
    const replay=events.filter(e=>e.kind==='return-replay');
    const played=replay.map(e=>{
      const stop=events.find(x=>x.kind==='return-stop'&&x.voice===e.voice);
      const starts=events.filter(x=>x.kind==='start'&&x.voice===e.voice);
      const original=e.eventId==='X03'&&heart?requestTime('P07')+(heart.when-heart.anchorAt)*1000:requestTime(e.eventId);
      return {id:e.eventId,originalMs:(e.intendedAt-replay[0].intendedAt)*1000,actualMs:(e.audioTime-replay[0].audioTime)*1000,
        requestMs:Number.isFinite(original)?original-requestTime(replay[0].eventId):null,
        msAfterReleaseEndpoint:(e.audioTime-release.rampEndAudio)*1000,
        starts:starts.length,afterRestore:starts.length===1&&events.indexOf(starts[0])>events.indexOf(restored),
        duration:e.duration,playedSeconds:stop?stop.audioTime-e.audioTime:null,natural:stop?.natural===true};
    });
    const owner=a.voices.find(v=>v.voice===restored?.voice);
    const amb=a.pendingBackgrounds.filter(id=>id.startsWith('A')).sort();
    const live=a.voices.filter(v=>v.eventId.startsWith('A')&&!v.retiring).map(v=>v.eventId).sort();
    return {id,...window.firstMapObservation.film(id),onsetDb:onset&&(!cue.entry?20*Math.log10(onset.musicGain):null),
      onsetFound:!!onset,center,observedCenter:crossing?.frame??null,releaseSeconds:release?.rampEndAudio-release?.atAudio,
      restoredSeconds:restored?.atAudio-release?.atAudio,unity,
      continued:!!owner&&owner.voice===release?.voice&&owner.soundId===cue.after&&owner.position>0,playhead:owner?.position,
      ambientRestored:a.filmGains.amb===1&&JSON.stringify(amb)===JSON.stringify(live),ambientOwners:live,
      rewardDuck:events.some(e=>e.kind==='duck'&&e.eventId==='P07'&&e.db===-6),
      requestOrder:requests.map(e=>e.eventId),first300Starts:events.filter(e=>e.kind==='start'&&ids.includes(e.eventId)&&e.at<=edge+300).length,
      played,starts:events.filter(e=>e.kind==='start'&&ids.includes(e.eventId)&&
        events.indexOf(e)>events.indexOf(restored)).map(e=>e.eventId),
      preFilmStarts:trace.slice(0,index).filter(e=>e.kind==='start'&&['P06','W10','P07','X03'].includes(e.eventId)&&
        trace[index].at-e.at<=300).map(e=>e.eventId)};
  });
}
