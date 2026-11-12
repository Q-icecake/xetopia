import {createGuideSession,createGuideDocument,GUIDES,validateGuideResult} from './guide-contract.mjs';
import sudokuHTML from './guides/sudoku/guide-fragment.html?raw';
import gridHTML from './guides/grid/guide-fragment.html?raw';
import akariHTML from './guides/akari/guide-fragment.html?raw';
import sudokuPage from './guides/sudoku/run-latest.html?raw';
import gridPage from './guides/grid/run-latest.html?raw';
import akariPage from './guides/akari/run-latest.html?raw';
import './guide-host.css';

const fragments={sudoku:sudokuHTML,grid:gridHTML,akari:akariHTML};
const pages={sudoku:sudokuPage,grid:gridPage,akari:akariPage};
export function mountGuide(kind,container,options,onComplete){
 const context={stageId:options.stageId,slotId:options.slotId,attemptId:options.attemptId};
 const session=createGuideSession(kind,context,options.snapshot,onComplete);
 const dialog=document.createElement('dialog');dialog.className='xeto-guide-dialog';dialog.dataset.guide=kind;
 dialog.setAttribute('aria-label',GUIDES[kind].title+' 길잡이');
 const bar=document.createElement('header');bar.className='xeto-guide-bar';
 const title=document.createElement('span');title.textContent=GUIDES[kind].title;
 const back=document.createElement('button');back.type='button';back.dataset.guideReturn='';back.textContent='장치로 돌아가기';back.hidden=true;
 const close=document.createElement('button');close.type='button';close.dataset.guideClose='';close.textContent='닫기';
 const frame=document.createElement('iframe');frame.className='xeto-guide-frame';frame.title=GUIDES[kind].title+' 확정 가이드';
 const abort=new AbortController();let disposed=false;
 const refresh=()=>{back.hidden=!(session.solved&&session.resultVisible);};
 const finish=()=>session.finish();
 // Only this iframe receives the portable API. Defensive copies prevent reference mutation.
 frame.__xetoGuideAPI={get widgetState(){return session.widget;},setWidgetState(next){session.update(next);refresh();return Promise.resolve();}};
 frame.__xetoGuideEscape=finish;
 bar.append(title,back,close);dialog.append(bar,frame);container.append(dialog);
 close.addEventListener('click',finish,{signal:abort.signal});back.addEventListener('click',finish,{signal:abort.signal});
 dialog.addEventListener('cancel',e=>{e.preventDefault();finish();},{signal:abort.signal});
 // Parent toolbar keys must not reach Phaser. Do not prevent native button activation.
 const isolate=e=>{if(e.key==='Escape'){e.preventDefault();finish();}e.stopPropagation();};
 dialog.addEventListener('keydown',isolate,{signal:abort.signal});dialog.addEventListener('keyup',isolate,{signal:abort.signal});
 dialog.showModal();
 // Reuse the confirmed page shell byte for byte; replace only its portable storage adapter.
 frame.srcdoc=createGuideDocument(pages[kind],fragments[kind]);
 frame.addEventListener('load',()=>{refresh();frame.contentWindow?.focus();},{once:true,signal:abort.signal});
 return {getSnapshot:()=>session.snapshot(),destroy(){if(disposed)return;disposed=true;session.destroy();abort.abort();delete frame.__xetoGuideAPI;delete frame.__xetoGuideEscape;dialog.close();dialog.remove();}};
}
export const mountSudokuGuide=(host,options,done)=>mountGuide('sudoku',host,options,done);
export const mountGridGuide=(host,options,done)=>mountGuide('grid',host,options,done);
export const mountAkariGuide=(host,options,done)=>mountGuide('akari',host,options,done);
export const validateSudokuGuide=(p,c,r)=>validateGuideResult('sudoku',p,c,r);
export const validateGridGuide=(p,c,r)=>validateGuideResult('grid',p,c,r);
export const validateAkariGuide=(p,c,r)=>validateGuideResult('akari',p,c,r);
