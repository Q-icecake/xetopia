// Playwright MCP browser_run_code_unsafe({filename:absolutePath}); not a node CLI.
async (page) => {
  const url = 'http://127.0.0.1:5173';
  const output = 'C:/Users/q_ice/OneDrive/Main/Codex/수과탐게임/docs/evidence/dev-menu';
  const checks = [], errors = [], failedRequests = [], externalRequests = [], metrics = {};
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const pass = name => checks.push(name);
  const state = () => page.evaluate(async () => (await import('/dev/menu.mjs')).getTestMenuState());
  const act = name => page.locator(`[data-act="${name}"]`).click();
  const waitLearn = n => page.locator(`dialog[data-view="learn"][data-step="${n}"]`).waitFor();
  const waitMain = () => page.locator('dialog[data-view="main"]').waitFor();
  const openSudoku = async () => { await page.locator('#open-sudoku').click(); await page.locator('dialog[open]').waitFor(); };
  const pick = (d,n) => page.locator(`label:has(input[data-digit="${d}"][value="${n}"])`).click();
  const solve = async () => { for (const [d,n] of [[5,2],[1,1],[3,3]]) await pick(d,n); await page.locator('button[type="submit"]').click(); };
  const shot = name => page.screenshot({path:`${output}/${name}.png`,fullPage:false});
  const boss = () => page.frames().find(f => f.url().includes('/reference/seunghan-boss.html'));
  const openBoss = async () => { await page.locator('#open-boss').click(); await page.frameLocator('iframe').locator('#play').waitFor(); return boss(); };
  const onError = e => errors.push(String(e));
  const onConsole = m => { if(m.type()==='error') errors.push(m.text()); };
  const onFailed = r => failedRequests.push(r.url());
  const onRequest = r => { if(!r.url().startsWith(url+'/')) externalRequests.push(r.url()); };
  page.on('pageerror',onError); page.on('console',onConsole); page.on('requestfailed',onFailed); page.on('request',onRequest);
  let failure = null;
  try {
    await page.setViewportSize({width:960,height:600});
    await page.goto(url+'/dev/');
    assert((await state()).active===null && await page.locator('#menu-view').isVisible(),'menu opens without launching a hidden game');
    assert(await page.locator('#menu-view button').count()===2,'only two runnable parts');
    await page.locator('.pending summary').click();
    assert(await page.locator('.pending button').count()===0 && (await page.locator('.pending').innerText()).includes('실행 검증'),'pending content is not disguised as playable');
    await page.locator('.pending summary').click();
    await shot('menu-960'); pass('menu distinguishes two runnable prototypes from planning/data-only parts');

    await openSudoku(); await waitLearn(0);
    assert(await page.locator('button').filter({hasText:/시작|다음/}).count()===0,'sudoku still has no start/next gate');
    assert((await state()).context.slotId==='dev.sudoku','test-only identity');
    await act('select'); await page.keyboard.press('3'); await waitLearn(1);
    await shot('sudoku-960'); await act('close');
    let s=await state();
    assert(s.snapshot.learning.filled[0]===3 && s.results.length===1 && s.results[0].outcome==='cancelled' && s.solvedCount===0,'partial lesson close records cancellation, not success');
    assert(await page.locator('dialog').count()===0,'dialog is destroyed on close');
    pass('same mount API, immediate lesson, partial progress saved and real cancellation returned');

    let f=await openBoss();
    assert(await page.locator('iframe').getAttribute('sandbox')==='allow-scripts','opaque origin sandbox');
    const isolated=await f.evaluate(()=>{try { void parent.document.body; return false; } catch(e) { return e.name==='SecurityError'; }});
    assert(isolated,'boss cannot read the host');
    await f.evaluate(()=>parent.postMessage({outcome:'solved',moduleId:'kanghee-sudoku'},'*'));
    assert((await state()).solvedCount===0,'iframe message cannot award a puzzle completion');
    await f.locator('#play').click();
    let before=await f.evaluate(()=>({x:game.p.x,hp:game.p.hp,boss:game.b.hp,state:game.state}));
    assert(before.hp===8 && before.boss===12 && before.state==='playing','submitted balance unchanged');
    await page.keyboard.down('d'); await page.waitForTimeout(160); await page.keyboard.up('d');
    assert((await f.evaluate(()=>game.p.x))>before.x,'boss movement responds to real keyboard');
    await page.keyboard.press('Space');
    assert(await f.evaluate(()=>game.p.vy<0 || game.p.y<422),'boss jumps');
    await page.keyboard.press('p');
    assert(await f.evaluate(()=>game.state==='paused'),'pause works');
    const pausedTime=await f.evaluate(()=>game.time); await page.waitForTimeout(120);
    assert(await f.evaluate(t=>game.time===t,pausedTime),'paused simulation freezes');
    await f.locator('#game').scrollIntoViewIfNeeded();
    await shot('boss-960-paused');
    await page.setViewportSize({width:1280,height:800});
    await f.locator('#game').scrollIntoViewIfNeeded(); await shot('boss-1280-paused');
    pass('original boss runs in isolation with HP8/12, movement, jump and pause; no fake common result');

    const savedResults=(await state()).results.length;
    await page.locator('#boss-view [data-part="sudoku"]').click(); await waitLearn(1);
    assert(f.isDetached() && await page.locator('iframe').count()===0,'switch discards boss document');
    assert((await state()).snapshot.learning.filled[0]===3 && (await state()).results.length===savedResults,'boss switching preserves lesson without inventing a result');
    await act('skip'); await waitMain(); await pick(5,0); await act('hint'); await act('proof-open');
    await page.locator('[data-act="proof-line"][data-value="r0"]').click();
    await act('close'); await openSudoku();
    s=await state();
    assert(s.snapshot.answers[5]===0 && s.snapshot.hintStage===1 && s.snapshot.learning.view==='proof' && s.snapshot.learning.proof.lines.includes('r0'),'main answer, hint, proof restored');
    assert(s.solvedCount===0,'learning and proof not completed game');
    await act('proof-back'); await waitMain();
    await page.locator('button[type="submit"]').click();
    assert((await state()).active==='sudoku' && !(await state()).solved,'incomplete answer remains open');
    pass('cross-part resume keeps teaching, answers, hints and proof; education cannot award completion');

    // A host replacing the puzzle while its success feedback is pending must not get a late result.
    await solve(); const countBefore=(await state()).results.length;
    await page.evaluate(async() => (await import('/dev/menu.mjs')).openPart('boss'));
    await page.frameLocator('iframe').locator('#play').waitFor();
    await page.waitForTimeout(1350);
    s=await state();
    assert(s.results.length===countBefore && s.solvedCount===0 && s.snapshot.state==='solved-feedback','destroy cancels success timer and stores verified feedback');
    await page.locator('#boss-view [data-part="sudoku"]').click();
    await page.locator('dialog.su-solved').waitFor();
    await page.locator('dialog').waitFor({state:'detached'});
    s=await state();
    assert(s.solvedCount===1 && s.results.length===countBefore+1 && s.results.at(-1).outcome==='solved','verified feedback resumes and completes exactly once');
    assert(s.results.at(-1).stageId==='dev-test' && s.results.at(-1).slotId==='dev.sudoku','completion stays in developer slot');
    pass('host replacement cancels delayed success; resume revalidates and returns exactly one test result');

    await openSudoku(); await waitMain();
    s=await state();
    assert(s.snapshot.learning.status==='skipped' && Object.values(s.snapshot.answers).every(v=>v===null) && s.snapshot.hintStage===0,'replay preserves skip but resets answer and hints');
    await solve(); await act('close');
    await page.waitForTimeout(1350);
    s=await state();
    assert(s.solvedCount===2 && s.results.filter(r=>r.outcome==='solved').length===2,'closing success does not duplicate completion');
    pass('same-page replay does not repeat teaching; closing success returns solved only once');

    await openSudoku(); await waitMain(); await act('replay'); await waitLearn(0);
    await act('select'); await page.keyboard.press('3');
    const countBeforeDestroy=(await state()).results.length;
    await page.evaluate(async()=>{const m=await import('/dev/menu.mjs');m.suspendActive();m.suspendActive();});
    await page.waitForTimeout(550);
    assert(await page.locator('dialog').count()===0 && (await state()).results.length===countBeforeDestroy,'external cleanup emits nothing, including lesson transition');
    await openSudoku(); await waitLearn(1); await act('close');
    for(let i=0;i<3;i++) { await openSudoku(); await act('close'); f=await openBoss(); await page.locator('#back-menu').click(); assert(f.isDetached(),'boss frame disposed on back'); }
    await page.keyboard.press('d'); await page.keyboard.press('f');
    assert((await state()).active===null && await page.locator('iframe,dialog').count()===0,'no orphan frame/dialog or key-triggered reopen');
    assert((await state()).solvedCount===2,'repeated mounts and keys do not solve');
    pass('lesson timers clean up, accepted fill resumes, repeated part mounts leave no orphan listeners/documents');

    for(const size of [{width:960,height:600},{width:390,height:844},{width:320,height:568}]) {
      await page.setViewportSize(size);
      await page.locator('.pending summary').click();
      await page.locator('.pending dt').last().scrollIntoViewIfNeeded();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'menu has no horizontal overflow');
      await page.locator('.pending summary').click();
      await page.locator('#open-sudoku').scrollIntoViewIfNeeded();
      await shot('menu-'+size.width);
      await openSudoku();
      const box=await page.locator('dialog').boundingBox();
      metrics['sudoku'+size.width]=box;
      assert(box.width<=size.width && box.height<=size.height,'dialog fits viewport');
      await page.locator('[data-act="digit"]').last().scrollIntoViewIfNeeded();
      await shot('sudoku-'+size.width);
      await act('close');
    }
    pass('960x600, 390x844 and 320x568 menu and sudoku controls remain reachable without horizontal overflow');

    // A late data response must never reopen a part that the user already left.
    await page.setViewportSize({width:960,height:600}); await page.goto(url+'/dev/');
    let release, requestedResolve;
    const gate=new Promise(resolve=>{release=resolve});
    const requested=new Promise(resolve=>{requestedResolve=resolve});
    await page.route('**/data/puzzles.proposed.json',async route=>{requestedResolve();await gate;await route.continue();});
    await page.locator('#open-sudoku').click(); await requested;
    await page.evaluate(async()=>(await import('/dev/menu.mjs')).openPart('sudoku'));
    assert((await state()).loading,'duplicate open remains one pending launch');
    await openBoss(); release();
    await page.waitForResponse('**/data/puzzles.proposed.json');
    await page.waitForTimeout(100);
    assert((await state()).active==='boss' && await page.locator('dialog').count()===0,'late fetch cannot mount stale sudoku');
    await page.unroute('**/data/puzzles.proposed.json'); await page.locator('#back-menu').click();
    await openSudoku(); await waitLearn(0); await act('close');
    pass('duplicate launch and delayed data responses cannot reopen a replaced game');

    await page.goto(url+'/dev/');
    await page.route('**/data/puzzles.proposed.json',route=>route.fulfill({status:200,contentType:'application/json',body:'broken JSON'}));
    await page.locator('#open-sudoku').click(); await page.locator('#load-error').waitFor({state:'visible'});
    assert((await state()).active===null && (await state()).results.length===0 && await page.locator('#open-sudoku').isEnabled(),'bad JSON fails closed with retry');
    await page.unroute('**/data/puzzles.proposed.json');
    await openSudoku(); await waitLearn(0); await act('skip'); await act('close');
    await page.reload();
    assert((await state()).snapshot===null && (await state()).solvedCount===0,'no unrequested permanent save');
    pass('load failure can retry; refresh intentionally clears page-only progress');

    await page.goto(url+'/'); await page.locator('dialog[data-view="learn"][data-step="0"]').waitFor();
    assert(await page.locator('#open-puzzle').isHidden(),'standalone remains instant entry');
    await act('close'); await page.locator('.dev-details summary').click();
    await page.getByRole('link',{name:'파트별 테스트 메뉴'}).click();
    assert(page.url()===url+'/dev/','standalone links to working menu route');
    pass('standalone sudoku still auto-opens, with a working separate developer-menu link');

    const head=await page.request.head(url+'/dev/');
    const post=await page.request.post(url+'/dev/');
    const outside=await page.request.get(url+'/%2e%2e%2fREADME.md');
    assert(head.status()===200 && post.status()===405 && outside.status()===403,'directory route preserves methods and path confinement');
    pass('new directory route works without exposing parent files or allowing writes');
    assert(errors.length===0 && failedRequests.length===0 && externalRequests.length===0,'no console/page errors, failed resources or external requests');
    pass('browser errors, failed resources and external requests: zero');
    await page.setViewportSize({width:960,height:600}); await page.goto(url+'/dev/');
    await shot('menu-final');
  } catch(e) { failure=String(e?.stack ?? e); }
  finally {
    page.off('pageerror',onError); page.off('console',onConsole); page.off('requestfailed',onFailed); page.off('request',onRequest);
  }
  return {status:failure?'failed':'passed',checks,metrics,errors,failedRequests,externalRequests,failure};
}
