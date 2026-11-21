import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {observe,save} from './audio-observe.mjs';

const origin=new URL(process.env.XETOPIA_URL).origin;
assert.equal(new URL(origin).hostname,'127.0.0.1');
const out='docs/evidence/cp20-r1/availability';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge'});
const rows=[];
try{
  for(const mode of ['original','audio','404']){
    const id=mode==='original'?'cp19-r1':'cp20-r1',dir=out+'/'+mode;
    await mkdir(dir,{recursive:true});
    const page=await browser.newPage({viewport:{width:960,height:600}});
    const failures=[],external=[],denied=[];
    let row={mode};rows.push(row);
    try{
      page.on('pageerror',e=>failures.push(e.message));
      await page.route('**/*',r=>{
        const u=new URL(r.request().url());
        if(/^https?:$/.test(u.protocol)&&u.origin!==origin){external.push(u.href);return r.abort();}
        if(mode==='404'&&/^\/audio\/(?:mp3|ogg)\//.test(u.pathname)){denied.push(u.pathname);return r.fulfill({status:404,body:''});}
        return r.continue();
      });
      await page.addInitScript(()=>{if(window===top)sessionStorage.setItem('xetopia.film.V00.seen','1');});
      await observe(page);
      await page.goto(origin+'/checkpoints/'+id+'/?audioTrace=1');
      const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:15000});
      const state=()=>page.evaluate(()=>window.xetopiaInspect());
      await wait(()=>window.xetopiaInspect?.().film.V00.skipAllowed);
      await page.locator('[data-film-skip]').click();await wait(()=>window.xetopiaInspect().world.steps>0);
      assert.equal((await state()).film.V00.state,'skipped');
      if(mode!=='original'){
        const inspect=()=>page.evaluate(async()=>(await import('/audio/runtime.mjs')).getAudioRuntime().inspect());
        await page.locator('#pause').click();
        await page.locator('#pause-panel [data-audio-mute]').click();
        row.mute=(await inspect()).effectiveGains;assert(Object.values(row.mute).every(x=>x===0));
        await page.keyboard.press('m');await page.locator('#resume').click();
        await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
        await wait(()=>window.xetopiaInspect().world.mode==='paused');
        await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
        row.focusReasons=(await inspect()).pauseReasons;assert(row.focusReasons.includes('game'));
        await page.locator('#resume').click();row.resumeReasons=(await inspect()).pauseReasons;assert.equal(row.resumeReasons.length,0);
      }
      await page.locator('#canvas-host canvas').focus();
      // Walk into the same lava four times. Measure when the game accepts motion again.
      for(let i=0;i<4;i++){
        const hp=(await state()).world.player.hp;
        await page.keyboard.down('d');
        try{await wait(h=>window.xetopiaInspect().world.player.hp<h,hp);}finally{await page.keyboard.up('d');}
      }
      await page.locator('#heart-restart[data-phase="dark"]:visible').waitFor();
      await page.locator('#heart-restart').waitFor({state:'hidden'});
      await page.keyboard.down('d');
      try{await wait(()=>window.xetopiaInspect().world.player.x>70);}finally{await page.keyboard.up('d');}
      row.restartMs=await page.evaluate(()=>performance.now()-window.audioProbe.events.findLast(e=>e.name==='heart:lost'&&e.hp===0).at);
      const s=await state();row.after={hp:s.world.player.hp,stage:s.world.stageId,restarts:s.campaign.hearts.gyaru.restarts,keys:s.world.keys};
      assert.equal(row.after.hp,4);assert.equal(row.after.restarts,1);assert(row.restartMs<=3000);
      if(mode!=='original'){
        const evidence=await save(page,dir);
        assert(!evidence.trace.some(e=>e.kind==='request'&&['P04','P05','P07','X11','X13'].includes(e.eventId)));
        if(mode==='404'){assert(denied.length);assert.equal(evidence.trace.filter(e=>e.kind==='start').length,0);}
        else{assert(evidence.trace.some(e=>e.eventId==='W07'&&e.kind==='start'));}
      }
      row.expected404=denied.length;row.external=external;row.errors=failures;assert.deepEqual(external,[]);assert.deepEqual(failures,[]);
      row.passed=true;
    }catch(error){row.error=String(error.stack??error);process.exitCode=1;}
    finally{await page.close();await writeFile(out+'/comparison.json',JSON.stringify(rows,null,2));}
  }
}finally{await browser.close();}
console.log(JSON.stringify(rows));
