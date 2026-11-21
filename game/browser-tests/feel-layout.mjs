import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {observe} from './feel-observe.mjs';
const url=process.env.XETOPIA_URL,out=process.env.XETOPIA_EVIDENCE;
assert(url?.endsWith('/checkpoints/cp19-r1/')&&new URL(url).hostname==='127.0.0.1');
assert(out?.startsWith('docs/evidence/cp19-r1/'));
const browser=await chromium.launch({channel:'msedge'}),report=[];
try{
  for(const [width,height] of [[1280,800],[960,600],[390,844],[320,568]]){
    if(process.env.FEEL_WIDTH&&width!==Number(process.env.FEEL_WIDTH))continue;
    const dir=out+'/'+width;await mkdir(dir,{recursive:true});
    const page=await browser.newPage({viewport:{width,height}}),errors=[],external=[];
    await page.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(url).origin){external.push(u.href);return r.abort();}return r.continue();});
    page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await observe(page,dir);
    await page.goto(url+'?inspectStage=ice');
    const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:18000});
    await wait(()=>window.xetopiaInspect?.().world.steps>0);
    const move=async x=>{
      const right=await page.evaluate(x=>window.xetopiaInspect().world.player.x<x,x),key=right?'d':'a';
      await page.keyboard.down(key);
      try{await wait(({x,right})=>right?window.xetopiaInspect().world.player.x>=x:window.xetopiaInspect().world.player.x<=x,{x,right});}
      finally{await page.keyboard.up(key);}
    };
    const up=async y=>{await page.keyboard.press('Space');await wait(y=>{const p=window.xetopiaInspect().world.player;return p.grounded&&Math.abs(p.y+p.h-y)<1;},y);};
    await move(850);for(const y of [506,464,422])await up(y);
    await page.keyboard.press('Space');await move(818);await wait(()=>window.xetopiaInspect().world.floor===2);
    await move(495);await wait(()=>window.xetopiaInspect().world.player.hp<4);await move(90);
    for(const y of [338,296,254])await up(y);
    await page.keyboard.press('Space');await move(145);await wait(()=>window.xetopiaInspect().world.floor===3);
    await move(498);
    await page.keyboard.press('f');await page.waitForTimeout(550);await page.keyboard.press('f');
    if(process.env.FEEL_WIDTH)await page.waitForTimeout(220);
    await page.screenshot({path:dir+'/contact.png'});
    await wait(()=>window.xetopiaInspect().world.enemies[0].hp===0);
    await page.waitForTimeout(500);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
    report.push({width,height,errors,external,defeated:true});await page.close();
  }
}catch(e){report.push({failure:String(e.stack??e)});process.exitCode=1;}
finally{await writeFile(out+'/report.json',JSON.stringify(report,null,2));await browser.close();console.log(JSON.stringify(report));}
