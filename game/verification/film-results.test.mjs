import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
process.env.XETOPIA_FILM_CHECKPOINT ??= 'cp24-r2';
const {localBrowser,evidence}=await import('../browser-tests/film-local.mjs');
import {installReplayDriver} from '../browser-tests/film-result-fixture.mjs';
import {filmIds,firstViewRequired} from '../world/src/film-catalog.ts';

const {chromium} = createRequire(new URL('../browser-tests/package.json',import.meta.url))('playwright');
test('no film outcome awards a game result in the shipped campaign', async t => {
  const scratch=join(evidence,'browser-scratch');
  await mkdir(scratch,{recursive:true});process.env.TMP=scratch;process.env.TEMP=scratch;
  const server = spawn(process.execPath,['game/server.mjs'],{
    env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit'],windowsHide:true
  });
  t.after(()=>server.kill());
  const [line] = await once(server.stdout,'data');
  const origin = line.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  const url = new URL('/checkpoints/cp17-r2/',origin).href;
  const browser = await chromium.launch({channel:'msedge'});
  t.after(()=>browser.close());
  for (const route of ['ended','skipped','failed','manual-blocked','manual-pending']) await t.test(route,async()=>{
    const manual = route.startsWith('manual-');
    const outcome = manual ? 'ended' : route;
    const page=await browser.newPage();
    try {
      await page.addInitScript(({outcome,route})=>{
        if(outcome==='skipped') sessionStorage.setItem('xetopia.film.V00.seen','1');
        if(route.startsWith('manual-')) {
          const play=HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play=function() {
            HTMLMediaElement.prototype.play=play;
            return route==='manual-pending' ? new Promise(()=>{}) : Promise.reject(new DOMException('activation','NotAllowedError'));
          };
        }
        new MutationObserver(records=>{
          if (!records.some(r=>r.target.id==='opening')) return;
          const layer=document.querySelector('#opening'), s=window.xetopiaInspect?.();
          if(!layer||!s) return;
          const result={world:s.world,campaign:s.campaign,boss:s.boss,
            bridges:[s.sudoku,s.grid,s.akari,s.islandFirst,s.iceFirst,...Object.values(s.horrorQuizzes),s.riddle].map(b=>b.results)};
          if (!layer.hidden) window.beforeOpening=result;
          else if(s.film.V00.state===outcome) window.afterOpening=result;
        }).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']});
      },{outcome,route});
      if(outcome==='failed') await page.route('**/*.mp4',r=>r.fulfill({contentType:'video/mp4',body:'bad'}));
      await page.goto(url);
      if(manual) {
        const button=page.locator('[data-film-play]');
        await button.waitFor();
        assert.equal(await page.evaluate(()=>window.xetopiaInspect().world.steps),0);
        await button.click();
        assert.equal(await page.evaluate(()=>sessionStorage.getItem('xetopia.film.V00.seen')),null);
      }
      if(outcome==='ended') {
        await page.waitForFunction(()=>document.querySelector('video').currentTime>0);
        await page.locator('video').evaluate(v=>{v.currentTime=v.duration-.1;});
      } else if(outcome==='skipped') await page.getByRole('button',{name:'건너뛰기'}).click();
      await page.waitForFunction(()=>!!window.afterOpening);
      assert.ok(await page.evaluate(()=>{
        const {beforeOpening:b,afterOpening:a}=window;
        return b && JSON.stringify(a)===JSON.stringify(b) && !a.world.elapsedMs && !a.world.completed &&
          !a.world.solvedCount && !Object.values(a.world.quiz).some(Boolean) && !Object.values(a.world.keys).some(Boolean) &&
          !a.campaign.bossResults.length && a.bridges.every(results=>results.length===0);
      }));
    } finally {await page.close();}
  });
});

test('CP22 all 25 films preserve the campaign, world, boss and bridge results for every terminal path', async t=>{
  const run=await localBrowser();t.after(()=>run.close());
  const page=await run.page();
  await installReplayDriver(page);
  // Segment review suppresses the automatic opening. The live game and all models are running.
  await page.goto(run.url+'?inspectStage=island&audioTrace=1');
  await page.waitForFunction(()=>typeof window.i03ResultCase==='function'&&!!document.querySelector('#canvas-host canvas'));
  const cases=[];
  for(const id of filmIds)for(const outcome of ['ended','skipped','failed']){
    await t.test(id+' '+outcome,async()=>{
      const result=await page.evaluate(([id,outcome])=>window.i03ResultCase(id,outcome),[id,outcome]);
      assert.ok(result.ready&&result.same);assert.equal(result.state,outcome);
      assert.equal(result.skipAllowed,outcome!=='ended'||!firstViewRequired(id));
      const sound=await page.evaluate(()=>window.i05ResultSound);
      assert.deepEqual(sound,{id,active:true,withoutFilmPause:true,followsMute:true,released:true,aligned:true,skipPolicy:true});
      cases.push({id,outcome,unchanged:result.same,skipAllowed:result.skipAllowed,sound});
    });
  }
  assert.equal(cases.length,75);
  await page.reload();
  await page.waitForFunction(()=>typeof window.i03ResultCase==='function'&&!!document.querySelector('#canvas-host canvas'));
  const requiredReplays=[];
  for(const id of filmIds.filter(firstViewRequired))await t.test(id+' actual first view and same-run replay',async()=>{
    const modal=page.locator('#opening[open]'), button=page.locator('[data-film-skip]');
    const first=page.evaluate(id=>window.i03ResultCase(id,'interactive'),id);
    await modal.waitFor();await page.keyboard.press('Escape');assert.ok(await button.isHidden());
    await page.waitForFunction(()=>{const v=document.querySelector('#opening video');
      return v.currentTime>0||!document.querySelector('[data-film-play]').hidden;});
    const play=page.locator('[data-film-play]');if(await play.isVisible())await play.click();
    await page.waitForFunction(()=>document.querySelector('#opening video').currentTime>0);
    await modal.locator('video').evaluate(v=>{v.currentTime=v.duration-.14;});
    assert.deepEqual(await first,{ready:true,same:true,state:'ended',skipAllowed:false});
    const replay=page.evaluate(id=>window.i03ResultCase(id,'interactive'),id);
    await button.waitFor();
    const control=requiredReplays.length%2?'button':'Escape';
    if(control==='button')await button.click();else await page.keyboard.press('Escape');
    assert.deepEqual(await replay,{ready:true,same:true,state:'skipped',skipAllowed:true});
    requiredReplays.push({id,firstEscapeBlocked:true,actualEnded:true,replayControl:control});
  });
  const returnCases=[];
  for(const id of ['V02','V04'])for(const terminal of ['ended','skipped','failed']){
    await t.test(id+' held sound preserves results through '+terminal+' and release',async()=>{
      const result=await page.evaluate(async ({id,terminal})=>{
        const r=(await import('/audio/runtime.mjs')).getAudioRuntime();
        const wait=async()=>{const limit=performance.now()+4000;
          while(r.inspect().film&&performance.now()<limit)await new Promise(resolve=>setTimeout(resolve,20));};
        const proof=()=>{const s=window.xetopiaInspect(), w=s.world;
          return JSON.stringify([w.player.hp,w.keys,w.quiz,w.solvedCount,w.completed,s.campaign.bossResults,
            s.boss?.result,...[s.riddle,s.sudoku,s.grid,s.akari,s.islandFirst,s.iceFirst,...Object.values(s.horrorQuizzes)].map(b=>b.results)]);};
        await wait();await r.unlock();await r.preload(['P07']);
        const idleBy=performance.now()+4000;
        while(r.inspect().voices.some(v=>v.eventId==='P07')&&performance.now()<idleBy)await new Promise(resolve=>setTimeout(resolve,30));
        const before=proof(),cursor=r.trace().length;
        if(!await r.play('P07','result-observer'))throw Error('Return sound did not start');
        const view=await window.i03ResultCase(id,terminal);
        await wait();
        const events=r.trace().slice(cursor);
        return {id,terminal,unchanged:before===proof()&&view.same,
          once:events.filter(e=>e.kind==='return-replay'&&e.eventId==='P07').length===1,
          restored:events.some(e=>e.kind==='film-restored'&&e.id===id)};
      },{id,terminal});
      assert.ok(result.unchanged&&result.once&&result.restored);returnCases.push(result);
    });
  }
  await writeFile(join(evidence,'film-results.json'),JSON.stringify({browser:run.browser.version(),
    fixture:'in-memory replay request, real game models and player, DOM terminal matrix and six decoded replays',
    cases,requiredReplays,returnCases},null,2)+'\n');
});
