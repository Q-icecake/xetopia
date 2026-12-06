import {heartRow} from './choice.mjs';
import {guideReturnTimer,createGuideSession,createGuideDocument,GUIDES,validateGuideResult} from './guide-contract.mjs';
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
 const hearts=options.hearts;let info=hearts?.read(),locked=false,change='',reasonTimer,hintTimer;
 const session=createGuideSession(kind,context,options.snapshot,onComplete,options.clock,wrong);
 const manual=kind==='akari';
 if(manual&&!document.querySelector('style[data-akari-focus]')){
   const style=document.createElement('style');style.dataset.akariFocus='';
   style.textContent='.preview-menu :is(button,a):focus-visible,dialog[data-guide=akari] .xeto-guide-bar button:focus-visible{outline:3px dashed #fff3b5;outline-offset:3px}dialog[data-guide=akari] [data-guide-return]{background:transparent;font-size:12px}';
   document.head.append(style);
 }
 const auto=guideReturnTimer(session,undefined,undefined,!manual);
 const dialog=document.createElement('dialog');dialog.className='xeto-guide-dialog';dialog.dataset.guide=kind;
 dialog.setAttribute('aria-label',GUIDES[kind].title+' 길잡이');
 const bar=document.createElement('header');bar.className='xeto-guide-bar';
 const title=document.createElement('span');title.textContent=GUIDES[kind].title;
 const status=document.createElement('div');status.className='guide-hearts';status.setAttribute('aria-live','polite');
 const pips=document.createElement('span'),note=document.createElement('span'),arrow=document.createElement('b');
 arrow.textContent='↓';arrow.setAttribute('aria-hidden','true');arrow.hidden=true;status.append(pips,note,arrow);
 const back=document.createElement('button');back.type='button';back.dataset.guideReturn='';back.textContent='장치로 돌아가기';back.hidden=true;
 const close=document.createElement('button');close.type='button';close.dataset.guideClose='';close.textContent='닫기';
 const frame=document.createElement('iframe');frame.className='xeto-guide-frame';frame.title=GUIDES[kind].title+' 확정 가이드';
 const abort=new AbortController();let disposed=false,resultWasVisible=false;
 const focusResult=()=>frame.contentDocument?.querySelector('[data-act=exit-result]')?.focus({preventScroll:true});
 const refresh=()=>{
   const resultVisible=session.solved&&session.resultVisible;
   back.hidden=manual||!resultVisible;
   if(manual&&resultVisible&&!resultWasVisible)focusResult();
   resultWasVisible=resultVisible;
   status.hidden=!hearts||!session.challengeVisible;
   if(!status.hidden){
     const markup=heartRow(info,change);
     if(pips.dataset.hp!==String(info.hp)||change){pips.innerHTML=markup;pips.dataset.hp=String(info.hp);}
     note.textContent=change==='lost'?'실전 오답 −1':info.failures>=info.hintAfter?'막히면 도움 버튼을 눌러 봐':'실전: 틀리면 하트 −1';
   }
   if(!locked)auto.refresh();
 };
 function wrong(){
   if(!hearts||locked)return;
   info=hearts.wrong();locked=info.hp===0;change='lost';
   if(locked){frame.inert=true;close.disabled=true;auto.stop();}
   clearTimeout(reasonTimer);reasonTimer=setTimeout(()=>{change='';refresh();},info.failures>=info.hintAfter?250:1200);
   if(info.failures===info.hintAfter){arrow.hidden=false;clearTimeout(hintTimer);hintTimer=setTimeout(()=>{arrow.hidden=true;},1500);}
 }
 const finish=()=>{if(!locked){auto.stop();session.finish();}};
 // Only this iframe receives the portable API. Defensive copies prevent reference mutation.
 frame.__xetoGuideAPI={get widgetState(){return session.widget;},setWidgetState(next){if(!locked){session.update(next);refresh();}return Promise.resolve();}};
 frame.__xetoGuideEscape=finish;
 if(manual)frame.__xetoAkariReturn=()=>{if(session.solved&&session.resultVisible)finish();};
 bar.append(title,status,back,close);dialog.append(bar,frame);container.append(dialog);
 close.addEventListener('click',finish,{signal:abort.signal});back.addEventListener('click',finish,{signal:abort.signal});
 dialog.addEventListener('cancel',e=>{e.preventDefault();finish();},{signal:abort.signal});
 // Parent toolbar keys must not reach Phaser. Do not prevent native button activation.
 const isolate=e=>{if(e.key==='Escape'){e.preventDefault();finish();}e.stopPropagation();};
 dialog.addEventListener('keydown',isolate,{signal:abort.signal});dialog.addEventListener('keyup',isolate,{signal:abort.signal});
 dialog.showModal();
 // Reuse the confirmed page shell byte for byte; replace only its portable storage adapter.
 frame.srcdoc=createGuideDocument(pages[kind],fragments[kind]);
 frame.addEventListener('load',()=>{refresh();if(manual&&resultWasVisible)focusResult();else frame.contentWindow?.focus();},{once:true,signal:abort.signal});
 return {getSnapshot:()=>session.snapshot(),destroy(){if(disposed)return;disposed=true;auto.stop();clearTimeout(reasonTimer);clearTimeout(hintTimer);session.destroy();abort.abort();delete frame.__xetoGuideAPI;delete frame.__xetoGuideEscape;delete frame.__xetoAkariReturn;dialog.close();dialog.remove();}};
}
export const mountSudokuGuide=(host,options,done)=>mountGuide('sudoku',host,options,done);
export const mountGridGuide=(host,options,done)=>mountGuide('grid',host,options,done);
export const mountAkariGuide=(host,options,done)=>mountGuide('akari',host,options,done);
export const validateSudokuGuide=(p,c,r)=>validateGuideResult('sudoku',p,c,r);
export const validateGridGuide=(p,c,r)=>validateGuideResult('grid',p,c,r);
export const validateAkariGuide=(p,c,r)=>validateGuideResult('akari',p,c,r);
