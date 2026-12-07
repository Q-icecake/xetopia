import assert from 'node:assert/strict';
import { GYARU_RIDDLE } from '../../game/minigames/choice.mjs';

export function blockFirstMoviePlay() {
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    if (this.matches('#opening video')) {
      HTMLMediaElement.prototype.play = play;
      return Promise.reject(new DOMException('Blocked for fallback check', 'NotAllowedError'));
    }
    return play.apply(this, args);
  };
}

export async function startGame(page, {audition, blockOnce}) {
  const card = page.locator('#sound-check');
  await card.waitFor();
  assert(await page.locator('#opening').isHidden());
  assert.equal(await page.locator('#canvas-host canvas').count(), 0);
  const heard = [];
  if (audition) {
    await card.locator('[data-listen]').click();
    for (const label of ['영상', '음악', '효과음']) {
      await page.waitForFunction(text =>
        document.querySelector('.sound-parts [aria-current=step]')?.textContent === text &&
        document.querySelector('.sound-meter i.lit'), label);
      heard.push(label);
    }
  }
  await card.locator('[data-start]').click();
  await card.waitFor({state:'hidden'});
  await page.locator('#opening[open][data-film=V00]').waitFor();
  const play = page.locator('[data-film-play]');
  if (blockOnce) await play.waitFor();
  else {
    await page.waitForFunction(() => {
      const v = document.querySelector('#opening video');
      return v && !v.paused && !v.muted && v.volume > 0 && v.webkitAudioDecodedByteCount > 0;
    });
    assert(await play.isHidden());
  }
  return {cardFirst:true, audibleParts:heard, simulatedBlock:blockOnce, extraPlayRequired:blockOnce};
}

export async function rewardSounds(page) {
  const dialog = page.locator('.story-quiz[open]');
  const select = async correct => {
    const opt = GYARU_RIDDLE.options.find(o => (o.id === GYARU_RIDDLE.answer) === correct);
    await dialog.locator('label').filter({hasText:opt.label}).click();
    await dialog.locator('button[type=submit]').click();
  };
  const toy = dialog.locator('[data-toy]').first();
  if (await toy.isVisible()) await toy.click();
  const hp = await page.evaluate(() => window.xetopiaInspect().world.player.hp);
  await select(false);
  await page.waitForFunction(before => window.xetopiaInspect().world.player.hp < before, hp);
  await select(true);
  await dialog.locator('[data-choice-act=next]').click();
  await page.locator('#opening[open][data-film=V02]').waitFor();
  await page.waitForFunction(() => window.releaseAudio.trace().some(e => e.kind === 'film-restored' && e.id === 'V02'));
  const ids = ['P07', 'W10', 'X03'];
  await page.waitForFunction(ids => {
    const events = window.releaseAudio.trace(), i = events.findIndex(e => e.kind === 'film-restored' && e.id === 'V02');
    return ids.every(id => events.slice(i+1).some(e => e.kind === 'return-stop' && e.eventId === id && e.natural));
  }, ids);
  const rows = await page.evaluate(ids => {
    const trace = window.releaseAudio.trace();
    const events = trace.slice(trace.findIndex(e => e.kind === 'film-begin' && e.id === 'V02'));
    const restored = events.findIndex(e => e.kind === 'film-restored' && e.id === 'V02');
    return ids.map(id => {
      const starts = events.filter(e => e.kind === 'start' && e.eventId === id);
      return {id, starts:starts.length, afterRestore: starts.length === 1 && events.indexOf(starts[0]) > restored,
        delayMs:starts.length ? Math.round((starts[0].audioTime - events[restored].atAudio)*1000) : null};
    });
  }, ids);
  assert(rows.every(r => r.starts === 1 && r.afterRestore && r.delayMs >= 0));
  return rows;
}

export async function corner(page) {
  await page.setViewportSize({width:1366,height:768});
  const element = await page.locator('iframe.xeto-guide-frame').elementHandle();
  const frame = await element.contentFrame();
  const guide = frame.locator('#xeto-gyaru-reasoning');
  await guide.locator('[data-act=intro-skip]').click();
  await guide.locator('[data-act=start]').click();
  for (const phase of ['rule-row','rule-column','rule-box']) {
    const rule = frame.locator('[data-phase="' + phase + '"]');
    await rule.waitFor();
    const digits = rule.locator('[data-act=digit]');
    const next = rule.locator('[data-act=next-rule]');
    const options = await digits.count();
    for (let i = 0; i < options && !await next.isVisible(); i++) await digits.nth(i).click();
    await next.click();
  }
  await frame.locator('[data-phase=corner]').waitFor();
  await frame.evaluate(async () => { await document.fonts.ready; });
  const samples = [];
  for (const extreme of [0,.45]) {
    const sample = await frame.evaluate(geometry, {phase:'corner',key:'gyaruSudokuGuideV3',extreme});
    assert(sample.inside && sample.cells === 16 && sample.overlapPx2 === 0);
    samples.push(sample);
  }
  return {viewport:[1366,768], samples};
}

function geometry({phase,key,extreme}){
  const root=document.getElementById('xeto-gyaru-reasoning'),coach=root.querySelector('.gg-coach');
  const board=coach.closest('.gg-board'),target=board.querySelector('.gg-next');
  const area=[...board.querySelectorAll('.gg-'+phase)];
  const state=window.openai.widgetState.privateContent[key];
  if(root.dataset.phase!==phase||!['corner','ring'].includes(phase))throw Error('Guide phase changed');
  if(state[phase]?.length||board.querySelector('.gg-counted.gg-'+phase))throw Error('Guide already marked');
  if(!target||area.length!==16)throw Error('Guide target or counting area missing');
  const animation=coach.getAnimations().find(a=>a.animationName==='gg-coach-tap');
  if(animation){animation.pause();animation.currentTime=animation.effect.getTiming().duration*extreme;}
  const rect=e=>e.getBoundingClientRect(),body=rect(coach);
  // CSSOM exposes the computed pseudo style. A nonpainting twin gives its rotated border box.
  const style=getComputedStyle(coach,'::before'),probe=document.createElement('i');
  for(const prop of ['position','box-sizing','left','right','top','bottom','width','height','border',
    'padding','margin','rotate','translate','transform','transform-origin']){
    probe.style.setProperty(prop,style.getPropertyValue(prop));
  }
  probe.style.visibility='hidden';coach.append(probe);
  const tail=rect(probe);probe.remove();
  const overlap=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*
    Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
  const shared={left:Math.max(body.left,tail.left),right:Math.min(body.right,tail.right),
    top:Math.max(body.top,tail.top),bottom:Math.min(body.bottom,tail.bottom)};
  const hit=e=>overlap(body,rect(e))+overlap(tail,rect(e))-overlap(shared,rect(e));
  const fixed=!!document.querySelector('style[data-sudoku-coach]');
  const tip=fixed&&phase==='corner'?[tail.left,(tail.top+tail.bottom)/2]:
    [(tail.left+tail.right)/2,fixed?tail.bottom:tail.top];
  const t=rect(target),gap=Math.hypot(Math.max(0,t.left-tip[0],tip[0]-t.right),Math.max(0,t.top-tip[1],tip[1]-t.bottom));
  return {cells:area.length,overlapPx2:Math.max(...area.map(hit)),targetPx2:hit(target),tipGap:gap,
    inside:[body,tail].every(b=>b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight),
    controlsPx2:Math.max(0,...[...root.querySelectorAll('h1,h2,h3,.gg-prompt,.gg-subtitle,.gg-region-label,.gg-dock,button:not(.gg-cell)')].map(hit))};
}
