import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const url=new URL(process.env.XETOPIA_URL);
assert.equal(url.hostname,'127.0.0.1');assert.equal(url.pathname,'/checkpoints/cp20-r1/');
url.search='audioTrace=1';
const b=await chromium.launch({channel:'msedge'});
try{
 const p=await b.newPage();
 await p.goto(url.href);
 await p.waitForFunction(()=>window.xetopiaInspect?.().film.V00.state==='playing');
 await p.keyboard.press('Shift');
 await p.waitForFunction(()=>window.xetopiaInspect().film.V00.state==='ended',null,{timeout:105000});
 const report=await p.evaluate(async()=>{
   const game=window.xetopiaInspect(),r=(await import('/audio/runtime.mjs')).getAudioRuntime();
   return {film:game.film.V00,stage:game.campaign.stage,solved:game.world.solvedCount,trace:r.trace(),bossResults:game.campaign.bossResults};
 });
 assert.equal(report.solved,0);assert.equal(report.bossResults.length,0);
 assert(!report.trace.some(e=>['P04','P05','P07','X11','X13'].includes(e.eventId)));
 await writeFile('docs/evidence/cp20-r1/film-ended.json',JSON.stringify(report,null,2));
 console.log(report.film,report.stage);
}finally{await b.close();}
