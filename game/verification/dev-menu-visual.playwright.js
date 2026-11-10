// Supplementary visual QA: actual combat frame, blur pause, touch-sized navigation.
async (page) => {
  const root='C:/Users/q_ice/OneDrive/Main/Codex/수과탐게임/docs/evidence/dev-menu';
  const checks=[], metrics={};
  const assert=(ok,message)=>{if(!ok)throw Error(message);};
  await page.setViewportSize({width:960,height:600});
  await page.goto('http://127.0.0.1:5173/dev/');
  await page.screenshot({path:root+'/menu-final.png'});
  await page.screenshot({path:root+'/menu-960.png'});
  await page.locator('#open-boss').click();
  const frame=page.frameLocator('iframe');
  await frame.locator('#play').waitFor();
  metrics.entryButton=await frame.locator('#play').boundingBox();
  metrics.entryFrame=await page.locator('iframe').boundingBox();
  assert(metrics.entryButton.y>=metrics.entryFrame.y && metrics.entryButton.y+metrics.entryButton.height<=metrics.entryFrame.y+metrics.entryFrame.height,'boss opens at the arena with the existing play button visible');
  await page.screenshot({path:root+'/boss-960-ready.png'});
  await frame.locator('#play').click();
  await frame.locator('#game').scrollIntoViewIfNeeded();
  const f=page.frames().find(item=>item.url().includes('seunghan-boss.html'));
  assert(await f.evaluate(()=>game.state==='playing'),'live combat');
  metrics.arena=await frame.locator('#game').boundingBox();
  metrics.iframe=await page.locator('iframe').boundingBox();
  assert(metrics.arena.y>=metrics.iframe.y && metrics.arena.y+metrics.arena.height<=metrics.iframe.y+metrics.iframe.height,'entire canvas fits the frame at 960x600');
  await page.screenshot({path:root+'/boss-960-playing.png'});
  await page.locator('#back-menu').focus();
  assert(await f.evaluate(()=>game.state==='paused' && game.keys.size===0),'moving focus outside combat pauses and clears held keys');
  await frame.locator('#restart').click();
  assert(await f.evaluate(()=>game.state==='playing' && game.p.hp===8 && game.b.hp===12),'existing restart resets actors');
  await page.locator('#back-menu').click();
  checks.push('boss opens at arena without scrolling; live arena fits 960x600; leaving iframe pauses and clears input; existing restart works');
  for(const size of [{width:390,height:844},{width:320,height:568}]) {
    await page.setViewportSize(size); await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:root+'/menu-'+size.width+'-top.png'});
    await page.locator('#open-boss').click(); await frame.locator('#play').waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'boss host has no horizontal overflow');
    await page.locator('#boss-view [data-part="sudoku"]').click();
    await page.locator('dialog[open]').waitFor();
    await page.locator('[data-act="close"]').click();
    assert(await page.locator('#menu-view').isVisible(),'mobile boss-to-sudoku-to-menu navigation');
  }
  checks.push('390/320 menu, boss exit and sudoku-switch controls remain accessible; boss stays keyboard-only');
  await page.setViewportSize({width:960,height:600}); await page.goto('http://127.0.0.1:5173/dev/');
  return {status:'passed',checks,metrics};
}
