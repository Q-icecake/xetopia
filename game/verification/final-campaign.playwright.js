// Keyboard-only traversal of the actual story route; no position/HP/progress injection.
async(page)=>{
  const url='http://127.0.0.1:5173/checkpoints/cp06-r1/';
  const root='C:/Users/q_ice/OneDrive/Main/Codex/수과탐게임/docs/evidence/cp06';
  const wallStart=Date.now();
  const checks=[],errors=[],failed=[],external=[];
  const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
  const state=()=>page.evaluate(()=>window.xetopiaInspect());
  const wait=fn=>page.waitForFunction(fn,null,{timeout:10000});
  const shot=name=>page.screenshot({path:root+'/'+name+'.png'});
  const move=async target=>{
    const right=(await state()).world.player.x<target,key=right?'d':'a';await page.keyboard.down(key);
    try{await page.waitForFunction(({target,right})=>{const x=window.xetopiaInspect().world.player.x;return right?x>=target:x<=target;},{target,right},{timeout:10000});}finally{await page.keyboard.up(key);}
  };
  const jump=async(dir,landing)=>{
    if(dir)await page.keyboard.down(dir);await page.keyboard.press('Space');
    try{await page.waitForFunction(support=>window.xetopiaInspect().world.support===support,landing,{timeout:6000});}finally{if(dir)await page.keyboard.up(dir);}
  };
  const onError=e=>errors.push(String(e)),onConsole=m=>{if(m.type()==='error')errors.push(m.text());};
  const onFailed=r=>failed.push(r.url()),onRequest=r=>{if(!r.url().startsWith('http://127.0.0.1:5173/'))external.push(r.url());};
  page.on('pageerror',onError);page.on('console',onConsole);page.on('requestfailed',onFailed);page.on('request',onRequest);
  let failure=null;
  try{
    await page.setViewportSize({width:960,height:600});await page.goto(url);await page.locator('canvas').waitFor();
    assert((await state()).world.stageId==='gyaru','actual story entry');await shot('gyaru-entry');
    await move(162);await jump('d','floor1b');await move(342);
    assert((await state()).world.keys.key1&&(await state()).world.player.hp===8,'jump lava and collect real key1');
    checks.push('main story starts in Gyaru; actual jump clears purple lava and collects key1');
    await move(440);await jump('d','stair');await jump(null,'floor2');await move(704);
    assert((await state()).world.lift.activated,'button activates only after physical step');await shot('lift-lowering');
    await move(838);await wait(()=>window.xetopiaInspect().world.lift.state==='top'&&window.xetopiaInspect().world.support==='lift');
    assert((await state()).world.player.y+(await state()).world.player.h===338,'platform carries player');await shot('lift-arrival');
    await jump('a','floor3');await move(638);await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();
    const frozen=(await state()).world;
    await page.keyboard.press('f');await page.waitForTimeout(150);
    assert((await state()).world.elapsedMs===frozen.elapsedMs && (await state()).world.attackSerial===frozen.attackSerial,'riddle pauses world and attack');
    await page.locator('.story-quiz button[type="submit"]').click();assert(!(await state()).world.quiz.riddle,'empty riddle not solved');
    await page.locator('.story-quiz label:has(input[value="crown"])').click();await page.locator('.story-quiz button[type="submit"]').click();
    assert(!(await state()).world.quiz.riddle,'wrong riddle not solved');
    await page.locator('[data-choice-act="hint"]').click();await shot('first-chest');await page.keyboard.press('Escape');
    assert((await state()).world.mode==='world'&&!(await state()).world.quiz.riddle,'close restores only world');
    await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();
    assert(await page.locator('input[value="crown"]').isChecked(),'riddle selection restores');
    await page.locator('.story-quiz label:has(input[value="king-kong"])').click();await page.locator('.story-quiz button[type="submit"]').click();
    await page.locator('.story-quiz').waitFor({state:'detached'});
    assert((await state()).world.quiz.riddle&&!(await state()).world.quiz.math,'only first chest awarded');
    checks.push('pressure button, ridden lift, first locked chest, real riddle validation, world freeze and resume');
    await move(176);await page.keyboard.down('w');await wait(()=>window.xetopiaInspect().world.player.y===178);await page.keyboard.up('w');
    await move(255);await page.keyboard.press('f');await page.waitForTimeout(410);
    assert((await state()).world.enemies[0].hp===1,'one swing cannot defeat 2HP circle');
    await page.keyboard.press('f');await page.waitForTimeout(410);assert((await state()).world.enemies[0].hp===0,'second swing defeats first enemy');
    assert(!(await state()).world.keys.key2,'partial combat cannot award key2');
    await move(360);for(let i=0;i<2;i++){await page.keyboard.press('f');await page.waitForTimeout(410);}
    assert((await state()).world.allEnemiesDefeated,'all circles defeated');await shot('combat');await move(464);
    assert((await state()).world.keys.key2,'collect physical key2 after combat');
    await page.keyboard.down('d');await wait(()=>window.xetopiaInspect().world.stone.x===672);await page.keyboard.up('d');
    await jump('d','stone');assert((await state()).world.stone.used,'pushed stone supports actual player');await shot('stone-step');
    await jump('d','ledge');await move(812);await page.keyboard.press('e');await page.locator('.sudoku[open]').waitFor();
    assert((await state()).sudoku.context.stageId==='gyaru'&&(await state()).sudoku.context.slotId==='gyaru.math','Sudoku is Gyaru second chest, not connected to Choi');
    checks.push('ladder, two distinct swings per enemy, all-enemy key2, physical stone push and ledge; Sudoku in correct story slot');
    await page.locator('[data-act="select"]').click();await page.keyboard.press('3');await page.locator('dialog[data-step="1"]').waitFor();
    await page.keyboard.press('Escape');assert((await state()).world.mode==='world'&&!(await state()).world.quiz.math,'closing teaching cannot open story exit');
    await page.keyboard.press('e');await page.locator('dialog[data-step="1"]').waitFor();await shot('sudoku-in-story');
    for(const size of [{width:390,height:844},{width:320,height:568}]){await page.setViewportSize(size);await page.locator('[data-act="digit"]').last().scrollIntoViewIfNeeded();await shot('story-sudoku-'+size.width);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow');}
    await page.setViewportSize({width:960,height:600});await page.locator('[data-act="skip"]').click();
    for(let i=0;i<3;i++)await page.locator('[data-act="hint"]').click();
    assert(!(await state()).world.quiz.math,'all hints do not solve story chest');
    for(const[d,n]of [[5,2],[1,1],[3,3]])await page.locator(`label:has(input[data-digit="${d}"][value="${n}"])`).click();
    await page.locator('.sudoku button[type="submit"]').click();await page.locator('.sudoku').waitFor({state:'detached'});
    assert((await state()).world.quiz.math&&(await state()).world.solvedCount===2,'two actual puzzle results');await shot('both-chests-solved');
    await page.keyboard.press('Escape');const time=(await state()).world.elapsedMs;await page.waitForTimeout(160);assert((await state()).world.elapsedMs===time,'pause stops story');await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');await page.locator('#respawn').click();assert((await state()).world.quiz.math&&(await state()).world.quiz.riddle&&(await state()).world.player.hp===8,'safe restart preserves both answers');
    await move(900);await page.keyboard.press('e');
    await wait(()=>window.xetopiaInspect().world.stageId==='island');
    assert((await state()).campaign.gyaru.completed&&(await state()).campaign.transitions.length===1,'Gyaru exit changes stage once');
    assert(!(await state()).world.powerRestored&&(await state()).world.player.hp===8,'island has fresh HP and independent unsolved device');
    await shot('island-entry');checks.push('actual Gyaru exit enters island directly without a start screen');
    await move(155);await wait(()=>{const l=window.xetopiaInspect().world.log;return l.x<205&&l.dir===1;});await move(230);
    assert((await state()).world.support==='log','walk onto the moving log');await wait(()=>window.xetopiaInspect().world.log.x>=312);await shot('log-ride');
    await move(480);assert((await state()).world.visitedConsole&&(await state()).world.player.hp===8,'ride reaches safe console');
    await page.keyboard.press('e');await page.locator('.grid-dialog[open]').waitFor();
    const context=(await state()).grid.context;assert(context.stageId==='island'&&context.slotId==='island.power_console','Choi lives in island console');
    const gridFrozen=JSON.stringify((await state()).world);await page.keyboard.press('d');await page.waitForTimeout(130);assert(JSON.stringify((await state()).world)===gridFrozen,'grid freezes entire world and log');
    const edge=id=>page.locator('.grid-board svg [data-edge="'+id+'"]');
    await edge('PA').click();assert((await state()).grid.snapshot.selection.length===1,'one road selected');await edge('PA').click();assert((await state()).grid.snapshot.selection.length===0,'second click refunds road');
    await page.locator('[data-action="submit"]').click();assert(!(await state()).world.powerRestored,'empty board does not unlock');
    for(const id of ['PA','PB','AC','CD','DE'])await edge(id).click();await page.locator('[data-action="submit"]').click();
    assert(!(await state()).world.powerRestored&&await page.locator('.grid-metrics').innerText().then(s=>s.includes('15')),'connected over-budget rejected');
    await page.locator('[data-action="hint"]').click();await shot('grid-wrong');await page.keyboard.press('Escape');assert(!(await state()).world.powerRestored,'hint and close do not unlock');
    await page.keyboard.press('e');await page.locator('.grid-dialog[open]').waitFor();assert((await state()).grid.context.attemptId!==context.attemptId,'resume makes new attempt');assert((await state()).grid.snapshot.selection.length===5,'resume retains all roads');
    for(const size of [{width:390,height:844},{width:320,height:568}]){await page.setViewportSize(size);await page.locator('[data-action="submit"]').scrollIntoViewIfNeeded();await shot('grid-'+size.width);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'grid no horizontal overflow');assert(await page.locator('.grid-mobile-edges button').count()===9,'mobile roads accessible');}
    await page.setViewportSize({width:960,height:600});await page.locator('[data-action="guide"]').click();assert(!(await state()).world.powerRestored,'guidance is not completion');
    await edge('PB').click();await edge('BD').click();assert(!(await state()).world.powerRestored,'valid preview not completion');await shot('grid-valid-preview');
    await page.locator('[data-action="submit"]').click();await shot('grid-success');await page.locator('.grid-dialog').waitFor({state:'detached'});
    assert((await state()).world.powerRestored&&(await state()).world.solvedCount===1,'actual submission returns once');
    await wait(()=>window.xetopiaInspect().world.bridgeReady);await shot('bridge-open');await move(880);await page.keyboard.press('e');
    await wait(()=>window.xetopiaInspect().world.stageId==='ice');assert((await state()).campaign.island.completed,'island verified exit reaches ice');assert(!(await state()).world.pathLit,'island result cannot solve ice');await shot('ice-entry');
    await move(214);const startSlide=(await state()).world.player.x;await page.waitForTimeout(350);assert((await state()).world.player.x>startSlide,'real ice continues sliding after release');
    await move(480);await page.keyboard.press('e');await page.locator('.akari-dialog[open]').waitFor();
    assert((await state()).akari.context.slotId==='ice.light_console','Akari belongs to ice console');
    const iceFrozen=JSON.stringify((await state()).world);await page.keyboard.press('d');await page.waitForTimeout(120);assert(JSON.stringify((await state()).world)===iceFrozen,'Akari freezes world');
    const cell=id=>page.locator('.akari-dialog [data-cell="'+id+'"]');
    await cell('0,0').click();await cell('0,1').click();assert(await page.locator('.akari-cell.bad').count()===2,'visible real lamp conflict');await page.locator('.akari-dialog [data-action="submit"]').click();assert(!(await state()).world.pathLit,'wrong lamps cannot light story path');
    await page.locator('.akari-dialog [data-action="guide"]').click();await shot('akari-guidance');assert(!(await state()).world.pathLit,'guided does not auto-fill or solve');
    await page.keyboard.press('Escape');await page.keyboard.press('e');await page.locator('.akari-dialog[open]').waitFor();assert((await state()).akari.snapshot.selection.length===2,'bulbs retained after close');
    for(const size of [{width:390,height:844},{width:320,height:568}]){await page.setViewportSize(size);await page.locator('.akari-dialog [data-action="submit"]').scrollIntoViewIfNeeded();await shot('akari-'+size.width);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Akari has no horizontal overflow');}
    await page.setViewportSize({width:960,height:600});await cell('0,0').click();for(const id of ['0,3','2,4','3,0','4,1'])await cell(id).click();
    assert(!(await state()).world.pathLit,'correct but unsubmitted lamps do not light path');await shot('akari-valid-preview');
    await page.locator('.akari-dialog [data-action="submit"]').click();await page.locator('.akari-dialog').waitFor({state:'detached'});
    assert((await state()).world.lights.every(Boolean)&&(await state()).world.solvedCount===1,'all three story lamps light simultaneously after actual answer');await wait(()=>window.xetopiaInspect().world.gateOpen);await shot('ice-lights');
    await move(890);await page.keyboard.press('e');await wait(()=>window.xetopiaInspect().world.stageId==='horror');await shot('horror-entry');
    await move(140);await wait(()=>{const r=window.xetopiaInspect().world.raft;return r.x<210&&r.dir===1;});await move(230);await wait(()=>window.xetopiaInspect().world.raft.x>=514);await move(618);await jump('d','ground-right');assert((await state()).world.keys.key1,'horror key1 after lava raft');
    await move(838);await wait(()=>{const w=window.xetopiaInspect().world;return w.support==='lift'&&w.lift.y<=502;});await jump(null,'floor2');await move(840);await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();
    await page.locator('label:has(input[value="three"])').click();await page.locator('.story-quiz button[type="submit"]').click();assert(!(await state()).world.quiz.first,'horror wrong answer rejected');await page.keyboard.press('Escape');await page.keyboard.press('e');await page.locator('label:has(input[value="one"])').click();await page.locator('.story-quiz button[type="submit"]').click();await page.locator('.story-quiz').waitFor({state:'detached'});
    await move(636);await wait(()=>window.xetopiaInspect().world.bridge);await shot('horror-bridge');await move(190);await wait(()=>{const w=window.xetopiaInspect().world;return w.floor===3&&w.wind===null;});assert((await state()).world.player.y===298,'first wind ends only on floor3');await move(234);assert((await state()).world.keys.key2,'horror key2');
    for(const x of [355,575]){await move(x);for(let i=0;i<3;i++){await page.keyboard.press('f');await page.waitForTimeout(410);}}
    await move(866);await page.keyboard.down('w');await wait(()=>window.xetopiaInspect().world.floor===4);await page.keyboard.up('w');
    await page.keyboard.down('s');await wait(()=>window.xetopiaInspect().world.floor===3);await page.keyboard.up('s');await page.keyboard.down('w');await wait(()=>window.xetopiaInspect().world.floor===4);await page.keyboard.up('w');await shot('horror-ladder');
    await move(690);await jump('a','floor4');await move(345);await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();await page.locator('label:has(input[value="three-five"])').click();await page.locator('.story-quiz button[type="submit"]').click();await page.locator('.story-quiz').waitFor({state:'detached'});
    await move(190);await wait(()=>{const w=window.xetopiaInspect().world;return w.floor===5&&w.wind===null;});assert((await state()).world.player.y===78,'second wind reaches top only');await move(490);await jump('d','top');await move(880);await shot('boss-gate');await page.keyboard.press('e');await page.locator('.boss-runtime canvas').waitFor();
    const final=await state();assert(final.campaign.stage==='boss'&&final.boss.state==='playing','gate starts existing boss without start screen');assert(final.boss.b.hp===30&&final.boss.p.hp===8&&final.boss.config.bossDamage===4,'actual boss30 damage4 player8');
    for(const results of [final.riddle.results,final.sudoku.results,final.grid.results,final.akari.results,final.horrorQuizzes.first.results,final.horrorQuizzes.second.results])assert(results.filter(r=>r.outcome==='solved').length===1,'six story puzzles return once each');
    await shot('boss-entry');checks.push('three maps into horror, two platforms, continuous3-second bridge, isolated winds, bidirectional ladder, two actual quizzes and existing boss gate');
    assert(errors.length===0&&failed.length===0&&external.length===0,'no runtime errors or failed/external requests');checks.push('zero browser errors, failed resources and external requests');
    return {status:'passed',checks,final,errors,failed,external,wallMs:Date.now()-wallStart,measurement:'scripted known answers and QA actions, not a human playtime measure'};
  }catch(e){failure=String(e?.stack??e);return{status:'failed',checks,failure,state:await state().catch(()=>null),errors,failed,external};}
  finally{await page.keyboard.up('d');await page.keyboard.up('a');await page.keyboard.up('w');page.off('pageerror',onError);page.off('console',onConsole);page.off('requestfailed',onFailed);page.off('request',onRequest);}
}
