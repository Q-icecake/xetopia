import { evaluateAkari, AKARI_VERSION } from './akari.mjs';
import { BoardSession, validateBoardResult } from './board-session.mjs';
import { createSceneGuidance } from './scene-guidance.mjs';
import { akariScene } from './scene-adapters.mjs';
import {challengeStyle} from './challenge-style.mjs';
const parse=selection=>Array.isArray(selection)&&selection.every(id=>typeof id==='string'&&/^\d+,\d+$/.test(id)&&id.split(',').map(Number).join(',')===id)?selection.map(id=>id.split(',').map(Number)):null;
export const akariAdapter={moduleId:'yuyeon-akari',version:AKARI_VERSION,evaluate:(p,s)=>evaluateAkari(p,parse(s)),evidence:s=>({bulbs:parse(s)}),selection:e=>Array.isArray(e?.bulbs)?e.bulbs.map(p=>Array.isArray(p)?p.join(','):'invalid'):null};
export const validateAkariResult=(p,c,r)=>validateBoardResult(p,akariAdapter,c,r);
const mainSteps=[['3,0','왼쪽 아래 2의 위쪽과 오른쪽에는 모두 전구가 필요해.'],['4,1','왼쪽 아래 2의 나머지 한 칸을 채워 줘.'],['0,1','왼쪽 위 구역은 0 옆과 이미 비춰진 칸을 피해야 해.'],['2,4','아래쪽 0을 피해 오른쪽 구역을 밝힐 수 있는 칸이야.'],['0,3','오른쪽 1은 이미 채웠으니 위쪽 구역은 이 칸으로 밝혀 줘.']];
export function akariGuidance(puzzle,selection){
  if(puzzle?.puzzleId!=='akari_main_v1')return null;
  const extra=selection.find(id=>!mainSteps.some(([cell])=>cell===id));
  if(extra){const[r,c]=extra.split(',').map(Number),check=evaluateAkari(puzzle,parse(selection));
    const zero=[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].some(([y,x])=>puzzle.board[y]?.[x]===0);
    const reason=zero?'숫자 0 옆에는 전구가 없어야 해.':check.conflicts.includes(extra)?'이 전구가 다른 전구를 비추고 있어.':['0,0','1,0','2,0','4,2','4,3','4,4'].includes(extra)?'숫자 2를 채우는 필수 전구와 같은 줄을 비추게 돼.':'이 칸 대신 숫자 1 아래쪽을 밝혀야 오른쪽 0 옆의 어두운 칸도 채울 수 있어.';
    return {id:extra,remove:true,reason};}
  const step=mainSteps.find(([id])=>!selection.includes(id));return step?{id:step[0],remove:false,reason:step[1]}:null;
}
export function mountAkari(container,{puzzle,snapshot,stageId,slotId,attemptId,phase='practice',audio=null},onComplete){
  const real=phase==='challenge';
  const realHints=['모든 흰 칸을 밝히고 숫자벽 옆 전구 수를 맞춰. 전구끼리 서로 비추면 안 돼.','위쪽 절반에서 벽이 빛을 어떻게 나누는지 살펴봐.','아래쪽 절반도 살펴봐. 숫자벽 주변과 긴 가로·세로의 조건을 함께 비교해.'];
  let focusCell=typeof snapshot?.view?.focusCell==='string'?snapshot.view.focusCell:'0,0',ruleMode=['ray','wall','conflict','hint'].includes(snapshot?.view?.ruleMode)?snapshot.view.ruleMode:'ray';
  const view=()=>({focusCell,ruleMode,guidance:guidance.getSnapshot()});
  const session=new BoardSession(puzzle,akariAdapter,{stageId,slotId,attemptId},{snapshot,onEnd:(r,s)=>{guidance.clear();onComplete(r,{...s,view:view()});}});
  if(real)session.guided=false;
  const dialog=document.createElement('dialog');dialog.className='akari-dialog';dialog.setAttribute('aria-labelledby','akari-title');const abort=new AbortController();
  const guidance=real?challengeStyle(dialog,'ice'):createSceneGuidance(dialog,{theme:'ice',saved:snapshot?.view?.guidance,selector:'[data-cell],[data-wall]',preview:el=>akariScene(dialog,puzzle,session,focusCell,ruleMode).preview(el)});
  let timer=null,disposed=false,message='',help=false,tier=0;
  const render=()=>{
    if(disposed)return;const focus=dialog.querySelector(':focus')?.dataset.focus,r=session.evaluate(),ms=session.getSnapshot().activeMs;
    const step=!real&&(session.guided||session.hintStage===3)?akariGuidance(puzzle,session.selection):null;
    const allowed=r.ok,conflicts=new Set(r.conflicts??[]),over=new Set();
    for(const wall of r.walls??[])if(wall.actual>wall.expected){for(const id of session.selection){const[y,x]=id.split(',').map(Number);if(Math.abs(y-wall.cell[0])+Math.abs(x-wall.cell[1])===1)over.add(id);}}
    const [fy,fx]=focusCell.split(',').map(Number),rays=new Set(),neighbors=new Set();
    if(allowed&&puzzle.board[fy]?.[fx]==='.')for(const[dy,dx]of[[1,0],[-1,0],[0,1],[0,-1]]){let y=fy,x=fx;while(puzzle.board[y]?.[x]==='.'){rays.add(y+','+x);y+=dy;x+=dx;}}
    if(allowed&&typeof puzzle.board[fy]?.[fx]==='number')for(const[dy,dx]of[[1,0],[-1,0],[0,1],[0,-1]]){const y=fy+dy,x=fx+dx;if(puzzle.board[y]?.[x]==='.')neighbors.add(y+','+x);}
    const focusedWall=r.walls?.find(w=>w.cell[0]===fy&&w.cell[1]===fx);
    let feedback=message||(ruleMode==='wall'&&focusedWall?'빛나는 테두리의 바로 옆 칸만 세어. 지금 '+focusedWall.actual+'개 / 필요한 '+focusedWall.expected+'개. 대각선은 세지 않아.':ruleMode==='conflict'?'두 전구가 벽 없이 같은 가로·세로에 있으면 서로 눈부셔. 빨간 전구 하나를 눌러 거둬 봐.':session.selection.includes(focusCell)?'빛이 가로·세로로 뻗다가 벽에서 멈췄어. 다른 흰 칸도 밝혀 보자.':'흰 칸 하나를 눌러 봐. 전구를 놓으면 어디까지 빛이 가는지 보일 거야.');
    if(!real&&ruleMode==='hint'&&session.hintStage===1)feedback='숫자 0 옆에는 전구를 둘 수 없어. 구석의 숫자를 먼저 살펴봐.';
    if(!real&&ruleMode==='hint'&&session.hintStage===2)feedback='왼쪽 아래의 2는 전구를 놓을 자리가 두 곳뿐이야.';
    if(!real&&ruleMode==='hint'&&(session.guided||session.hintStage===3))feedback=step?`${Number(step.id.split(',')[0])+1}행 ${Number(step.id.split(',')[1])+1}열의 전구를 ${step.remove?'거둬':'놓아'} 줘. ${step.reason}`:'이제 불 켜짐 확인을 직접 눌러 줘.';
    if(real)feedback=session.hintStage?realHints[session.hintStage-1]:'필요하면 힌트로 규칙과 구역을 살펴봐.';
    if(message)feedback=message;
    if(!allowed)feedback='문제 자료를 불러오지 못했어. 닫고 다시 열어 줘.';
    if(session.submitted)feedback='길이 밝혀졌어!';
    dialog.innerHTML=`<header><div><small>아이스 · 동굴 조명 장치</small><h2 id="akari-title">얼음 속에 빛 놓기</h2></div><button data-action="close" data-focus="close" aria-label="닫기">닫기 ×</button></header><p class="akari-task">흰 칸을 눌러 빛을 퍼뜨려 봐. 숫자 벽을 누르면 바로 옆 조건도 볼 수 있어.</p><div class="akari-layout"><div class="akari-board" role="group" aria-label="아카리 격자" style="--cols:${puzzle?.board?.[0]?.length??5}">${allowed?puzzle.board.map((row,y)=>row.map((v,x)=>{const id=`${y},${x}`,lit=r.lit.includes(id),bulb=session.selection.includes(id),wall=r.walls.find(w=>w.cell[0]===y&&w.cell[1]===x),bad=conflicts.has(id)||over.has(id);return v==='.'?`<button type="button" class="akari-cell ${lit?'lit':''} ${bulb?'bulb':''} ${bad?'bad':''} ${step?.id===id?'guided':''} ${ruleMode==='ray'&&session.selection.includes(focusCell)&&rays.has(id)?'ray-focus':''} ${ruleMode==='wall'&&neighbors.has(id)?'rule-focus':''} ${!real&&session.selection.length===0&&id===focusCell?'first-cell':''} ${real&&session.hintStage>=2&&(session.hintStage===2?y<3:y>=3)?'challenge-region':''}" data-cell="${id}" data-focus="cell-${id}" aria-label="${y+1}행 ${x+1}열, ${bulb?'전구 있음':lit?'밝음':'어두움'}${bad?', 충돌':''}" aria-pressed="${bulb}" ${session.submitted?'disabled':''}>${bulb?'<span class="bulb-icon" aria-hidden="true">●</span>':lit?'<i aria-hidden="true"></i>':''}</button>`:`<button type="button" data-wall="${id}" data-focus="wall-${id}" class="akari-wall ${ruleMode==='wall'&&focusCell===id?'active':''} ${wall?wall.actual>wall.expected?'over':wall.ok?'satisfied':'incomplete':''}" aria-label="${y+1}행 ${x+1}열 벽${wall?', 인접 전구 '+wall.actual+'/'+wall.expected:''}">${wall?`<b>${v}</b><small>${wall.actual}/${wall.expected}</small>`:'<span aria-hidden="true">◆</span>'}</button>`;}).join('')).join(''):''}</div><div class="akari-guide">${real?'':`<div class="akari-rule-actions"><button data-action="ray" data-focus="rule-ray" aria-pressed="${ruleMode==='ray'}">빛의 길</button><button data-action="wall" data-focus="rule-wall" aria-pressed="${ruleMode==='wall'}">벽의 숫자</button><button data-action="conflict" data-focus="rule-conflict" aria-pressed="${ruleMode==='conflict'}">전구 충돌</button></div>`}<div class="akari-stats"><b>밝은 칸 ${r.lit?.length??0} / ${allowed?puzzle.board.flat().filter(v=>v==='.').length:'?'}</b><span>${r.conflicts?.length?'서로 비추는 전구 '+r.conflicts.length+'개':over.size?'숫자 벽의 전구가 너무 많아':'전구는 가로·세로로 빛나고 벽에서 멈춰.'}</span><span>벽의 숫자 = 바로 옆 전구 수<br>전구끼리 서로 비추면 안 돼.</span></div><p role="status">${feedback}</p><button data-action="hint" data-focus="hint" ${session.submitted?'disabled':''}>${session.hintStage>=3?(real?'힌트 다시 보기':'다음 한 수 다시 보기'):'힌트 '+(session.hintStage+1)}</button>${real?'':`<button data-action="guide" data-focus="guide" ${session.submitted?'disabled':''}>함께 풀기</button>`}${help?'<p class="akari-help">흰 칸을 모두 밝히고, 숫자 벽 바로 옆 전구 수를 맞춰 줘. 두 전구 사이에 벽이 없으면 같은 가로나 세로에 놓을 수 없어. 빛이 겹치는 것은 괜찮아.</p>':''}</div></div><footer><button data-action="help" data-focus="help">도움말</button><button data-action="reset" data-focus="reset" ${session.submitted?'disabled':''}>초기화</button><button class="primary" data-action="submit" data-focus="submit" ${session.submitted||!allowed?'disabled':''}>불 켜짐 확인</button></footer>`;
    if(focus)dialog.querySelector(`[data-focus="${focus}"]`)?.focus({preventScroll:true});
    if(!real)guidance.update(akariScene(dialog,puzzle,session,focusCell,ruleMode));
    if(session.submitted&&timer===null)timer=setTimeout(()=>session.close(),900);
  };
  dialog.addEventListener('click',e=>{const cell=e.target.closest('[data-cell]');if(cell){if(!session.submitted)audio?.input();focusCell=cell.dataset.cell;ruleMode=session.guided?'hint':'ray';session.toggle(focusCell);message='';render();return;}
    const wall=e.target.closest('[data-wall]');if(wall){if(!session.submitted)audio?.input();focusCell=wall.dataset.wall;ruleMode='wall';message='';render();return;}
    const act=e.target.closest('[data-action]')?.dataset.action;
    if(act==='close'){session.close();return;}if(act==='help'){help=!help;if(help)audio?.play('P02');}if(act==='reset'){if(!session.submitted)audio?.input();session.reset();message='전구만 거뒀어. 도움 기록은 유지돼.';}
    if(act==='hint'){const before=session.hintStage;session.hint();if(session.hintStage>before)audio?.play('P02');ruleMode='hint';message='';}
    if(['ray','wall','conflict'].includes(act)){if(!session.evaluate().ok)return;ruleMode=act;message='';if(act==='wall'){const wall=session.evaluate().walls?.find(w=>!w.ok)??session.evaluate().walls?.[0];if(wall)focusCell=wall.cell.join(',');}if(act==='ray'&&puzzle.board[Number(focusCell.split(',')[0])]?.[Number(focusCell.split(',')[1])]!=='.')focusCell=session.selection[0]??'0,0';}
    if(act==='guide'&&!real){if(!session.guided)audio?.play('P02');session.guide();ruleMode='hint';message='';}
    if(act==='submit'){const fresh=!session.submitted;const r=session.submit();if(fresh&&(!r.solved||real))audio?.play(r.solved?'P04':'P03');message=r.solved?'':[(r.unlit?.length?'아직 어두운 칸이 있어.':''),(r.walls?.some(w=>!w.ok)?'숫자 조건을 확인해 줘.':''),(r.conflicts?.length?'전구끼리 마주 보고 있어.':'')].filter(Boolean).join(' ');}
    render();
  },{signal:abort.signal});
  dialog.addEventListener('cancel',e=>{e.preventDefault();session.close();},{signal:abort.signal});dialog.addEventListener('keydown',e=>e.stopPropagation(),{signal:abort.signal});dialog.addEventListener('keyup',e=>e.stopPropagation(),{signal:abort.signal});
  const syncActive=()=>session.setActive(!document.hidden&&document.hasFocus());window.addEventListener('focus',syncActive,{signal:abort.signal});window.addEventListener('blur',()=>session.setActive(false),{signal:abort.signal});document.addEventListener('visibilitychange',syncActive,{signal:abort.signal});
  const pulse=real?null:setInterval(()=>{if(!session.active||session.submitted)return;const ms=session.getSnapshot().activeMs,next=ms>=75000?3:ms>=55000?2:ms>=30000?1:0;if(next!==tier){tier=next;render();}},500);
  container.append(dialog);render();dialog.showModal();dialog.querySelector('[data-cell]')?.focus();syncActive();
  return {getSnapshot:()=>({...session.getSnapshot(),view:view()}),destroy(){if(disposed)return;disposed=true;session.destroy();guidance.destroy();clearTimeout(timer);clearInterval(pulse);abort.abort();dialog.close();dialog.remove();}};
}

