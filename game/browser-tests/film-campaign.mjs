// Run the CP16 route and boss drivers unchanged. Allow the real first opening
// to run to its natural end, then inspect the film on the driver's new game.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';

let firstReveal;
export async function checkOpening(page, navigate, url) {
  await page.addInitScript(() => {
    new MutationObserver(records => {
      const layer = document.querySelector('#opening');
      if (!layer?.hidden || !records.some(r => r.target === layer)) return;
      const viewport = layer.parentElement;
      if (!viewport.classList.contains('revealing-opening')) return;
      window.campaignReveal = ['.world-objective','.world-hud','.world-guidance'].map(selector => {
        const style = getComputedStyle(viewport.querySelector(selector));
        return [style.animationName, style.animationDelay, style.animationDuration];
      });
    }).observe(document,{subtree:true, attributes:true, attributeFilter:['hidden']});
  });
  const response = await navigate(url);
  await page.waitForFunction(() => window.xetopiaInspect?.().film.V00.state === 'playing');
  const first = await page.evaluate(() => window.xetopiaInspect());
  assert.equal(first.world.steps,0);
  assert.equal(first.film.V00.skipAllowed,false);
  await page.waitForFunction(() => window.xetopiaInspect().film.V00.state === 'ended',null,{timeout:100000});
  firstReveal = await page.evaluate(() => window.campaignReveal);
  assert.deepEqual(firstReveal, ['0s','0.15s','0.3s'].map(delay => ['opening-hud-in', delay, '0.2s']));
  return response;
}
export async function checkNewGame(page, dir, errors) {
  await page.getByRole('button',{name:'건너뛰기'}).waitFor();
  const state = await page.evaluate(() => window.xetopiaInspect());
  assert.equal(state.film.V00.skipAllowed,true);
  assert.equal(state.world.steps,0);
  await page.screenshot({path:dir+'/new-game-opening.png'});
  await page.getByRole('button',{name:'건너뛰기'}).click();
  await page.waitForFunction(() => window.xetopiaInspect().film.V00.state === 'skipped' && window.campaignReveal);
  const newGameReveal = await page.evaluate(() => window.campaignReveal);
  assert.deepEqual(newGameReveal, firstReveal);
  assert.deepEqual(errors,[]);
  await writeFile(dir+'/opening.json',JSON.stringify({first:'natural ended',firstReveal,newGame:state.film.V00,newGameReveal,errors},null,2));
}

if (new URL(process.argv[1], 'file:///').pathname.endsWith('film-campaign.mjs')) {
  if (!process.env.XETOPIA_URL || !process.env.XETOPIA_EVIDENCE) throw Error('Set checkpoint URL and evidence path');
  const target = new URL('./guide-campaign.mjs',import.meta.url).href;
  registerHooks({load(url,ctx,next) {
    const result = next(url,ctx);
    if (url !== target) return result;
    const begin = 'const reports=', end = 'assert.deepEqual(external,[]);';
    const source = result.source.toString();
    assert.ok(source.includes(begin) && source.includes(end));
    const setup = `const navigate=page.goto.bind(page);
      page.goto = url => checkOpening(page,navigate,url);
      const filmErrors=[];
      page.on('console',m=>{if(m.type()==='error')filmErrors.push(m.text());});
      page.on('pageerror',e=>filmErrors.push(String(e)));
      `;
    return {...result,source:
      `import {checkOpening,checkNewGame} from '${import.meta.url}';\n`+
      source.replace(begin,setup+begin).replace(end,end+'await checkNewGame(page,outputDir,filmErrors);')};
  }});
  import(target).catch(error => { console.error(error); process.exitCode=1; });
}
