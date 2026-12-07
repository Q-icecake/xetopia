import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {evidence,localSession} from './sound-check-session.mjs';

const run=await localSession(), rows=[];
let soundCase='cold', passed=false;
try {
  if (!run.sealed) throw Error();
  for (soundCase of ['cold','silent','pending-preview']) {
    const {page}=run;
    await page.goto(run.url);
    await page.waitForFunction(()=>document.activeElement?.hasAttribute('data-start'));
    if (soundCase==='silent') await page.locator('[data-silent]').click();
    if (soundCase==='pending-preview') {
      if (await page.locator('[data-listen]').isDisabled()) await page.locator('[data-silent]').click();
      // Postpone only the browser test's fetch of the sample. Native opening media is unrestricted.
      await page.route('**/*.mp4',async route=>{
        if (route.request().resourceType()==='fetch') await new Promise(ok=>setTimeout(ok,400));
        await route.fallback().catch(()=>{});
      });
      await page.locator('[data-listen]').click();
    }
    await page.locator('[data-start]').click();
    await page.waitForFunction(()=>document.querySelector('#opening video').currentTime>.8);
    const row=await page.evaluate(async()=>{
      const s=window.soundObservation.spans(), v=document.querySelector('#opening video');
      const runtime=(await import('/audio/runtime.mjs')).getAudioRuntime();
      return {playingMs:s.playingMs,master:s.masterGain,muted:v.muted,offered:s.offered,livePreview:s.livePreview,
        playing:!v.paused,firstViewRequired:document.querySelector('[data-film-skip]').hidden,
        film:runtime.inspect().film?.id};
    });
    rows.push({soundCase,...row});
    if (!row.playing||row.playingMs>300||row.offered||row.livePreview||!row.firstViewRequired||
      row.muted!==(soundCase==='silent')||row.master!==(row.muted?0:1)||row.film!=='V00') throw Error();
  }
  if (Object.values(run.counters).some(Boolean)) throw Error();
  passed=true;
} catch { process.exitCode=1; }
finally {
  await run.close();
  const result={passed,rows,counters:run.counters};
  await writeFile(join(evidence,'start-cases.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result));
}
