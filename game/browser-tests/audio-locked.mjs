import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const url=new URL(process.env.XETOPIA_URL);
assert.equal(url.hostname,'127.0.0.1');assert.equal(url.pathname,'/checkpoints/cp20-r1/');
url.search='audioTrace=1';
const browser=await chromium.launch({channel:'msedge'});
try{
 const p=await browser.newPage({viewport:{width:960,height:600}});
 await p.addInitScript(()=>sessionStorage.setItem('xetopia.film.V00.seen','1'));
 await p.goto(url.href);await p.locator('[data-film-skip]').click();
 const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:12000});
 const move=async x=>{
   const right=await p.evaluate(x=>window.xetopiaInspect().world.player.x<x,x),key=right?'d':'a';
   await p.keyboard.down(key);
   try{await wait(({x,right})=>right?window.xetopiaInspect().world.player.x>=x:window.xetopiaInspect().world.player.x<=x,{x,right});}finally{await p.keyboard.up(key);}
 };
 const jump=async(dir,platform)=>{
   if(dir)await p.keyboard.down(dir);await p.keyboard.press('Space');
   try{await wait(id=>window.xetopiaInspect().world.support===id,platform);}finally{if(dir)await p.keyboard.up(dir);}
 };
 await move(500);await jump(null,'stair');await jump('a','floor2');await move(286);
 await move(90);await wait(()=>{const w=window.xetopiaInspect().world;return w.lift.state==='top'&&w.support==='lift';});
 await move(386);await p.keyboard.press('e');
 await wait(async()=> (await import('/audio/runtime.mjs')).getAudioRuntime().trace().some(r=>r.kind==='start'&&r.eventId==='W09'));
 const proof=await p.evaluate(async()=>{const s=window.xetopiaInspect();return {keys:s.world.keys,mode:s.world.mode,solved:s.world.solvedCount,trace:(await import('/audio/runtime.mjs')).getAudioRuntime().trace()};});
 assert.equal(proof.keys.key1,false);assert.equal(proof.mode,'world');assert.equal(proof.solved,0);
 await writeFile('docs/evidence/cp20-r1/locked-chest.json',JSON.stringify(proof,null,1));
 console.log('Locked chest W09, no puzzle award');
}finally{await browser.close();}
