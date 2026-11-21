import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';

const {chromium} = createRequire(new URL('../browser-tests/package.json',import.meta.url))('playwright');
test('no film outcome awards a game result in the shipped campaign', async t => {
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
      const [before,after]=await page.evaluate(()=>[window.beforeOpening,window.afterOpening]);
      assert.ok(before);
      assert.deepEqual(after,before);
      assert.equal(after.world.elapsedMs,0);
      assert.equal(after.world.completed,false);
      assert.equal(after.world.solvedCount,0);
      assert.deepEqual(after.world.quiz,{riddle:false,math:false});
      assert.deepEqual(after.world.keys,{key1:false,key2:false});
      assert.deepEqual(after.campaign.bossResults,[]);
      assert.ok(after.bridges.every(results=>results.length===0));
    } finally {await page.close();}
  });
});
