/** A device receives one validated challenge result. Practice results stay inside this course. */
export function createCourse({id,practice,challenge,mountPractice,mountChallenge,validatePractice,validateChallenge}){
 const validPractice=r=>r?.outcome==='solved'&&validatePractice(practice,r,r);
 const validContext=c=>['stageId','slotId','attemptId'].every(k=>typeof c?.[k]==='string'&&c[k].length>0);
 const validate=(unused,context,result)=>{
  if(!validContext(context)||!result||result.contractVersion!=='XETO-10M-2.0'||result.course?.id!==id||['stageId','slotId','attemptId'].some(k=>result[k]!==context[k])||!['solved','cancelled','failed'].includes(result.outcome))return false;
  if(result.outcome!=='solved')return true;
  const proof=result.course.practiceResult,actual=result.course.challengeResult;
  return validPractice(proof)&&proof.stageId===context.stageId&&proof.slotId===context.slotId&&validContext(actual)&&actual.attemptId.startsWith(context.attemptId+':challenge:')&&actual.stageId===context.stageId&&actual.slotId===context.slotId&&actual.outcome==='solved'&&validateChallenge(challenge,actual,actual)&&result.puzzleId===challenge.puzzleId&&result.moduleId===actual.moduleId&&result.validatorVersion===actual.validatorVersion&&JSON.stringify(result.answerEvidence)===JSON.stringify(actual.answerEvidence);
 };
 function mount(container,options,onComplete){
  const context={stageId:options.stageId,slotId:options.slotId,attemptId:options.attemptId};if(!validContext(context))throw Error('Invalid course context');
  const saved=options.snapshot,compatible=saved?.courseVersion===1&&saved.courseId===id;
  let state={courseVersion:1,courseId:id,phase:'practice',practice:null,challenge:null,practiceResult:null};
  if(compatible){state.practice=saved.practice??null;state.challenge=saved.challenge??null;state.practiceResult=validPractice(saved.practiceResult)&&saved.practiceResult.stageId===context.stageId&&saved.practiceResult.slotId===context.slotId?saved.practiceResult:null;state.phase=state.practiceResult&&saved.phase==='challenge'?'challenge':'practice';}
  else if(saved&&!saved.courseVersion)state.practice=structuredClone(saved); // old saves can only become practice
  let handle=null,serial=0,disposed=false,ended=false,current=null,closing=false,observer=null,abort=null;
  const totals=()=>{const p=state.practice,c=state.challenge,guideMs=p?.timing?.guideMs??0,practiceMs=p?.cumulativeActiveMs??p?.activeMs??0;return {guideMs,practiceMs,practiceSolveMs:Math.max(0,practiceMs-guideMs),challengeMs:c?.cumulativeActiveMs??c?.activeMs??0,practiceHints:p?.cumulativeHintsUsed??p?.hintsUsed??0,challengeHints:c?.cumulativeHintsUsed??c?.hintsUsed??0};};
  const baseline=totals();
  const snapshot=()=>{if(handle)state[state.phase]=handle.getSnapshot();return structuredClone({...state,timing:totals()});};
  function stopChild(){observer?.disconnect();observer=null;abort?.abort();abort=null;current=null;const old=handle;handle=null;old?.destroy();}
  function finish(outcome,result){if(disposed||ended)return;const saved=snapshot(),timing=totals();ended=true;stopChild();
   const levels=[result?.assistanceUsed,state.practiceResult?.assistanceUsed];
   const actual={...result,contractVersion:'XETO-10M-2.0',...context,puzzleId:challenge.puzzleId,outcome,assistanceUsed:levels.includes('guided')?'guided':levels.includes('hint')?'hint':'none',activeMs:Math.max(0,timing.practiceMs+timing.challengeMs-baseline.practiceMs-baseline.challengeMs),hintsUsed:Math.max(0,timing.practiceHints+timing.challengeHints-baseline.practiceHints-baseline.challengeHints),course:{id,practiceResult:state.practiceResult,challengeResult:outcome==='solved'?result:null,timing}};
   onComplete(actual,saved);
  }
  function launch(phase){
   if(disposed||ended)return;if(handle)state[state.phase]=handle.getSnapshot();stopChild();state.phase=phase;closing=false;
   const token={...context,attemptId:context.attemptId+':'+phase+':'+(++serial)};current=token;
   const puzzle=phase==='practice'?practice:challenge,validator=phase==='practice'?validatePractice:validateChallenge;
   handle=(phase==='practice'?mountPractice:mountChallenge)(container,{...options,...token,puzzle,snapshot:state[phase],phase},(result,savedChild)=>{
    if(disposed||ended||current!==token||!validator(puzzle,token,result))return;
    state[phase]=structuredClone(savedChild);
    if(result.outcome==='solved'&&phase==='practice'){
     state.practiceResult=result;
     if(closing){stopChild();state.phase='challenge';finish('cancelled',result);}else launch('challenge');
    }else finish(result.outcome,result);
   });
   if(disposed||ended||current!==token){handle?.destroy();return;}
   const dialog=container.querySelector('dialog:last-of-type');if(!dialog)throw Error('Course child did not mount a dialog');
   abort=new AbortController();
   dialog.addEventListener('click',e=>{if(e.target.closest('[data-act="close"],[data-action="close"]'))closing=true;},{capture:true,signal:abort.signal});
   dialog.addEventListener('cancel',()=>{closing=true;},{capture:true,signal:abort.signal});
   const decorate=()=>{
    dialog.dataset.coursePhase=phase;dialog.dataset.courseId=id;
    if(dialog.querySelector('.course-bar'))return;
    const bar=document.createElement('div');bar.className='course-bar';
    const text=document.createElement('span');text.textContent=phase==='practice'?'연습 · 원리를 직접 익히기':'실전 · 새 판을 스스로 풀기';bar.append(text);
    if(state.practiceResult){const back=document.createElement('button');back.type='button';back.dataset.courseSwitch=phase==='practice'?'challenge':'practice';back.textContent=phase==='practice'?'실전으로 돌아가기':'연습 다시 보기';back.addEventListener('click',()=>{
      const now=handle?.getSnapshot();if(now?.submitted||now?.state==='solved-feedback')return;
      if(phase==='challenge'&&state.practice){state.practice={...state.practice,state:'playing',submitted:false};if(state.practice.learning)state.practice.learning={...state.practice.learning,view:'main'};}
      launch(phase==='practice'?'challenge':'practice');
    },{signal:abort.signal});bar.append(back);}
    dialog.querySelector('header')?.after(bar);
   };
   decorate();observer=new MutationObserver(decorate);observer.observe(dialog,{childList:true,subtree:true});
  }
  launch(state.phase);
  return {getSnapshot:snapshot,destroy(){if(disposed)return;snapshot();disposed=true;stopChild();}};
 }
 return {mount,validate,practice,challenge,id};
}
