import {writeFile} from 'node:fs/promises';
export async function observe(page){
  if(process.env.XETOPIA_AUDIO_404==='1'){
    const denied=new Set();
    await page.route(/\/audio\/(ogg|mp3)\//,route=>{
      denied.add(route.request().url());
      return route.fulfill({status:404,body:''});
    });
    // Each HTTP 404 also produces an expected Chromium network-console diagnostic.
    const on=page.on.bind(page),off=page.off.bind(page),filters=new Map();
    page.on=(type,listener)=>{
      if(type!=='console')return on(type,listener);
      const filter=msg=>{
        if(denied.has(msg.location().url)&&msg.type()==='error'&&/\b404\b/.test(msg.text()))return;
        listener(msg);
      };
      filters.set(listener,filter);return on(type,filter);
    };
    page.off=(type,listener)=>off(type,filters.get(listener)??listener);
  }
  await page.addInitScript(()=>{
    if(window!==top)return;
    const events=[],inputs=[],starts=[],sourceCalls=[];
    window.audioProbe={events,inputs,starts,sourceCalls};
    let frame=0, pending=null;
    const next=()=>{frame++;requestAnimationFrame(next);};requestAnimationFrame(next);
    const clock=stage=>{
      const s=window.xetopiaInspect?.(),w=stage==='boss'?s?.boss:s?.world;
      return {step:w?.steps??w?.time,stop:w?.feel?.remaining};
    };
    for(const name of ['hit:enemy','hit:enemy-kill','hit:player','hit:boss','hit:boss-big','heart:lost','heart:gained','puzzle:return','map:restart','bell:tick','bell:stop','bell:success','bell:miss']){
      window.addEventListener(name,e=>{
        const {stageId,kind,hp,site}=e.detail;
        const row={name,at:performance.now(),stage:stageId,frame,kind,hp,cause:site?.cause};
        if(name.startsWith('hit:')){Object.assign(row,clock(stageId));pending=row;}
        if(name.startsWith('bell:')){const w=window.xetopiaInspect().world;row.countMs=w.buttonMs;row.phase=w.bell.phase;}
        events.push(row);
      });
    }
    const native=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const at=performance.now(), audioNow=this.context.currentTime;
      const result=native.apply(this,args);
      sourceCalls.push({at,audioNow,when:args[0]??0,onset:Math.max(audioNow,args[0]??0)});
      if(pending && at-pending.at<=40){
        starts.push({at,frame,eventAt:pending.at,name:pending.name,stage:pending.stage,...clock(pending.stage)});
      }
      return result;
    };
    const stamp=(type,target)=>inputs.push({type,at:performance.now(),frame,target});
    window.addEventListener('keydown',e=>{if(!e.repeat&&['KeyF','Space'].includes(e.code))stamp(e.code,'');},true);
    document.addEventListener('change',e=>{if(e.target.matches('input[name="riddle"]'))stamp('choice',e.target.value);},true);
    document.addEventListener('submit',e=>{if(e.target.closest('.story-quiz'))stamp('submit','');},true);
  });
}
export async function save(page,out){
  if(process.env.XETOPIA_AUDIO_404!=='1' && await page.evaluate(()=>window.xetopiaInspect?.().campaign?.stage==='ending')){
    const runtime = await page.evaluateHandle(async () => (await import('/audio/runtime.mjs')).getAudioRuntime());
    try {
      await page.waitForFunction(r => r.trace().some(row => row.kind === 'start' && row.eventId === 'M07'),runtime,{timeout:8000});
    } finally { await runtime.dispose(); }
  }
  const proof=await page.evaluate(async()=>{
    const r=(await import('/audio/runtime.mjs')).getAudioRuntime();
    return {url:location.href,inspect:r.inspect(),trace:r.trace(),...window.audioProbe};
  });
  await writeFile(out+'/audio-trace.json',JSON.stringify(proof,null,1));
  return proof;
}
