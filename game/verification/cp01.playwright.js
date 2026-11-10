// Run via Playwright MCP; all world progression uses the real keyboard / puzzle UI.
async (page) => {
  const url='http://127.0.0.1:5173/checkpoints/cp01-r1/';
  const root='C:/Users/q_ice/OneDrive/Main/Codex/수과탐게임/docs/evidence/cp01';
  const checks=[], errors=[], failed=[], external=[], metrics={};
  const assert=(ok,message)=>{if(!ok)throw Error(message);};
  const state=()=>page.evaluate(()=>window.xetopiaInspect());
  const act=name=>page.locator(`[data-act="${name}"]`).click();
  const pass=name=>checks.push(name);
  const shot=name=>page.screenshot({path:`${root}/${name}.png`});
  const pick=(d,n)=>page.locator(`label:has(input[data-digit="${d}"][value="${n}"])`).click();
  const correct=async()=>{for(const [d,n]of [[5,2],[1,1],[3,3]])await pick(d,n);};
  const walk=async x=>{const before=(await state()).world.player.x,key=x>before?'d':'a';await page.keyboard.down(key);try{await page.waitForFunction(({x,key})=>{const p=window.xetopiaInspect().world.player;return key==='d'?p.x>=x:p.x<=x;},{x,key},{timeout:8000});}finally{await page.keyboard.up(key);}};
  const open=async()=>{await page.keyboard.press('e');await page.locator('dialog[open]').waitFor();};
  const onError=e=>errors.push(String(e));
  const onConsole=m=>{if(m.type()==='error')errors.push(m.text());};
  const onFailed=r=>failed.push(r.url());
  const onRequest=r=>{if(!r.url().startsWith('http://127.0.0.1:5173/'))external.push(r.url());};
  page.on('pageerror',onError);page.on('console',onConsole);page.on('requestfailed',onFailed);page.on('request',onRequest);
  let failure=null;
  try {
    await page.setViewportSize({width:960,height:600});await page.goto(url);await page.locator('canvas').waitFor();
    assert((await state()).world.mode==='world' && await page.locator('dialog').count()===0,'direct playable entry');
    assert(await page.getByRole('button',{name:/시작/}).count()===0,'no start page');
    metrics.canvas=await page.locator('canvas').boundingBox();await shot('entry');
    await page.keyboard.press('e');assert(await page.locator('dialog').count()===0,'remote interaction cannot open');
    await page.keyboard.press('Space');await page.waitForTimeout(150);assert((await state()).world.player.y<440,'jump input moves character');
    await page.waitForTimeout(700);await walk(681);
    await page.keyboard.down('d');await page.waitForTimeout(300);await page.keyboard.up('d');
    assert((await state()).world.player.x===682 && !(await state()).world.gateOpen,'gate is physically locked');
    pass('instant play, movement/jump, proximity and real locked gate');

    await walk(422);await shot('device');await open();
    let s=await state();const frozen=s.world;
    assert(s.held.length===0 && s.world.mode==='puzzle','opening clears world input');
    await page.keyboard.down('d');await page.waitForTimeout(250);await page.keyboard.up('d');
    s=await state();assert(s.world.elapsedMs===frozen.elapsedMs && JSON.stringify(s.world.player)===JSON.stringify(frozen.player) && JSON.stringify(s.world.platforms)===JSON.stringify(frozen.platforms),'world and platform freeze behind active lesson');
    await shot('sudoku-open');
    await act('select');await page.keyboard.press('8');assert(await page.locator('.su-conflict').count()===2,'duplicate feedback remains');
    await page.keyboard.press('3');await page.locator('dialog[data-step="1"]').waitFor();
    await page.keyboard.press('Escape');
    s=await state();assert(s.world.mode==='world' && !s.world.gateOpen && s.puzzle.snapshot.learning.filled[0]===3 && s.puzzle.results.at(-1).outcome==='cancelled','lesson close retains progress, does not pause again or solve');
    assert(s.world.player.x===s.world.safe.x && s.held.length===0,'safe return and no held keys');
    pass('live lesson, world freeze, duplicate feedback, Esc return and education snapshot');

    await open();await page.locator('dialog[data-step="1"]').waitFor();await act('skip');
    for(let i=0;i<3;i++)await act('hint');
    assert(!(await state()).world.gateOpen,'all hints cannot solve');
    for(const d of [5,1,3])await pick(d,0);await page.locator('button[type="submit"]').click();
    assert((await state()).puzzle.snapshot.state==='playing' && !(await state()).world.gateOpen,'wrong submission remains closed');
    await correct();await act('close');
    assert(!(await state()).world.gateOpen,'correct but unsubmitted answers cannot solve');
    await open();assert((await state()).puzzle.snapshot.answers[3]===3,'answers restored');
    await act('proof-open');await page.locator('[data-act="proof-line"][data-value="r0"]').click();await act('close');
    await open();assert((await state()).puzzle.snapshot.learning.proof.lines.includes('r0'),'proof selection restored');
    await act('proof-back');await act('close');
    pass('hints and wrong/unsubmitted answers cannot unlock; answer and proof state restore');

    await page.keyboard.press('Escape');const paused=(await state()).world;
    await page.waitForTimeout(250);assert((await state()).world.elapsedMs===paused.elapsedMs,'pause freezes clock');
    await page.keyboard.press('Escape');assert((await state()).world.mode==='world','Escape resumes from focused pause button');
    await page.keyboard.down('d');await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.keyboard.up('d');
    assert((await state()).world.mode==='paused' && (await state()).held.length===0,'blur handler pauses and clears input');
    await page.locator('#resume').click();await walk(422);
    pass('pause/resume including focused buttons; simulated blur clears input');

    await open();await page.locator('button[type="submit"]').click();
    assert((await state()).puzzle.snapshot.state==='solved-feedback' && !(await state()).world.gateOpen,'feedback is still inside puzzle');
    await shot('answer-feedback');await act('close');await page.waitForTimeout(1350);
    s=await state();assert(s.world.gateOpen && s.world.solvedCount===1 && s.puzzle.results.filter(r=>r.outcome==='solved').length===1,'success close applies once');
    assert(s.puzzle.results.at(-1).slotId==='training.sudoku','training identity only');
    await page.keyboard.press('e');assert(await page.locator('dialog').count()===0,'solved device does not remount');
    await shot('gate-open');await walk(852);await page.keyboard.press('e');
    assert((await state()).world.completed && (await state()).world.mode==='finished','actual walk through gate reaches exit');await shot('exit');
    pass('verified result opens gate exactly once and actual movement reaches exit');

    // New room, actual solved feedback, then host disposal before the timer fires.
    await page.goto(url);await page.locator('canvas').waitFor();await walk(422);await open();await act('skip');await correct();await page.locator('button[type="submit"]').click();
    await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await page.waitForTimeout(1350);
    s=await state();assert(s.disposed && s.puzzle.disposed && s.puzzle.results.length===0 && !s.world.gateOpen,'external disposal does not award pending success');
    assert(await page.locator('dialog,canvas').count()===0,'external disposal removes canvas and dialog');
    pass('external shutdown clears Phaser, dialog, events and success reservation without a result');

    for(const size of [{width:390,height:844},{width:320,height:568}]) {
      await page.setViewportSize(size);await page.goto(url);await page.locator('canvas').waitFor();await walk(422);await open();
      const box=await page.locator('dialog').boundingBox();metrics['dialog'+size.width]=box;
      assert(box.width<=size.width && box.height<=size.height,'puzzle stays inside small viewport');
      await page.locator('[data-act="digit"]').last().scrollIntoViewIfNeeded();await shot('lesson-'+size.width);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow');
      await act('close');await page.locator('#pause').click();await page.locator('#resume').click();
      assert((await state()).world.mode==='world','small-screen pause controls reachable');
    }
    pass('390/320 puzzle keypad, close and world pause controls remain reachable');
    assert(!errors.length && !failed.length && !external.length,'zero browser errors or failed/external requests');
    pass('no browser errors, failed resources or external requests');
    await page.setViewportSize({width:960,height:600});await page.goto(url);await page.locator('canvas').waitFor();
  } catch(e) {failure=String(e?.stack??e);}
  finally {page.off('pageerror',onError);page.off('console',onConsole);page.off('requestfailed',onFailed);page.off('request',onRequest);}
  return {status:failure?'failed':'passed',checks,metrics,errors,failed,external,failure};
}
