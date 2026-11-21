import {toyKind,restoreToy,changeToy,renderToy} from './toys.mjs';
export const CHOICE_VERSION='choice/1';
export const GYARU_RIDDLE=Object.freeze({puzzleId:'gyaru-riddle-proposed-001',title:'첫 번째 상자의 수수께끼',
  question:'왕이 넘어지면?',options:[{id:'crown',label:'왕관'},{id:'king-kong',label:'킹콩'},{id:'crab',label:'킹크랩'},{id:'chestnut',label:'왕밤빵'}],
  answer:'king-kong',hint:'왕을 영어로 부르고, 넘어지는 소리를 떠올려봐.',explanation:'왕(King) + 넘어지는 소리(콩)!',
  status:'provisional',source:'누락된 갸루 넌센스 문제의 임시안. 사용자 승인 계획의 임시 콘텐츠 범위.'});
export function evaluateChoice(puzzle,choice){const ok=typeof choice==='string'&&!!puzzle?.options?.some(o=>o.id===choice);return {ok,solved:ok&&choice===puzzle?.answer};}
export function validateChoiceResult(puzzle,context,result){return !!result&&result.contractVersion==='XETO-10M-2.0'&&result.moduleId==='choice-quiz'&&result.validatorVersion===CHOICE_VERSION&&result.puzzleId===puzzle.puzzleId&&
  ['stageId','slotId','attemptId'].every(k=>result[k]===context[k])&&['solved','cancelled'].includes(result.outcome)&&
  (result.outcome!=='solved'||evaluateChoice(puzzle,result.answerEvidence?.choice).solved);}

export function choiceLocation(puzzle){
  const parts=(puzzle.location??'갸루 · 첫 번째 상자').split(' · ');
  if(puzzle.title.includes(parts.at(-1)))parts.pop();
  return [...parts,puzzle.title].join(' · ');
}

export function heartGlyphs({hp,max},change=''){
  return Array.from({length:max},(_,index)=>{
    const empty=index>=hp, animate=change==='lost'&&index===hp||change==='gained'&&index===hp-1;
    return '<i aria-hidden="true" class="heart-cell '+(empty?'empty ':'')+(animate?'heart-'+change:'')+'">'+(empty?'♡':'♥')+'</i>';
  }).join('');
}
export function heartRow(info,change=''){
  return info?'<span class="heart-pips" role="img" aria-label="하트 '+info.hp+' / '+info.max+'">'+heartGlyphs(info,change)+'</span>':'';
}

export function choiceMistakes(puzzle,saved,attemptId){
  const wrong=new Set(saved?.attemptId===attemptId&&Array.isArray(saved.wrongChoices)?
    saved.wrongChoices.filter(id=>evaluateChoice(puzzle,id).ok&&id!==puzzle.answer):[]);
  return {wrong, submit(choice){
    const result=evaluateChoice(puzzle,choice);
    if(!result.ok)return 'empty';
    if(result.solved)return 'solved';
    if(wrong.has(choice))return 'repeat';
    wrong.add(choice);return 'wrong';
  }};
}

/** @typedef {{hp:number,max:number,failures:number,hintAfter:number}} HeartInfo
 * @param {HTMLElement} container
 * @param {{puzzle:any,snapshot?:any,stageId:string,slotId:string,attemptId:string,audio?:{input:()=>void,play:(id:string)=>void,verified?:(outcome:string)=>void},hearts?:{read:()=>HeartInfo,wrong:()=>HeartInfo}}} options
 * @param {Function} onComplete */
export function mountChoice(container,{puzzle,snapshot,stageId,slotId,attemptId,hearts=null,audio=null},onComplete){
  const mistakes=choiceMistakes(puzzle,snapshot?.puzzleId===puzzle.puzzleId?snapshot:null,attemptId);
  let heartInfo=hearts?.read(),change='',locked=false;
  const toy=restoreToy(snapshot?.puzzleId===puzzle.puzzleId?snapshot.toy:null);
  let choice=null,submitted=false,hint=false,disposed=false,ended=false,timer=null,activeMs=0,baseMs=0,started=null,hintsUsed=0;
  if(snapshot?.puzzleId===puzzle.puzzleId&&snapshot.version===1){
    if(evaluateChoice(puzzle,snapshot.choice).ok)choice=snapshot.choice;
    submitted=snapshot.submitted===true&&evaluateChoice(puzzle,choice).solved;
    hint=snapshot.hint===true;baseMs=Number.isFinite(snapshot.activeMs)&&snapshot.activeMs>=0?snapshot.activeMs:0;
  }
  const dialog=document.createElement('dialog');dialog.className='story-quiz';dialog.dataset.stage=stageId;dialog.dataset.toyKind=toyKind(puzzle);dialog.setAttribute('aria-labelledby','choice-title');
  const abort=new AbortController();
  const sync=()=>{if(started!==null){const now=performance.now();activeMs+=Math.max(0,now-started);started=now;}};
  const setActive=()=>{sync();started=!document.hidden&&document.hasFocus()&&!ended&&!submitted&&!disposed?performance.now():null;};
  const getSnapshot=()=>{sync();return {version:1,puzzleId:puzzle.puzzleId,attemptId,wrongChoices:[...mistakes.wrong],choice,submitted,hint,toy:structuredClone(toy),activeMs:Math.round(baseMs+activeMs)};};
  const end=()=>{
    if(disposed||ended||locked)return;sync();started=null;ended=true;clearTimeout(timer);
    const outcome=submitted&&evaluateChoice(puzzle,choice).solved?'solved':'cancelled';
    onComplete({contractVersion:'XETO-10M-2.0',moduleId:'choice-quiz',puzzleId:puzzle.puzzleId,stageId,slotId,attemptId,
      outcome,validatorVersion:CHOICE_VERSION,answerEvidence:{choice},assistanceUsed:hint?'hint':'none',hintsUsed,activeMs:Math.round(activeMs)},getSnapshot());
  };
  let message='';
  const render=()=>{
    const focused=dialog.querySelector(':focus')?.getAttribute('data-focus');
    dialog.innerHTML=`<header class="choice-header"><div class="choice-heading"><h2 class="choice-location" id="choice-title" tabindex="-1">${choiceLocation(puzzle)}</h2>${heartRow(heartInfo,change)}</div><button type="button" data-choice-act="close" data-focus="close" aria-label="닫기">닫기 ×</button></header><div class="choice-content"><p class="choice-question" id="choice-question">${puzzle.question}</p><div class="choice-layout"><section class="choice-toy">${renderToy(puzzle,toy,choice,submitted)}</section><form aria-labelledby="choice-question"><div class="choice-options">${puzzle.options.map(o=>`<label class="${submitted&&choice===o.id?'correct':mistakes.wrong.has(o.id)?'choice-wrong':''}"><input type="radio" name="riddle" value="${o.id}" data-focus="${o.id}" ${choice===o.id?'checked':''} ${submitted?'disabled':''}><span>${o.label}${mistakes.wrong.has(o.id)?' ✕':''}</span></label>`).join('')}</div><div class="choice-feedback"><p class="choice-bubble" role="status">${submitted?puzzle.explanation:message}</p>${hint&&!submitted?`<p class="choice-bubble choice-hint">${puzzle.hint}</p>`:''}</div><footer><button type="button" data-choice-act="hint" data-focus="hint" ${submitted?'disabled':''}>힌트</button><button type="submit" data-focus="submit" ${submitted?'disabled':''}>정답 확인</button></footer></form></div></div>`;
    change='';if(locked)dialog.querySelector('.choice-content').inert=true;
    if(focused)dialog.querySelector(`[data-focus="${focused}"]`)?.focus({preventScroll:true});
    if(submitted&&timer===null)timer=setTimeout(end,700);
  };
  dialog.addEventListener('click',e=>{if(locked)return;const target=e.target.closest('[data-toy]');if(target&&!submitted&&!ended&&!disposed){audio?.input();changeToy(toy,toyKind(puzzle),target.dataset.toy,target.dataset.toyValue);render();return;}const action=e.target.closest('[data-choice-act]')?.dataset.choiceAct;if(action==='close')end();if(action==='hint'&&!submitted){if(!hint){hintsUsed++;audio?.play('P02');}hint=true;render();}},{signal:abort.signal});
  dialog.addEventListener('change',e=>{if(!locked&&!submitted&&e.target.matches('input[name="riddle"]')){audio?.input();choice=e.target.value;message='';render();}},{signal:abort.signal});
  dialog.addEventListener('submit',e=>{e.preventDefault();if(locked||submitted||ended||disposed)return;
    const result=mistakes.submit(choice);
    if(result!=='solved')audio?.play('P03');
    if(result==='solved'){sync();submitted=true;started=null;audio?.verified?.('solved');audio?.play('P04');}
    else if(result==='empty')message='먼저 답을 하나 골라봐.';
    else if(result==='repeat')message='이미 틀린 답이야.';
    else if(hearts){
      heartInfo=hearts.wrong();change='lost';locked=heartInfo.hp===0;
      message='아직 맞지 않아. 하트 하나를 잃었어.';
      if(heartInfo.failures>=heartInfo.hintAfter&&!hint){hint=true;hintsUsed++;audio?.play('P02');}
    }else message='아직 맞지 않아. 다른 답도 생각해봐.';
    render();},{signal:abort.signal});
  dialog.addEventListener('cancel',e=>{e.preventDefault();end();},{signal:abort.signal});
  dialog.addEventListener('keydown',e=>{e.stopPropagation();if(e.key!=='Tab')return;const buttons=[...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled)')];const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}},{signal:abort.signal});
  dialog.addEventListener('keyup',e=>e.stopPropagation(),{signal:abort.signal});
  window.addEventListener('focus',setActive,{signal:abort.signal});window.addEventListener('blur',()=>{sync();started=null;},{signal:abort.signal});document.addEventListener('visibilitychange',setActive,{signal:abort.signal});
  container.append(dialog);render();dialog.showModal();dialog.querySelector('input')?.focus();setActive();
  return {getSnapshot,destroy(){if(disposed)return;sync();started=null;disposed=true;clearTimeout(timer);abort.abort();dialog.close();dialog.remove();}};
}

