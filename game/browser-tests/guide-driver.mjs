import assert from 'node:assert/strict';
import {enumerateAkari} from '../minigames/akari.mjs';
import {enumerateGrid} from '../minigames/power-grid.mjs';
import gp from '../minigames/data/power-grid.json' with {type:'json'};
import gc from '../minigames/data/power-grid-challenge.json' with {type:'json'};
import definition from '../minigames/guides/sudoku-definition.json' with {type:'json'};
import {CORNER_CELLS,RING_CELLS} from '../logic/rules.mjs';
export const roots={sudoku:'xeto-gyaru-reasoning',grid:'xeto-island-grid',akari:'xeto-ice-akari'};
export const keys={sudoku:'gyaruSudokuGuideV3',grid:'islandGridGuideV1',akari:'iceAkariGuideV1'};
export async function guideFrame(page){return await (await page.locator('.xeto-guide-frame').elementHandle()).contentFrame();}
export async function solveGuide(page,kind,{capture=async()=>{},resume=async()=>{},checkLocked=async()=>{},fullIntro=true}={}){
 let f=await guideFrame(page);const root=()=>f.locator('#'+roots[kind]);
 const act=(name,extra='')=>root().locator('[data-act="'+name+'"]'+extra).first().click();
 const phase=()=>root().getAttribute('data-phase');
 const waitPhase=p=>f.waitForFunction(({id,p})=>document.getElementById(id)?.dataset.phase===p,{id:roots[kind],p},{timeout:20000});
 const saved=()=>f.evaluate(key=>window.openai.widgetState?.privateContent?.[key],keys[kind]);
 const checkpoint=async label=>{await capture(kind,label);};
 await root().waitFor();await checkpoint('intro');await checkLocked(kind);
 // Close from inside the iframe, then reopen the same device/preview with a real key or pointer.
 await resume(kind,'intro');f=await guideFrame(page);
 if(kind==='sudoku'){
  if(!fullIntro)await act('intro-skip');
  await root().locator('[data-act="start"]').waitFor({timeout:45000});
  await act('start');
  await checkpoint('first-rule');
  for(const n of [9,3,7]){await act('digit','[data-value="'+n+'"]');await act('next-rule');}
  for(let i=0;i<3;i++){await root().locator('.gg-next').click();await f.waitForFunction(id=>document.getElementById(id)?.dataset.busy==='false',roots[kind]);}await waitPhase('ring');
  for(let i=0;i<3;i++){await root().locator('.gg-next').click();await f.waitForFunction(id=>document.getElementById(id)?.dataset.busy==='false',roots[kind]);}await waitPhase('review');await act('why');
  for(let i=0;i<4;i++)await root().locator('.gg-unit-next').click();await waitPhase('unit-b');
  await root().locator('.gg-unit-next').focus();await page.keyboard.press('Enter');
  for(let i=0;i<3;i++)await root().locator('.gg-unit-next').click();await waitPhase('units-review');
  await act('begin-erase');
  for(let i=0;i<5;i++){
   await act('erase');await f.waitForFunction(id=>document.getElementById(id)?.dataset.busy==='false',roots[kind]);await act('after-removal');
  }
  await act('reasoning');await act('reason','[data-value="same"]');await act('apply');await act('answer','[data-value="3"]');await act('check');await act('to-transfer');
  const transfer=definition.solution[0].map((_,r)=>definition.solution.map(row=>row[r]%9+1));
  for(const [r,c] of CORNER_CELLS.filter(([r,c])=>transfer[r][c]===3))await act('count',`[data-cell="${r},${c}"]`);
  await waitPhase('transfer-predict');await act('t-answer','[data-value="1"]');await act('t-check');
  for(const [r,c] of RING_CELLS.filter(([r,c])=>transfer[r][c]===3))await act('count',`[data-cell="${r},${c}"]`);
  await act('to-bridge');await checkpoint('practice');
  await root().locator('[data-work="9-total"]').fill('3');await root().locator('[data-work="9-shown"]').fill('1');await act('b-answer','[data-value="2"]');await act('b-check');await act('next-bridge');
  await act('b-answer','[data-value="0"]');await act('b-check');await act('next-bridge');await waitPhase('challenge');
  await act('b-answer','[data-value="4"]');await act('b-check');await checkLocked(kind);await checkpoint('challenge-wrong');
  await resume(kind,'challenge-wrong');f=await guideFrame(page);assert.equal((await saved()).bridge[2].answer,4);
  await act('help');await act('help-next');await checkLocked(kind);await act('help');
  await act('b-answer','[data-value="3"]');await act('b-check');await act('challenge-finish');await waitPhase('challenge-result');
 }else{
  if(fullIntro){
   await act('intro-go');
   for(let i=1;i<=2;i++){
    await root().locator('[data-intro-target]').click();
    if(kind==='akari'&&i===1)await act('intro-rest');
    await root().locator('[data-act="intro-next"]').waitFor({timeout:20000});await act('intro-next');
   }
  }else await act('intro-skip');
  await act('start');
  await checkpoint('first-rule');
  if(kind==='grid'){
   const edge=id=>root().locator('button.gd-cost[data-edge="'+id+'"]').click();
   for(const id of ['PA','AB','BC'])await edge(id);await act('next');
   for(const id of ['PB','BA'])await edge(id);await act('next');await edge('PB');await act('next');await checkpoint('practice');
   for(const id of enumerateGrid(gp).solutions[0])await edge(id);await checkLocked(kind);await act('next');
   await edge('PA');await act('check');await checkLocked(kind);await checkpoint('challenge-wrong');
   await resume(kind,'challenge-wrong');f=await guideFrame(page);assert.deepEqual((await saved()).boards.challenge,['PA']);
   await act('help');await act('help-next');await checkLocked(kind);await act('help');
   for(const id of enumerateGrid(gc).solutions[0].filter(x=>x!=='PA'))await edge(id);await act('finish');
  }else{
   const cell=id=>root().locator('button.ak-cell[data-cell="'+id+'"]').click();
   const light={puzzleId:'rule-light',board:[['.','.','.','.','.'],['.','.','#','.','.'],['.','.','.','.','.']]};
   // Keyboard activation in the isolated guide remains native.
   await root().locator('button.ak-cell[data-cell="0,2"]').focus();await page.keyboard.press('Enter');await page.keyboard.press('Space');
   for(const [r,c] of enumerateAkari(light).solutions[0])await cell(`${r},${c}`);await act('next');
   await cell('0,1');await cell('1,0');await act('next');
   for(const id of ['0,0','0,2','0,2','0,5'])await cell(id);await act('next');await checkpoint('practice');
   for(const id of ['0,1','0,3','2,4','3,0','4,1'])await cell(id);await checkLocked(kind);await act('next');
   await cell('0,2');await act('check');await checkLocked(kind);await checkpoint('challenge-wrong');
   await resume(kind,'challenge-wrong');f=await guideFrame(page);assert.deepEqual((await saved()).boards.challenge.bulbs,['0,2']);
   await act('help');await act('help-next');await checkLocked(kind);await act('help');
   for(const id of ['0,4','1,0','2,3','2,5','3,1','3,4','5,3'])await cell(id);await act('finish');
  }
  await waitPhase('result');
 }
 await page.locator('[data-guide-return]').waitFor();await checkpoint('result');
 await page.waitForTimeout(500);assert.equal(await page.locator('.xeto-guide-dialog[open]').count(),1,'result remains open');
 await page.locator('[data-guide-return]').click();await page.locator('.xeto-guide-dialog').waitFor({state:'detached'});
}
