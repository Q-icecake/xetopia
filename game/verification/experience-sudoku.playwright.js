// Playwright MCP browser_run_code_unsafe({filename:absolutePath}); not a node CLI.
async (page, options={}) => {
  const root=options.outputDir??'docs/evidence/cp10';
  const origin=new URL(options.baseURL??'http://127.0.0.1:5173/').origin;
  const checks=[], metrics={}, errors=[], failedRequests=[], externalRequests=[];
  const assert=(ok,message)=>{if(!ok)throw Error(message)};
  const pass=name=>checks.push(name);
  const click=selector=>page.locator(selector).click();
  const act=(name,value)=>click(`[data-act="${name}"]${value===undefined?'':`[data-value="${value}"]`}`);
  const state=()=>page.evaluate(async()=>(await import('./host.mjs')).getDemoState());
  const learning=async()=>(await state()).snapshot.learning;
  const waitStep=(step,view='learn')=>page.locator(`dialog[data-view="${view}"][data-step="${step}"]`).waitFor();
  const waitMain=()=>page.locator('dialog[data-view="main"]').waitFor();
  const shot=name=>page.screenshot({path:`${root}/${name}.png`});
  const pick=(digit,n)=>click(`label:has(input[data-digit="${digit}"][value="${n}"])`);
  const solve=async()=>{for(const [d,n] of [[5,2],[1,1],[3,3]])await pick(d,n)};
  const noMainLeak=async()=>{
    assert(await page.locator('.su-ring').count()===16,'main ring 16 cells');
    assert(await page.locator('.su-ring').evaluateAll(cells=>cells.every(c=>c.textContent==='?' && c.querySelector('[aria-label]')?.getAttribute('aria-label').endsWith('가림') && Object.keys(c.dataset).sort().join(',')==='cell,region')),'no main ring values in text, aria or data');
    assert(await page.locator('.su-masked').evaluateAll(cells=>cells.every(c=>c.textContent==='·')),'other main cells stay masked');
  };
  const geometry=()=>page.locator('dialog').evaluate(d=>{
    const r=d.getBoundingClientRect(), visible=selector=>{const el=d.querySelector(selector);if(!el)return null;const x=el.getBoundingClientRect();return x.left>=r.left&&x.right<=r.right&&x.top>=r.top&&x.bottom<=r.bottom};
    const board=d.querySelector('.su-board').getBoundingClientRect();
    return {width:r.width,height:r.height,x:r.x,y:r.y,scroll:d.scrollHeight,client:d.clientHeight,overflowX:d.scrollWidth>d.clientWidth,boardVisible:visible('.su-board'),controlsVisible:visible('.su-panel'),boardX:board.x,boardY:board.y};
  });
  const onError=e=>errors.push(String(e));
  const onConsole=m=>{if(m.type()==='error')errors.push(m.text())};
  const onFailed=r=>failedRequests.push(r.url());
  const onRequest=r=>{if(new URL(r.url()).origin!==origin)externalRequests.push(r.url())};
  page.on('pageerror',onError);page.on('console',onConsole);page.on('requestfailed',onFailed);page.on('request',onRequest);
  let failure=null;
  try {
    await page.setViewportSize({width:960,height:600}); await page.goto(origin+'/');
    await page.locator('dialog[open]').waitFor();
    assert((await learning()).view==='learn' && (await learning()).step===0,'auto-start learning');
    assert(await page.getByRole('button',{name:/문제 열기|시작|다음/}).count()===0,'no start or next gate');
    assert(await page.locator('.su-empty').count()===3 && await page.locator('[data-act="select"]').count()===1,'three blanks, only current one interactive');
    assert(await page.locator('.su-number-pad button').count()===9,'numeric palette available');
    metrics.initial=await geometry(); assert(metrics.initial.width>=900 && metrics.initial.height<=580 && metrics.initial.scroll===metrics.initial.client && metrics.initial.boardVisible && metrics.initial.controlsVisible,'desktop learning fits');
    await shot('learning-column-960'); pass('instant playable teaching board, three blanks, compact desktop and no start/next page');

    await act('digit',3); assert((await learning()).filled[0]===null,'blank selection required');
    await act('select'); await act('digit',8);
    assert(await page.locator('.su-conflict').count()===2,'actual duplicate pair visible');
    assert((await learning()).filled[0]===null && (await state()).applyCount===0,'wrong fill never commits');
    await shot('learning-conflict');
    await page.keyboard.press('3');
    assert(await page.locator('.su-unit-complete').count()===9,'correct column lights nine cells');
    await waitStep(1); assert((await learning()).filled[0]===3,'keyboard correct value commits');
    await shot('learning-row'); pass('selection, duplicate feedback and keyboard fill teach the column rule before automatic row transition');

    await act('select');
    await page.evaluate(()=>{document.querySelector('[data-act="digit"][data-value="6"]').click();document.querySelector('[data-act="close"]').click()});
    let s=await state(); assert(s.results.at(-1).outcome==='cancelled' && s.snapshot.learning.step===1 && s.snapshot.learning.filled[1]===6,'close while accepted row awaits transition');
    const savedStep=s.snapshot.learning.step; await page.waitForTimeout(600); assert((await state()).snapshot.learning.step===savedStep,'closed timer does not advance');
    await click('#open-puzzle'); await waitStep(2);
    assert((await learning()).filled[1]===6,'resume accepted row once');
    await shot('learning-box'); await act('select'); await act('digit',9); await waitStep(3);
    pass('close during the 450ms transition freezes progress; reopen resumes once into the 3x3 exercise');

    const countKeys=await page.evaluate(async()=>[...(await import('./logic/learning.mjs')).COUNT_KEYS]);
    await act('mark','0,0'); assert((await learning()).marks.length===0,'non-nine cannot count');
    await act('mark',countKeys[0]); await act('mark',countKeys[0]); assert((await learning()).marks.length===0,'same cell toggles off');
    for(const k of countKeys.slice(0,-1))await act('mark',k);
    await page.evaluate(k=>{document.querySelector(`[data-act="mark"][data-value="${k}"]`).click();document.querySelector(`[data-act="mark"][data-value="${k}"]`).click()},countKeys.at(-1));
    await page.waitForTimeout(600); assert((await learning()).step===3 && (await learning()).marks.length===5,'toggle cancels pending count transition');
    await act('mark',countKeys.at(-1));
    assert(await page.locator('.su-counter-corner b').innerText()==='3' && await page.locator('.su-counter-ring b').innerText()==='3','three actual nines in each area');
    await shot('learning-count-equal'); await waitStep(4);
    pass('counting uses six real nines, rejects other digits, toggles uniquely and cancels stale progression');

    await act('predict',0); assert((await learning()).prediction===0,'wrong prediction retained');
    assert(await page.locator('.su-ring').evaluateAll(c=>c.every(x=>x.textContent==='?')),'wrong prediction keeps ring hidden');
    await act('close'); await click('#open-puzzle');
    assert((await learning()).step===4 && (await learning()).prediction===0 && await page.locator('[data-act="predict"][data-value="0"]').getAttribute('aria-pressed')==='true','prediction resumes');
    const beforeLearningResults=(await state()).results.length;
    await act('predict',1); assert(await page.locator('.su-revealed').count()===16,'correct prediction reveals only teaching ring');
    await shot('learning-prediction'); await waitMain();
    s=await state(); assert(s.snapshot.learning.status==='completed' && s.results.length===beforeLearningResults && s.applyCount===0 && s.snapshot.cumulativeHintsUsed===0 && Object.values(s.snapshot.answers).every(v=>v===null),'lesson completed without game completion or main answer');
    await noMainLeak(); metrics.main=await geometry();
    assert(metrics.main.boardX===metrics.initial.boardX && metrics.main.boardY===metrics.initial.boardY && metrics.main.scroll===metrics.main.client,'main keeps board position and fits desktop');
    await shot('main-960');
    pass('prediction is checked, restored and then opens an independent unsolved main puzzle without consuming a hint');

    await act('look',5);assert(await page.locator('.su-look-cell').count()===2,'number focus uses two public corner fives');await noMainLeak();assert((await state()).snapshot.cumulativeHintsUsed===0,'basic focus is not a hint');await act('look',5);assert(await page.locator('.su-look-cell').count()===0,'number focus toggles off');pass('question-number gaze highlights only public corners, toggles, and never reveals the ring or consumes hints');
    await pick(5,0); await act('hint'); const baselineHint=(await state()).snapshot.hintStage;
    await act('replay'); assert((await learning()).step===0 && (await learning()).filled.every(v=>v===null),'replay resets teaching board');
    await act('select'); await page.keyboard.press('3'); await waitStep(1); await act('skip');
    s=await state(); assert(s.snapshot.answers[5]===0 && s.snapshot.hintStage===baselineHint && s.snapshot.learning.view==='main','replay/skip preserves main answer and assistance');
    pass('replay and skip from the main puzzle preserve selected answers and existing assistance');

    await act('proof-open'); assert(await page.locator('.su-axis').count()===8,'eight selectable outer lines');
    await act('proof-line','r0'); assert((await learning()).proof.lines.length===1,'first outer line selected');
    await act('proof-line','r0'); assert((await learning()).proof.lines.length===0,'line selection toggles');
    await act('proof-line','r0'); await act('proof-line','c0');
    assert(await page.locator('.su-weight-2').count()===1,'intersecting lines produce a two-layer cell');
    await act('proof-back'); await noMainLeak(); await act('proof-open');
    assert((await learning()).proof.lines.length===2,'partial proof returns and resumes');
    for(const id of ['r1','r7','r8','c1','c7','c8'])await act('proof-line',id);
    assert(await page.locator('.su-weight-2').count()===16,'all sixteen corners counted twice');
    await shot('proof-lines'); await waitStep(1,'proof');
    pass('interactive outer-line selection stacks weights, toggles and resumes without exposing the main solution');

    assert(await page.locator('[data-act="proof-box"]').count()===8 && await page.locator('[data-act="proof-box"][data-value="4"]').count()===0,'central block excluded');
    for(const i of [0,1,2,3,5])await act('proof-box',i);
    await act('close'); await click('#open-puzzle');
    assert((await learning()).view==='proof' && (await learning()).proof.step===1 && (await learning()).proof.boxes.length===5,'partial boxes resume on close');
    for(const i of [6,7,8])await act('proof-box',i);
    await shot('proof-boxes'); await waitStep(2,'proof'); metrics.proof=await geometry();
    assert(metrics.proof.boardX===metrics.initial.boardX && metrics.proof.boardY===metrics.initial.boardY && metrics.proof.scroll===metrics.proof.client,'proof keeps board position and fits desktop');
    await shot('proof-before-erasing');
    pass('eight noncentral blocks are selected on the board and partial work survives modal close');

    const leftWeights=()=>page.locator('.su-board-section').first().locator('.su-weight').evaluateAll(c=>c.map(x=>Number(x.dataset.weight)));
    await page.locator('.su-board-section').first().locator('[data-act="proof-remove"][data-value="top"]').click();
    assert((await learning()).proof.removed.length===1 && (await leftWeights())[0]===1,'top erases one layer, not both corner layers');
    assert(await page.evaluate(()=>document.activeElement.closest('dialog')!==null),'keyboard focus retained after erased control disappears');
    await act('proof-back'); await act('proof-open');
    assert((await learning()).proof.removed.join(',')==='top','partial erasure survives return');
    for(const name of ['bottom','left','right'])await page.locator('.su-board-section').first().locator(`[data-act="proof-remove"][data-value="${name}"]`).click();
    await waitStep(3,'proof');
    assert(await page.locator('.su-weight-lines.su-weight-1').count()===16 && await page.locator('.su-weight-boxes.su-weight-1').count()===16 && await page.locator('.su-weight-2').count()===0,'exact corner/ring remainders');
    s=await state(); assert(s.snapshot.hintStage===baselineHint && s.snapshot.answers[5]===0 && s.applyCount===0,'completed proof does not answer or solve');
    await shot('proof-remainders'); await act('proof-back'); await noMainLeak();
    pass('four common strips erase one layer from both sides and leave exactly corners16/ring16 without completion');

    await act('reset'); await click('.su-submit'); assert((await page.locator('.su-message').innerText()).includes('모두'),'missing input distinct from zero');
    for(const d of [5,1,3])await pick(d,0);
    await click('.su-submit'); assert((await page.locator('.su-message').innerText()).includes('아직 맞지'),'all-zero wrong answer editable');
    await act('hint'); assert(await page.locator('.su-corner-focus').count()===16,'hint2 all corner groups');
    await act('hint'); assert(await page.locator('.su-hint-cell').count()===2 && await page.locator('.su-hint-cell').evaluateAll(c=>c.every(x=>x.textContent==='5')),'hint3 first target public cells');
    await act('hint'); assert((await state()).snapshot.hintStage===3,'hint cap'); await noMainLeak();
    const beforeKeys=(await state()).movementKeys;
    for(const k of ['a','d','ArrowLeft','ArrowRight','Space','f'])await page.keyboard.press(k);
    assert((await state()).movementKeys===beforeKeys,'host movement insulated');
    await page.locator('[data-act="close"]').focus(); await page.keyboard.press('Shift+Tab');
    assert(await page.evaluate(()=>document.activeElement.dataset.act==='proof-open'),'backwards focus wrap');
    await page.keyboard.press('Tab'); assert(await page.evaluate(()=>document.activeElement.dataset.act==='close'),'forward focus wrap');
    pass('main missing/zero/wrong inputs, all hint stages, host input isolation and focus wrap remain valid');

    await solve(); const beforeSolved=(await state()).results.length;
    await page.evaluate(()=>{window.__submitTime=performance.now();const observer=new MutationObserver(()=>{if(!document.querySelector('dialog')){window.__returnDelay=performance.now()-window.__submitTime;observer.disconnect()}});observer.observe(document.querySelector('#puzzle-container'),{childList:true});document.querySelector('form').requestSubmit();document.querySelector('dialog').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))});
    assert(await page.locator('.su-revealed').count()===16 && (await state()).results.length===beforeSolved,'success reveal precedes return');
    await page.screenshot({path:`${root}/main-success.png`,animations:'disabled'});
    await page.locator('dialog').waitFor({state:'detached'});
    metrics.returnDelayMs=await page.evaluate(()=>window.__returnDelay);
    s=await state(); assert(s.results.length===beforeSolved+1 && s.applyCount===1 && metrics.returnDelayMs>=1100 && metrics.returnDelayMs<2200,'automatic single verified result');
    assert(s.snapshot.timing.guideMs>0 && s.snapshot.timing.solveMs>0 && s.snapshot.timing.guideMs+s.snapshot.timing.solveMs===s.snapshot.cumulativeActiveMs,'learning and main time partition');
    await click('#open-puzzle'); await waitMain(); assert((await state()).snapshot.hintStage===0 && Object.values((await state()).snapshot.answers).every(v=>v===null),'replay puzzle resets answers but does not force teaching');
    pass('main success returns once after 1.2s; timing is partitioned and same-page replay keeps education completion');

    await solve(); await page.evaluate(()=>{document.querySelector('form').requestSubmit();document.querySelector('[data-act="close"]').click()});
    await page.waitForTimeout(1350);
    s=await state(); assert(s.results.length===1 && s.results[0].outcome==='solved' && s.applyCount===1,'success close exactly once');
    pass('close immediately after correct submission returns one solved and cancels delayed return');

    await click('#open-puzzle'); await act('close');
    // API mounts run inside the same page after the demonstration host is closed.
    const mount=options=>page.evaluate(async options=>{
      const {mountMinigame}=await import('./sudoku.mjs'); const {SudokuSession}=await import('./logic/session.mjs');
      const {puzzles}=await(await fetch('./data/puzzles.proposed.json')).json();const puzzle=puzzles[options?.index??0];
      const context={stageId:'qa',slotId:'qa.sudoku',attemptId:crypto.randomUUID()};let snapshot=options?.snapshot;
      if(options?.legacy){const model=new SudokuSession(puzzle,context);snapshot=model.getSnapshot();delete snapshot.learning;snapshot.answers[5]=0;snapshot.guide={expanded:true,proofOpen:true};}
      if(options?.corrupt)puzzle.solution[0][0]=0;
      window.__qaResults=[];window.__qa=mountMinigame(document.querySelector('#puzzle-container'),{...context,puzzle,snapshot},(result,saved)=>window.__qaResults.push({result,saved}));
    },options??{});
    const cleanup=()=>page.evaluate(()=>window.__qa.destroy());
    await mount({legacy:true});assert(await page.locator('dialog').getAttribute('data-view')==='main' && await page.locator('input[data-digit="5"][value="0"]').isChecked(),'old snapshot returns to main with zero preserved');
    await cleanup();pass('v0.1/v0.2 snapshots enter the main puzzle without losing existing answers');

    await mount();await act('select');
    await page.evaluate(()=>{document.querySelector('[data-act="digit"][data-value="3"]').click();window.__oldDialog=document.querySelector('dialog');window.__savedLearning=window.__qa.getSnapshot();window.__qa.destroy();window.__qa.destroy()});
    await page.waitForTimeout(600);
    await page.evaluate(()=>{window.__oldDialog.querySelector('[data-act="skip"]').click();window.__oldDialog.querySelector('[data-act="close"]').click();window.dispatchEvent(new Event('focus'))});
    assert(await page.evaluate(()=>window.__qaResults.length===0 && window.__qa.getSnapshot().learning.step===0),'destroyed pending lesson never advances or returns');
    assert(await page.locator('dialog').count()===0,'destroy clears DOM');
    pass('external destroy clears teaching timer and detached listeners, is idempotent, and emits no result');

    await mount();await act('skip');await solve();await click('.su-submit');
    const feedbackSnapshot=await page.evaluate(()=>window.__qa.getSnapshot());await cleanup();await page.waitForTimeout(1350);
    assert(await page.evaluate(()=>window.__qaResults.length===0),'destroyed success timer emits nothing');
    await mount({snapshot:feedbackSnapshot});await page.waitForTimeout(1350);
    assert(await page.evaluate(()=>window.__qaResults.length===1 && window.__qaResults[0].result.outcome==='solved'),'verified success snapshot auto returns');
    await cleanup();pass('external destroy also clears success return; verified success snapshot can resume safely');

    await mount({index:2});await act('skip');for(const[d,n]of[[8,0],[5,3],[1,1]])await pick(d,n);await click('.su-submit');await page.waitForTimeout(1350);
    assert(await page.evaluate(()=>window.__qaResults.length===1 && window.__qaResults[0].result.answerEvidence.counts[8]===0),'actual zero answer supported');await cleanup();
    await mount({corrupt:true});assert(await page.getByRole('alert').isVisible() && await page.locator('.su-submit').count()===0,'data error no inputs');await page.keyboard.press('Escape');
    assert(await page.evaluate(()=>window.__qaResults[0].result.outcome==='failed'),'corrupt data never solved');await cleanup();
    pass('unchanged API handles actual zero solution and rejects corrupt puzzle data');

    for(let i=0;i<5;i++){await mount();await act('select');await act('digit',3);await page.keyboard.press('Escape');await cleanup();assert(await page.evaluate(()=>window.__qaResults.length===1 && window.__qaResults[0].result.outcome==='cancelled'),'repeated cancelled mount only once');}
    await page.waitForTimeout(600);assert(await page.locator('dialog').count()===0,'no leftover dialogs or callbacks');
    pass('five close/destroy cycles during educational transitions leave no stale activity');

    await mount();await page.waitForTimeout(100);
    const beforeHide=await page.evaluate(()=>window.__qa.getSnapshot().cumulativeActiveMs);
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});
    await page.waitForTimeout(250);const afterHide=await page.evaluate(()=>window.__qa.getSnapshot().cumulativeActiveMs);
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});await page.waitForTimeout(100);
    const afterActive=await page.evaluate(()=>window.__qa.getSnapshot().cumulativeActiveMs);
    assert(afterHide-beforeHide<70 && afterActive-afterHide>=80,'hidden interval excluded');await cleanup();
    pass('simulated visibilitychange excludes hidden time during learning; actual OS switch remains manual');

    for(const size of [{width:1280,height:900},{width:390,height:844},{width:320,height:568}]){
      await page.setViewportSize(size);await mount();const m=await geometry();metrics[`learning${size.width}`]=m;
      assert(!m.overflowX && m.x>=0 && m.y>=0,`learning fits ${size.width}`);await shot(`learning-${size.width}-top`);
      await act('select');await act('digit',3);await page.waitForTimeout(500);await act('skip');
      for(const[d,n]of[[5,0],[1,0],[3,0]])await pick(d,n);await click('.su-submit');
      assert((await page.locator('.su-message').innerText()).includes('아직 맞지'),'all main controls reachable');await shot(`main-${size.width}-answers`);
      await act('proof-open');for(const id of ['r0','r1','r7','r8','c0','c1','c7','c8'])await act('proof-line',id);await page.waitForTimeout(500);
      for(const id of [0,1,2,3,5,6,7,8])await act('proof-box',id);await page.waitForTimeout(500);
      assert(!(await geometry()).overflowX,`paired proof no overflow ${size.width}`);
      for(const name of ['top','bottom','left','right'])await page.locator('.su-board-section').last().locator(`[data-act="proof-remove"][data-value="${name}"]`).click();
      await page.waitForTimeout(500);await shot(`proof-${size.width}-complete`);await act('proof-back');await act('close');await cleanup();
    }
    pass('1280 desktop and 390/320 small screens: filling, main input and all proof erasures reachable without horizontal clipping');

    await page.setViewportSize({width:960,height:600});await page.emulateMedia({reducedMotion:'reduce'});await mount();await act('select');await act('digit',3);
    assert(await page.locator('.su-unit-complete').first().evaluate(el=>getComputedStyle(el).animationName==='none'),'reduced motion disables teaching flash animation');await cleanup();await page.emulateMedia({reducedMotion:'no-preference'});
    pass('reduced-motion preference respected for teaching feedback');

    assert(errors.length===0 && failedRequests.length===0 && externalRequests.length===0,'no browser/resource/external errors');
    pass('no console/page errors, failed requests or external network dependencies');
    await page.goto(origin+'/');await page.locator('dialog[open]').waitFor();
  } catch(error){failure=String(error.stack||error);}
  finally{page.off('pageerror',onError);page.off('console',onConsole);page.off('requestfailed',onFailed);page.off('request',onRequest);}
  return {status:failure?'failed':'passed',checkCount:checks.length,checks,metrics,errors,failedRequests,externalRequests,failure,humanComprehension:'not run',actualOsTabSwitch:'not run'};
}
