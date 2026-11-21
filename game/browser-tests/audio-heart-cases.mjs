// The ordinary comparison runs use the clean guide driver. This extra pass exercises actual mistakes.
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {guideFrame, solveGuide as solveWithMistakes} from './guide-driver.mjs?with-mistakes';
export {guideFrame};

const rows = [];
async function cursor(page) {
  return page.evaluate(async () => {
    const audio = (await import('/audio/runtime.mjs')).getAudioRuntime();
    return {hp:window.xetopiaInspect().world.player.hp, trace:audio.trace().length, events:window.audioProbe.events.length};
  });
}
async function checkWindow(page, before, label, lost) {
  // Allow the full S86 target interval and the existing 150 ms feedback cooldown between clicks.
  await page.waitForTimeout(350);
  const result = await page.evaluate(async before => {
    const audio = (await import('/audio/runtime.mjs')).getAudioRuntime();
    const trace = audio.trace().slice(before.trace);
    const starts = trace.filter(r => r.kind === 'start' && ['P03','W06'].includes(r.eventId));
    const hearts = window.audioProbe.events.slice(before.events).filter(r => r.name === 'heart:lost');
    return {hp:window.xetopiaInspect().world.player.hp, starts, hearts};
  },before);
  const wrong = result.starts.filter(s => s.eventId === 'P03');
  const damage = result.starts.filter(s => s.eventId === 'W06');
  const gapMs = damage.length && wrong.length ? (damage[0].audioTime - wrong.at(-1).audioTime) * 1000 : null;
  rows.push({label, beforeHP:before.hp, ...result, gapMs});
  await writeFile(join(process.env.XETOPIA_EVIDENCE,'heart-cases.json'),JSON.stringify(rows,null,2));
  assert.equal(wrong.length,1,label + ' wrong feedback');
  assert.equal(result.hearts.length,Number(lost),label + ' published damage');
  assert.equal(result.hp,before.hp - Number(lost),label + ' HP');
  assert.equal(damage.length,Number(lost),label + ' S86 starts');
  if(lost){
    assert(damage[0].nativeAt >= result.hearts[0].at,label + ' publication before scheduling');
    assert(Math.abs(gapMs-120) <= 10,label + ' audio gap ' + gapMs);
  }
}
export async function quizCases(page) {
  const submit = page.locator('.story-quiz button[type=submit]');
  for(const [label, lost] of [['empty',false],['new',true],['repeat',false]]){
    const before = await cursor(page);
    if(label === 'new') await page.locator('.story-quiz input[value="crown"]').check();
    await submit.click();
    await checkWindow(page,before,'quiz-'+label,lost);
  }
}
export async function solveGuide(page, kind, options) {
  const frame = await guideFrame(page);
  const check = frame.locator(kind === 'sudoku' ? '[data-act="b-check"]' : '[data-act="check"]').first();
  let practiceEnd;
  return solveWithMistakes(page,kind,{...options, capture:async (k,label) => {
    if(label === 'practice'){
      await options.capture(k,label);
      const before = await cursor(page);
      await check.click();
      await checkWindow(page,before,kind+'-practice',false);
      practiceEnd = await cursor(page);
    }else if(label === 'challenge-wrong'){
      await checkWindow(page,practiceEnd,kind+'-challenge',true);
      const before = await cursor(page);
      await check.click();
      await checkWindow(page,before,kind+'-repeated-board',false);
    }else await options.capture(k,label);
  }});
}
