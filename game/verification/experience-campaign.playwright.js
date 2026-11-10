// Keyboard-only traversal of the actual story route; no position/HP/progress injection.
async(page,options={})=>{
  const url=options.baseURL??'http://127.0.0.1:5173/world/dist/';
  const root=options.outputDir??'docs/evidence/cp10';
  const wallStart=Date.now();
  const checks=[],errors=[],failed=[],external=[];
  const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
  const state=()=>page.evaluate(()=>window.xetopiaInspect());
  const wait=fn=>page.waitForFunction(fn,null,{timeout:10000});
  const shot=async name=>{if(name.endsWith('-entry')&&name!=='boss-entry')await page.waitForFunction(()=>window.xetopiaInspect().world.steps>0);await page.screenshot({path:root+'/'+name+'.png'});};
  const move=async target=>{
    const right=(await state()).world.player.x<target,key=right?'d':'a';await page.keyboard.down(key);
    try{await page.waitForFunction(({target,right})=>{const x=window.xetopiaInspect().world.player.x;return right?x>=target:x<=target;},{target,right},{timeout:10000});}finally{await page.keyboard.up(key);}
  };
  const jump=async(dir,landing)=>{
    if(dir)await page.keyboard.down(dir);await page.keyboard.press('Space');
    try{await page.waitForFunction(support=>window.xetopiaInspect().world.support===support,landing,{timeout:6000});}finally{if(dir)await page.keyboard.up(dir);}
  };
  const onError=e=>errors.push(String(e)),onConsole=m=>{if(m.type()==='error')errors.push(m.text());};
  const origin=new URL(url).origin;
  const onFailed=r=>failed.push(r.url()),onRequest=r=>{const u=new URL(r.url());if(u.origin!==origin&&u.protocol!=='data:')external.push(r.url());};
  page.on('pageerror',onError);page.on('console',onConsole);page.on('requestfailed',onFailed);page.on('request',onRequest);
  let failure=null;
  try{
    await page.setViewportSize({width:960,height:600});await page.goto(url);await page.locator('canvas').waitFor();
    assert((await state()).world.stageId==='gyaru','actual story entry');await shot('gyaru-entry');
    await move(600);await jump('d','floor1b');await move(848);
    assert((await state()).world.keys.key1&&(await state()).world.player.hp===8,'jump lava and collect real key1');
    checks.push('main story starts in Gyaru; actual jump clears purple lava and collects key1');
    await move(724);await jump('a','floor1a');await move(500);await jump(null,'stair');await jump('a','floor2');await move(286);
    assert((await state()).world.lift.activated,'button activates only after physical step');await shot('lift-lowering');
    await move(90);await wait(()=>window.xetopiaInspect().world.lift.state==='top'&&window.xetopiaInspect().world.support==='lift');
    assert((await state()).world.player.y+(await state()).world.player.h===408,'platform carries player');await shot('lift-arrival');
    await move(386);await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();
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
    await move(846);await page.keyboard.down('w');await wait(()=>window.xetopiaInspect().world.player.y===260);await page.keyboard.up('w');
    for(const x of [580,475,370,265]){await move(x);await page.keyboard.press('f');await page.waitForTimeout(385);await page.keyboard.press('f');await page.waitForTimeout(385);}
    assert((await state()).world.enemies.length===4&&(await state()).world.enemies.every(e=>e.hp===0),'four actual enemies defeated');
    await move(100);assert((await state()).world.keys.key2,'all-enemy key2 collected');await move(80);await jump(null,'upper-step1');await jump(null,'upper-step2');await jump('d','upper');
    await page.keyboard.down('d');await wait(()=>window.xetopiaInspect().world.stone.x===672);await page.keyboard.up('d');
    await jump('d','stone');await jump('d','ledge');await move(812);await page.keyboard.press('e');await page.locator('dialog.sudoku[open]').waitFor();
    assert((await state()).sudoku.context.stageId==='gyaru'&&(await state()).sudoku.context.slotId==='gyaru.math','Sudoku stays in Gyaru second chest');
    checks.push('new reference route: right lava/key, left button/lift, right ladder, four enemies, left steps, pushed stone and Sudoku');
    await page.locator('[data-act="select"]').click();await page.keyboard.press('3');await page.locator('dialog[data-step="1"]').waitFor();
    await page.keyboard.press('Escape');assert((await state()).world.mode==='world'&&!(await state()).world.quiz.math,'closing teaching cannot open story exit');
    await page.keyboard.press('e');await page.locator('dialog[data-step="1"]').waitFor();await shot('sudoku-in-story');
    for(const size of [{width:390,height:844},{width:320,height:568}]){await page.setViewportSize(size);await page.locator('[data-act="digit"]').last().scrollIntoViewIfNeeded();await shot('story-sudoku-'+size.width);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow');}
    await page.setViewportSize({width:960,height:600});
    for(const [step,n]of [[1,6],[2,9]]){await page.locator('[data-act=select]').click();await page.keyboard.press(String(n));await page.waitForSelector(`dialog[data-view=learn][data-step="${step+1}"]`);}
    const nines=await page.locator('[data-act=mark]').evaluateAll(es=>es.filter(e=>e.textContent==='9').map(e=>e.dataset.value));
    for(const id of nines)await page.locator(`[data-act=mark][data-value="${id}"]`).click();await page.waitForSelector('dialog[data-view=learn][data-step="4"]');await page.locator('[data-act=predict][data-value="1"]').click();
    await page.waitForSelector('dialog[data-view=proof][data-step="0"]');for(const id of ['r2','r6','b3','b5'])await page.locator(`[data-act=proof-a][data-value="${id}"]`).click();
    await page.waitForSelector('dialog[data-view=proof][data-step="1"]');for(const id of ['c0','c1','c7','c8'])await page.locator(`[data-act=proof-b][data-value="${id}"]`).click();
    await page.waitForSelector('dialog[data-view=proof][data-step="2"]');await page.locator('[data-act=proof-digit]').click();await page.waitForSelector('dialog[data-view=proof][data-step="3"]');await page.locator('[data-act=proof-first-a]').click();await page.locator('[data-act=proof-first-b]').click();
    await page.waitForSelector('dialog[data-view=proof][data-step="4"]');for(const id of ['top','bottom','left','right'])await page.locator(`[data-act=proof-remove][data-value="${id}"]`).click();
    await page.waitForSelector('dialog[data-view=proof][data-step="5"]');const transfer=await page.locator('.su-corner').evaluateAll(es=>es.filter(e=>e.textContent==='3').length);await page.locator(`[data-act=proof-transfer][data-value="${transfer}"]`).click();
    await page.waitForSelector('dialog[data-view=proof][data-step="6"]');await page.locator('[data-act=proof-sum][data-value=counts]').click();await page.waitForSelector('dialog[data-view=proof][data-step="7"]');await page.locator('[data-act=proof-meaning][data-value=counts]').click();await page.waitForSelector('dialog[data-view=main]');
    assert(!(await state()).world.quiz.math,'mandatory learning and proof cannot solve device');
    for(let i=0;i<3;i++)await page.locator('[data-act="hint"]').click();
    assert(!(await state()).world.quiz.math,'all hints do not solve story chest');
    for(const[d,n]of [[5,2],[1,1],[3,3]])await page.locator(`label:has(input[data-digit="${d}"][value="${n}"])`).click();
    await page.locator('.sudoku button[type="submit"]').click();await page.waitForSelector('dialog[data-course-phase=challenge]');
    assert(!(await state()).world.quiz.math&&(await state()).world.mode==='puzzle','practice success keeps world frozen and device locked');await shot('sudoku-real-in-story');
    for(const[id,n]of [['total-nine',2],['remaining-two',0],['remaining-one-three',5]])await page.locator(`input[data-question="${id}"][value="${n}"]`).check();
    await page.locator('.su-submit').click();await page.locator('.sudoku').waitFor({state:'detached'});
    assert((await state()).sudoku.results.at(-1).course.timing.challengeMs>0&&(await state()).sudoku.results.at(-1).course.timing.guideMs>0,'real practice and challenge timing recorded');
    assert((await state()).world.quiz.math&&(await state()).world.solvedCount===2,'two actual puzzle results');await shot('both-chests-solved');
    await page.keyboard.press('Escape');const time=(await state()).world.elapsedMs;await page.waitForTimeout(160);assert((await state()).world.elapsedMs===time,'pause stops story');await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');await page.locator('#respawn').click();assert((await state()).world.quiz.math&&(await state()).world.quiz.riddle&&(await state()).world.player.hp===8,'safe restart preserves both answers');
    await move(900);await page.keyboard.press('e');
    await wait(()=>window.xetopiaInspect().world.stageId==='island');
    assert((await state()).campaign.gyaru.completed&&(await state()).campaign.transitions.length===1,'Gyaru exit changes stage once');
    assert(!(await state()).world.powerRestored&&(await state()).world.player.hp===8,'island has fresh HP and independent unsolved device');
    await shot('island-entry');checks.push('actual Gyaru exit enters island directly without a start screen');

    const terraceJump=async foot=>{await page.keyboard.press('Space');await page.waitForFunction(y=>{const w=window.xetopiaInspect().world;return w.player.grounded&&Math.abs(w.player.y+40-y)<1;},foot,{timeout:6000});};
    const terraceRight=async()=>{await move(850);await terraceJump(506);await terraceJump(464);await terraceJump(422);await page.keyboard.press('Space');await move(818);await wait(()=>{const w=window.xetopiaInspect().world;return w.player.grounded&&w.floor===2;});};
    const terraceLeft=async()=>{await move(174);assert((await state()).world.keys.key2,'collect terrace key2');await move(90);await terraceJump(338);await terraceJump(296);await terraceJump(254);await page.keyboard.press('Space');await move(145);await wait(()=>{const w=window.xetopiaInspect().world;return w.player.grounded&&w.floor===3;});};
    const firstTerrace=async()=>{await move(336);await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();await page.locator('input[value="4"]').check();await page.locator('.story-quiz button[type=submit]').click();await page.locator('.story-quiz').waitFor({state:'detached'});assert((await state()).world.quiz.first&&!(await state()).world.quiz.second,'only first terrace answer awarded');};
    await move(330);await wait(()=>{const l=window.xetopiaInspect().world.log;return l.x<=345&&l.dir===1;});await move(365);assert((await state()).world.support==='log','board actual log');await wait(()=>window.xetopiaInspect().world.log.x>=500);await shot('log-ride');await move(710);assert((await state()).world.keys.key1,'island key1');
    await terraceRight();await page.keyboard.down('a');for(let i=0;i<9;i++){await page.keyboard.press('f');await page.waitForTimeout(330);}await page.keyboard.up('a');await firstTerrace();await terraceLeft();
    await move(351);await page.keyboard.press('e');await page.locator('.grid-dialog[open]').waitFor();assert((await state()).grid.context.slotId==='island.power_console','grid identity maintained');
    for(const id of ['PA','AC','BD','CD','DE'])await page.locator('.grid-board svg [data-edge="'+id+'"]').click();await shot('island-grid');assert(!(await state()).world.powerRestored,'preview cannot restore power');await page.locator('[data-action=submit]').click();await page.waitForSelector('dialog[data-course-phase=challenge]');assert(!(await state()).world.powerRestored,'grid practice does not restore power');
    for(const id of ['AD','BE','CD','DE','DF','PA'])await page.locator('.grid-board svg [data-edge="'+id+'"]').click();await shot('island-grid-real');await page.locator('[data-action=submit]').click();await page.locator('.grid-dialog').waitFor({state:'detached'});await wait(()=>window.xetopiaInspect().world.bridgeReady);await shot('island-bridge');await move(878);await page.keyboard.press('e');await wait(()=>window.xetopiaInspect().world.stageId==='ice');
    assert((await state()).campaign.island.solvedCount===2&&!(await state()).world.pathLit,'island two answers do not solve ice');checks.push('island: three floors, log, both keys, both actual answers, rebuilt bridge and real exit');await shot('ice-entry');
    await move(390);const slideX=(await state()).world.player.x;await page.waitForTimeout(350);assert((await state()).world.player.x>slideX,'actual ice slide');
    await move(710);await terraceRight();await firstTerrace();await terraceLeft();await move(351);await page.keyboard.press('e');await page.locator('.akari-dialog[open]').waitFor();assert((await state()).akari.context.slotId==='ice.light_console','akari identity maintained');
    for(const id of ['0,1','0,3','2,4','3,0','4,1'])await page.locator('.akari-dialog [data-cell="'+id+'"]').click();await shot('ice-akari');assert(!(await state()).world.pathLit,'akari preview cannot light path');await page.locator('.akari-dialog [data-action=submit]').click();await page.waitForSelector('dialog[data-course-phase=challenge]');assert(!(await state()).world.pathLit,'Akari practice cannot light exit');
    for(const id of ['0,2','0,4','1,0','2,3','2,5','3,1','3,4','5,3'])await page.locator('.akari-board [data-cell="'+id+'"]').click();await shot('ice-akari-real');await page.locator('[data-action=submit]').click();await page.locator('.akari-dialog').waitFor({state:'detached'});await wait(()=>window.xetopiaInspect().world.gateOpen);assert((await state()).world.lights.every(Boolean),'three lights simultaneous');await shot('ice-lights');
    await page.keyboard.down('d');for(let i=0;i<9;i++){await page.keyboard.press('f');await page.waitForTimeout(330);}await page.keyboard.up('d');await move(878);await page.keyboard.press('e');await wait(()=>window.xetopiaInspect().world.stageId==='horror');checks.push('ice: friction, three floors, both keys, temperature and actual Akari, lights and exit');await shot('horror-entry');
    await move(140);await wait(()=>{const r=window.xetopiaInspect().world.raft;return r.x<175&&r.dir===1;});await move(230);assert((await state()).world.support==='raft','first horizontal platform');await wait(()=>window.xetopiaInspect().world.raft.x>=275);await move(348);await jump('d','lift');await shot('horror-vertical-platform');await move(460);await jump('d','raft2');await shot('horror-third-platform');await wait(()=>window.xetopiaInspect().world.raft2.x>=590);await move(738);assert((await state()).world.keys.key1,'key after all three moving platforms');
    await move(850);await jump(null,'stair1');await jump(null,'stair2');await jump(null,'floor2');await move(840);await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();await page.locator('input[value="one"]').check();await page.locator('.story-quiz button[type=submit]').click();await page.locator('.story-quiz').waitFor({state:'detached'});
    await move(636);await jump(null,'button');await wait(()=>window.xetopiaInspect().world.bridge);assert((await state()).world.buttonMs===3000,'actual continuous pressure button');await shot('horror-bridge');
    await move(190);await wait(()=>{const w=window.xetopiaInspect().world;return w.floor===3&&w.wind===null;});await move(234);assert((await state()).world.keys.key2,'second horror key');
    for(const x of [365,575]){await move(x);for(let i=0;i<3;i++){await page.keyboard.press('f');await page.waitForTimeout(390);}}
    assert((await state()).world.enemies.every(e=>e.hp===0),'three separate swings per horror enemy');await move(866);await page.keyboard.down('w');await wait(()=>window.xetopiaInspect().world.floor===4);await page.keyboard.up('w');await shot('horror-ladder');
    await page.keyboard.down('s');await wait(()=>window.xetopiaInspect().world.floor===3);await page.keyboard.up('s');await page.keyboard.down('w');await wait(()=>window.xetopiaInspect().world.floor===4);await page.keyboard.up('w');
    await move(345);await page.keyboard.press('e');await page.locator('.story-quiz[open]').waitFor();await page.locator('input[value="three-five"]').check();await page.locator('.story-quiz button[type=submit]').click();await page.locator('.story-quiz').waitFor({state:'detached'});await move(190);await wait(()=>{const w=window.xetopiaInspect().world;return w.floor===5&&w.wind===null;});await move(880);await shot('boss-gate');assert((await state()).world.spikes.length===3&&(await state()).world.pendulums.length===2,'all image hazards present');await page.keyboard.press('e');await page.locator('.boss-runtime canvas').waitFor();
    const final=await state();assert(final.buildScope==='campaign'&&final.campaign.stage==='boss'&&final.boss.state==='playing','real campaign gate starts battle directly');assert(final.boss.b.hp===30&&final.boss.p.hp===8&&final.boss.config.bossDamage===4,'boss30 damage4 player8');await shot('boss-entry');checks.push('horror: all three moving platforms, keys, two answers,3s button,2->3 wind,bidirectional3<->4 ladder,three ceiling spikes,two pendulums and gate');
    assert(errors.length===0&&failed.length===0&&external.length===0,'no console, resource or external network errors');
    return {status:'passed',checks,errors,failed,external,wallMs:Date.now()-wallStart,final};
  }catch(e){await shot('campaign-failure');return {status:'failed',checks,failure:String(e.stack??e),state:await state(),errors,failed,external};}
  finally{for(const key of ['a','d','w','s'])await page.keyboard.up(key);page.off('pageerror',onError);page.off('console',onConsole);page.off('requestfailed',onFailed);page.off('request',onRequest);}
}
