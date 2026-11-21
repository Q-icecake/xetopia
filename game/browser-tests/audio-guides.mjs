import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {solveGuide,guideFrame} from './guide-driver.mjs';
const base=new URL(process.env.XETOPIA_URL);
assert.equal(base.hostname,'127.0.0.1');assert.equal(base.pathname,'/checkpoints/cp20-r1/');
const dir=process.env.XETOPIA_EVIDENCE;
assert(/^docs\/evidence\/cp20-r1\/[a-z0-9-]+$/.test(dir));await mkdir(dir,{recursive:true});
const b=await chromium.launch({channel:'msedge'});
try{
 for(const kind of ['grid','akari']){
  const p=await b.newPage();try{
   const url=new URL('puzzles.html',base);url.search=new URLSearchParams({puzzle:kind,audioTrace:'1'});
   await p.goto(url.href);
   const frame=await guideFrame(p);
   await frame.evaluate(()=>{
    window.selectionInputs=[];
    document.addEventListener('click',e=>{
      if(e.target.closest('[data-edge],.ak-cell'))window.selectionInputs.push(performance.timeOrigin+performance.now());
    },true);
   });
   let input=[],rewardMix=null;
   await solveGuide(p,kind,{fullIntro:false,capture:async(_,label)=>{
     if(label==='result'){
       input=await frame.evaluate(()=>window.selectionInputs);
       rewardMix=await p.evaluate(async()=>{
         const s=(await import('/audio/runtime.mjs')).getAudioRuntime().inspect();
         return {duckGain:s.duckGain,playing:s.voices.filter(v=>v.eventId==='P04'&&v.playing).length};
       });
     }
   }});
   const {trace,origin,state}=await p.evaluate(async()=>{
      const r=(await import('/audio/runtime.mjs')).getAudioRuntime();
      return {trace:r.trace(),origin:performance.timeOrigin,state:r.inspect()};
   });
   const successes=trace.filter(e=>e.kind==='start'&&['P04','P05'].includes(e.eventId));
   const confirmations=trace.filter(e=>e.kind==='verified');
   const delays=input.map(t=>{
      const at=t-origin;
      const request=trace.find(r=>r.kind==='request'&&r.eventId==='P01'&&r.at>=at-0.1&&r.at<at+100);
      return request?Math.max(0,request.at-at):null;
   });
   const metrics={successes,confirmations,rewardMix,inputCount:input.length,delays,maxInputMs:Math.max(...delays),
      wrong:trace.filter(e=>e.kind==='start'&&e.eventId==='P03').length,
      hints:trace.filter(e=>e.kind==='start'&&e.eventId==='P02').length,
      puzzleVoicesAtClose:state.voices.filter(v=>v.scene.startsWith('puzzle:')),trace};
   await writeFile(dir+'/'+kind+'.json',JSON.stringify(metrics,null,1));
   assert(Math.abs(rewardMix.duckGain-10**(-6/20))<.001 && rewardMix.playing===1);
   assert.deepEqual(successes.map(r=>r.eventId),['P05','P04']);assert.deepEqual(confirmations.map(r=>r.outcome),['practice','challenge']);
   assert(successes.every((s,i)=>s.at>=confirmations[i].at));
   assert(metrics.wrong>=1&&metrics.hints>=1);assert(input.length&&delays.every(t=>t!==null&&t<=100));
   assert.equal(metrics.puzzleVoicesAtClose.length,0);console.log(kind,input.length,metrics.maxInputMs,metrics.wrong,metrics.hints);
  }finally{await p.close();}
 }
}finally{await b.close();}
