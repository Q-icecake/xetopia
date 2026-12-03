// Extend the existing CP20 real keyboard route and course solvers on the test side only.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {registerHooks} from 'node:module';

const checkpoint=process.argv[2]??'cp21-r1', run=process.argv[3]??checkpoint;
assert(['cp20-r2','cp21-r1'].includes(checkpoint));
assert(/^[a-z0-9-]+$/.test(run));
const origin=new URL(process.env.XETOPIA_ORIGIN??'http://127.0.0.1:5173');
assert.equal(origin.hostname,'127.0.0.1');
process.env.XETOPIA_URL=new URL('/checkpoints/'+checkpoint+'/',origin).href;
process.env.XETOPIA_EVIDENCE=resolve('docs/evidence/cp21-r1/browser',run);
process.env.G02D_BASELINE=checkpoint==='cp20-r2'?'1':'0';
if(checkpoint==='cp20-r2')process.env.XETOPIA_SKIP_OPENING='1';
registerHooks({load(id,ctx,next){
  const result=next(id,ctx);
  if(!id.endsWith('/feel-campaign.mjs')&&!id.endsWith('/hearts-campaign.mjs'))return result;
  let source=result.source.toString();
  const replace=(from,to)=>{
    assert.equal(source.split(from).length,2,'Changed test route anchor: '+from);
    source=source.replace(from,()=>to);
  };
  if(id.endsWith('/feel-campaign.mjs')){
    replace("'/checkpoints/cp19-r1/'","'/checkpoints/"+checkpoint+"/'");
    source=source.replaceAll("resolve('docs/evidence/cp19-r1')","resolve('docs/evidence/cp21-r1')");
    replace('./feel-observe.mjs','./g02d-observe.mjs');
    replace("await page.setViewportSize({width:1280,height:800});await page.waitForFunction(()=>window.xetopiaInspect().boss?.p.hp<4,null,{timeout:15000});await shot('boss-player-hit');","await page.g02dSave();");
    source=source.replaceAll("const battle=runInNewContext","const {battle}=await import");
  }else{
    replace("const battle=runInNewContext('('+fight.trim()+')',{console,Date,endTime});",
      "const {battle}=await import('./g02d-battle.mjs');");
    replace('outputs.boss=await battle(page,{outputDir:out});','outputs.boss=await battle(page,{outputDir:out});await endTime();');
  }
  return {...result,source};
}});
await import('./feel-campaign.mjs');
