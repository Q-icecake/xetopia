import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFile} from 'node:fs/promises';

const label={gyaru:'riddle',island:'first',ice:'first',horror:'first'};
export async function observe(page,out){
  const current=process.env.G02D_BASELINE!=='1';
  const cap=name=>page.screenshot({path:join(out,name+'.png'),timeout:6000});
  const captures=[], jobs=[];
  await page.exposeFunction('g02dPickup',async info=>{
    if(info.stage!=='gyaru'||info.slot!=='key1')return;
    const job=(async()=>{
      const times=[];
      for(let i=0;i<3;i++){
        if(i)await page.waitForTimeout(50);
        times.push(await page.evaluate(()=>performance.now()));
        await cap('pickup-'+i);
      }
      captures.push({name:'pickup',...info,frames:times});
    })();
    jobs.push(job);await job;
  });
  await page.addInitScript(()=>{
    if(window!==window.top)return;
    const rows=window.g02dTiming=[], pickups=window.g02dKeys=[];
    const seen=new Set();let pending=null;
    function opening(){
      const w=window.xetopiaInspect?.().world;
      if(!w||w.mode!=='world')return;
      const slot=['first','riddle'].includes(w.nearby)?'key1':['math','second','grid','akari'].includes(w.nearby)?'key2':null;
      if(slot&&w.keys[slot])pending={stage:w.stageId,near:w.nearby,slot,pressed:performance.now()};
    }
    window.addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat)opening();},true);
    document.addEventListener('click',e=>{if(e.target.closest?.('#interact'))opening();},true);
    new MutationObserver(()=>{
      if(pending&&document.querySelector('#puzzle-container dialog[open]')){
        rows.push({...pending,ms:performance.now()-pending.pressed});pending=null;
      }
      const slots=document.querySelectorAll('#inventory span');
      for(const [i,el] of slots.entries()){
        if(!el.classList.contains('found'))continue;
        const stage=document.body.dataset.stage,slot='key'+(i+1),id=stage+'/'+slot;
        if(!stage||seen.has(id))continue;seen.add(id);
        const w=window.xetopiaInspect().world;
        const info={stage,slot,at:performance.now(),owned:w.keys[slot],player:w.player,
          lock:document.querySelector('.world-lock[data-slot="'+slot+'"]')?.dataset.state??null,
          flight:!!document.querySelector('[data-flight="pickup"]')};
        pickups.push(info);void window.g02dPickup(info);
      }
    }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['open','class']});
  });
  const press=page.keyboard.press.bind(page.keyboard), photographed=new Set();
  page.keyboard.press=async(key,...args)=>{
    if(key!=='e')return press(key,...args);
    const w=await page.evaluate(()=>window.xetopiaInspect()?.world);
    if(!w||w.mode!=='world'||label[w.stageId]!==w.nearby||photographed.has(w.stageId))return press(key,...args);
    photographed.add(w.stageId);
    await cap(w.stageId+'-world');
    const before=await page.evaluate(()=>performance.now());
    await press(key,...args);
    const frames=[];
    if(w.stageId==='gyaru'){
      for(let i=0;i<3;i++){
        if(i)await page.waitForTimeout(current?70:35);
        frames.push(await page.evaluate(()=>({at:performance.now(),flight:!!document.querySelector('[data-flight="use"]'),
          state:document.querySelector('.world-lock[data-slot="key1"]')?.dataset.state??null})));
        await cap('use-'+i);
      }
    }
    const dialog=page.locator('.story-quiz[open]');
    await dialog.waitFor();
    assert.equal(await dialog.locator('input:checked').count(),0);
    await cap(w.stageId+'-open');
    const option=dialog.locator('input[type=radio]').first();
    await option.check();
    assert.equal(await dialog.locator('input:checked').count(),1);
    await cap(w.stageId+'-selected');
    captures.push({stage:w.stageId,near:w.nearby,player:w.player,before,frames});
  };
  page.g02dSave=async()=>{
    await Promise.all(jobs);
    const measurements=await page.evaluate(()=>({timings:window.g02dTiming,pickups:window.g02dKeys}));
    await writeFile(join(out,'keys.json'),JSON.stringify({...measurements,captures},null,2)+'\n');
    assert.equal(photographed.size,4);assert.equal(measurements.timings.length,8);
    assert.equal(measurements.pickups.length,8);
    assert(measurements.timings.every(r=>r.ms<=1500));
    if(current)assert(measurements.pickups.every(r=>r.owned&&r.lock==='ready'&&(process.env.FEEL_REDUCED==='1'||r.flight)));
    return measurements;
  };
}
