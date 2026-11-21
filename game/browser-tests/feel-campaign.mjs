// Extend the cp18 physical route and guide solver exclusively on the test side.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
const url=new URL(process.env.XETOPIA_URL);
assert.equal(url.hostname,'127.0.0.1');
const previous=url.pathname.includes('cp18-r1');
assert(previous||['/preview/','/checkpoints/cp19-r1/'].includes(url.pathname));
const out=resolve(process.env.XETOPIA_EVIDENCE);
assert(out.startsWith(resolve('docs/evidence/cp19-r1')+'\\')||out.startsWith(resolve('docs/evidence/cp19-r1')+'/'));
const motion=process.env.FEEL_REDUCED==='1'?'reduce':'no-preference';
function adaptRoute(source){
  return source.replace("page.locator('canvas').waitFor()","page.locator('#canvas-host canvas').waitFor()")
    .replace('for(const x of [580,475,370,265])',`await move(521);await wait(()=>window.xetopiaInspect().world.player.hp<4);await move(600);
      for(const x of [568,463,358,253])`)
    .replaceAll('page.waitForTimeout(385)','page.waitForTimeout(510)')
    .replaceAll('page.waitForTimeout(390)','page.waitForTimeout(510)')
    .replace('for(const x of [365,575])','for(const x of [374,590])')
    .replace("await jump(null,'button');await wait(()=>window.xetopiaInspect().world.bridge);",
      "await jump(null,'button');"+(previous?'':"await wait(()=>window.xetopiaInspect().world.buttonMs>=2930);await page.keyboard.press('e');")+"await wait(()=>window.xetopiaInspect().world.bridge);");
}
registerHooks({load(id,ctx,next){
  const result=next(id,ctx);
  if(!id.endsWith('/hearts-campaign.mjs'))return result;
  let s=result.source.toString();
  const replace=(a,b)=>{assert(s.includes(a),'Missing cp18 driver anchor '+a);s=s.replace(a,b);};
  replace("const mode=process.argv[2]??'clean'","const mode='clean'");
  replace("assert(url?.includes('/checkpoints/'+(old?'cp17-r2':'cp18-r1')+'/'));",'');
  replace("viewport:{width:960,height:600}","viewport:{width:960,height:600},reducedMotion:"+JSON.stringify(motion));
  replace("page.setDefaultTimeout(12000);","page.setDefaultTimeout(15000);await (await import('./feel-observe.mjs')).observe(page,out,"+previous+");");
  replace("const route=runInNewContext", "source=("+adaptRoute.toString().replace('previous?',String(previous)+'?')+")(source);\n  const route=runInNewContext");
  replace("const battle=runInNewContext","await page.setViewportSize({width:1280,height:800});await page.waitForFunction(()=>window.xetopiaInspect().boss?.p.hp<4,null,{timeout:15000});await shot('boss-player-hit');\n  const battle=runInNewContext");
  return {...result,source:s};
}});
await import('./hearts-campaign.mjs');
