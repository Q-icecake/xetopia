// Targeted regression: erasing on the lower proof board must not jump to the upper one.
async (page) => {
  const measurements=[];
  await page.goto('http://127.0.0.1:5173/');await page.locator('[data-act="close"]').click();
  for(const width of [390,320]) {
    await page.setViewportSize({width,height:width===390?844:568});
    await page.evaluate(async()=>{
      const {mountMinigame}=await import('./sudoku.mjs');const {SudokuSession}=await import('./logic/session.mjs');
      const {LINE_IDS,BOX_IDS}=await import('./logic/learning.mjs');const {puzzles}=await(await fetch('./data/puzzles.proposed.json')).json();
      const context={stageId:'qa',slotId:'qa.focus',attemptId:crypto.randomUUID()};
      const model=new SudokuSession(puzzles[0],context);model.interact('skip');model.interact('proof-open');
      LINE_IDS.forEach(id=>model.interact('proof-line',id));model.interact('advance');BOX_IDS.forEach(id=>model.interact('proof-box',id));model.interact('advance');
      window.__focusController=mountMinigame(document.querySelector('#puzzle-container'),{...context,puzzle:puzzles[0],snapshot:model.getSnapshot()},()=>{});model.destroy();
      document.querySelector('dialog').addEventListener('pointerdown',()=>{window.__scrollBefore=document.querySelector('dialog').scrollTop},{once:true});
    });
    await page.locator('.su-board-section').last().locator('[data-act="proof-remove"][data-value="top"]').click();
    const m=await page.evaluate(()=>({before:window.__scrollBefore,after:document.querySelector('dialog').scrollTop,focusBoard:[...document.querySelectorAll('.su-board-section')].indexOf(document.activeElement.closest('.su-board-section')),removed:window.__focusController.getSnapshot().learning.proof.removed}));
    if(m.focusBoard!==1 || Math.abs(m.after-m.before)>1 || m.removed.join(',')!=='top')throw Error(`proof focus jumped at ${width}: ${JSON.stringify(m)}`);
    measurements.push({width,...m});await page.evaluate(()=>window.__focusController.destroy());
  }
  await page.setViewportSize({width:960,height:600});await page.reload();await page.locator('[data-act="select"]').waitFor();
  return {status:'passed',checks:['390/320 proof erasure keeps keyboard focus on the same board without scrolling to the other board'],measurements};
}
