// Reuse CP19's keyboard route, CP18's guide driver and the original battle solver.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {resolve,relative} from 'node:path';
const url=new URL(process.env.XETOPIA_URL);
assert.equal(url.hostname,'127.0.0.1');
const checkpoint=url.pathname.split('/')[2];
assert(['cp20-r1','cp20-r2'].includes(checkpoint));
assert.equal(url.pathname,'/checkpoints/'+checkpoint+'/');
assert.equal(url.searchParams.get('audioTrace'),'1');
const evidence=relative(resolve('docs/evidence',checkpoint),resolve(process.env.XETOPIA_EVIDENCE));
assert(evidence && !evidence.startsWith('..'));
const heartCases = process.env.XETOPIA_AUDIO_HEART_CASES === '1';
if(heartCases) assert.equal(checkpoint,'cp20-r2');
registerHooks({load(id,ctx,next){
  const result=next(id,ctx);
  if(!id.endsWith('/feel-campaign.mjs')&&!id.endsWith('/hearts-campaign.mjs'))return result;
  let source=result.source.toString();
  const replace=(from,to)=>{assert(source.includes(from),'Test driver changed: '+from);source=source.replace(from,to);};
  if(id.endsWith('/feel-campaign.mjs')){
    source=source.replaceAll('cp19-r1',checkpoint);
    replace('./feel-observe.mjs','./audio-observe.mjs');
  }else{
    if(heartCases) replace("const {solveGuide,guideFrame}=await import('./guide-driver.mjs');",
      "const {solveGuide,quizCases,guideFrame}=await import('./audio-heart-cases.mjs');");
    replace('  if(clean)return;', heartCases ? '  if(clean)return quizCases(page);' : `  if(clean){
      const hp=(await read()).world.player.hp;
      await page.locator('.story-quiz input[value="crown"]').check();
      await page.locator('.story-quiz button[type=submit]').click();
      assert.equal((await read()).world.player.hp,hp-1);
      return;
    }`);
    replace('ending=Date.now()-start;', "ending=Date.now()-start;await (await import('./audio-observe.mjs')).save(page,out);");
    if(process.env.XETOPIA_AUDIO_BOSS_RETRY==='1'){
      replace('  const battle=runInNewContext',`  await page.keyboard.press('q');await page.keyboard.press('q');
        await page.waitForFunction(()=>window.xetopiaInspect().campaign.bossFailures===1&&!window.xetopiaInspect().boss,null,{timeout:65000});
        await page.keyboard.press('e');await page.locator('.boss-runtime canvas').waitFor();
        fight=fight.replace("outcome==='defeat').length===0","outcome==='defeat').length===1");
        const battle=runInNewContext`);
    }
    replace('outputs.failure=String(e.stack??e);',"await (await import('./audio-observe.mjs')).save(page,out).catch(()=>{});outputs.failure=String(e.stack??e);");
  }
  return {...result,source};
}});
await import('./feel-campaign.mjs');
