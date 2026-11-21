import { evaluateGrid, GRID_VERSION } from './power-grid.mjs';
import { BoardSession, validateBoardResult } from './board-session.mjs';
import { createSceneGuidance } from './scene-guidance.mjs';
import { gridScene } from './scene-adapters.mjs';
import {challengeStyle} from './challenge-style.mjs';
export const gridAdapter={moduleId:'choi-grid',version:GRID_VERSION,evaluate:evaluateGrid,evidence:selection=>({selectedEdgeIds:[...selection]}),selection:evidence=>evidence?.selectedEdgeIds};
export const validateGridResult=(p,c,r)=>validateBoardResult(p,gridAdapter,c,r);
const hints=['전선 하나를 여러 시설이 함께 써도 비용은 한 번만 들어. 발전소에서 따로 이을 필요는 없어.','통신소와 급수시설 사이의 공사비 1인 길을 중심으로 생각해 봐.','발전소–대피소–통신소–급수시설을 먼저 잇고, 응급실과 제어실을 붙여 보자.'];
const reactions={A:'이제 좀 밝네!',B:'응급실 조명 켜졌어!',C:'와이파이 잡혔다!',D:'물 펌프가 돌아간다!',E:'제어 화면 켜졌다!',F:'관측소 신호가 돌아왔어!'};
const guideOrder=['PA','AC','CD','BD','DE'],removeOrder=['PB','AB','BC','CE'];
export function gridGuidance(selection){const remove=removeOrder.find(id=>selection.includes(id));if(remove)return {id:remove,remove:true};const id=guideOrder.find(id=>!selection.includes(id));return id?{id,remove:false}:null;}
export function mountGrid(container,{puzzle,snapshot,stageId,slotId,attemptId,phase='practice',audio=null},onComplete){
  const real=phase==='challenge',facilityCount=Math.max(1,(puzzle?.nodes?.length??1)-1);
  const realHints=['발전소에서 모든 시설까지 전선이 이어져야 해. 공유하는 전선의 비용은 한 번만 세어.','가운데 줄과 아래 관측소 주변의 길들을 함께 살펴봐.','돌아가는 길이 있어도 연결에는 한 경로면 충분해. 설치한 전선의 전체 비용을 비교해 봐.'];
  let focusNode=puzzle?.nodes?.some(n=>n.id===snapshot?.view?.focusNode)?snapshot.view.focusNode:'P';
  const view=()=>({focusNode,guidance:guidance.getSnapshot()});
  const session=new BoardSession(puzzle,gridAdapter,{stageId,slotId,attemptId},{snapshot,onEnd:(r,s)=>{guidance.clear();onComplete(r,{...s,view:view()});}});
  if(real)session.guided=false;
  const dialog=document.createElement('dialog');dialog.className='grid-dialog';dialog.setAttribute('aria-labelledby','grid-title');
  const guidance=real?challengeStyle(dialog,'island'):createSceneGuidance(dialog,{theme:'island',saved:snapshot?.view?.guidance,selector:'[data-edge],[data-node]',preview:el=>gridScene(dialog,puzzle,session,focusNode).preview(el)});
  const abort=new AbortController();let timer=null,reactionTimer=null,queue=[],reaction='',message='',help=false,disposed=false;
  const names=Object.fromEntries((puzzle?.nodes??[]).map(n=>[n.id,n.label]));
  const edgeName=id=>{const e=puzzle.edges.find(e=>e.id===id);return `${names[e.a]}–${names[e.b]} · 비용 ${e.cost}`;};
  const point=n=>({x:65+n.col*115,y:50+n.row*57});
  const announce=()=>{clearTimeout(reactionTimer);reaction='';while(queue.length){const id=queue.shift();if(session.evaluate().reachable?.includes(id)){reaction=`${names[id]}: ${reactions[id]}`;break;}}if(reaction)reactionTimer=setTimeout(()=>{announce();render();},1200);};
  const clearReactions=()=>{queue=[];clearTimeout(reactionTimer);reaction='';};
  const changed=()=>{message='';const reachable=session.evaluate().reachable??[];for(const id of reachable.filter(id=>id!=='P'&&!session.reacted.includes(id)).sort()){session.reacted.push(id);queue.push(id);}if(!reaction)announce();else if(!reachable.some(id=>reaction.startsWith(names[id]+':')))announce();render();};
  const render=()=>{
    if(disposed)return;const focused=dialog.querySelector(':focus')?.getAttribute('data-focus');
    const r=session.evaluate(),guide=!real&&session.guided?gridGuidance(session.selection):null;
    const emphasized=real?[]:session.guided?(guide?[guide.id]:[]):session.hintStage===2?['CD']:session.hintStage===3?['PA','AC','CD']:[];
    const error=r.ok?'':'문제 자료를 불러오지 못했어. 닫고 다시 열어 줘.';
    const feedback=session.submitted?'좋아! 섬의 불이 돌아왔어!':error||message||(session.guided?(guide?`${edgeName(guide.id)} 전선을 ${guide.remove?'눌러 해제해':'연결해'} 줘.`:'이제 전기 보내기를 직접 눌러 줘.'):session.hintStage?(real?realHints:hints)[session.hintStage-1]:real?'필요하면 힌트로 규칙과 구역을 살펴봐.':'섬이 깜깜해! 전선을 함께 쓰면 공사비를 아낄 수 있어.');
    const focusExplanation=real?'설치한 전선만 비용에 포함돼. 같은 길을 다시 누르면 철거할 수 있어.':focusNode==='P'?'반짝이는 발전소가 시작점이야. 길의 숫자를 눌러 전선을 설치해 봐.':r.reachable?.includes(focusNode)?names[focusNode]+'까지 전류가 이어졌어. 같은 길을 여러 시설이 함께 써도 비용은 한 번이야.':names[focusNode]+'에는 아직 전류가 닿지 않아. 발전소와 이어지는 길이 필요해.';
    const total=session.getSnapshot().activeMs;
    dialog.classList.toggle('grid-success',session.submitted);
    dialog.innerHTML=`<header><div><small>무인도 · 유적 연결 장치</small><h2 id="grid-title">섬의 전력을 복구하자</h2></div><button data-action="close" data-focus="close" aria-label="닫기">닫기 ×</button></header><p class="grid-task">길의 숫자를 눌러 전선을 켜 봐. 공사비 <b>${puzzle?.budget??'?'}</b> 안에서 ${facilityCount}개 시설을 밝히면 돼.</p><div class="grid-metrics"><b>공사비 ${r.cost??0} / ${puzzle?.budget??'?'}</b><b>연결 ${Math.max(0,(r.reachable?.length??1)-1)} / ${facilityCount}</b><span>${session.submitted?'전력 복구 완료':r.cost>puzzle?.budget?'예산 '+(r.cost-puzzle.budget)+' 초과':'현재 연결 · 제출 전'}</span></div><div class="grid-progress-track" aria-hidden="true"><i style="width:${Math.max(0,(r.reachable?.length??1)-1)*100/facilityCount}%"></i></div><div class="grid-layout"><div class="grid-board"><svg viewBox="0 0 590 315" role="group" aria-label="전선 선택 지도">${r.ok?puzzle.edges.map(e=>{const a=point(puzzle.nodes.find(n=>n.id===e.a)),b=point(puzzle.nodes.find(n=>n.id===e.b)),selected=session.selection.includes(e.id),powered=selected&&r.reachable.includes(e.a);return `<g data-edge="${e.id}" data-focus="edge-${e.id}" role="button" tabindex="${session.submitted?-1:0}" aria-label="${edgeName(e.id)}" aria-pressed="${selected}" class="grid-edge ${selected?'selected':''} ${powered?'powered':''} ${emphasized.includes(e.id)?'emphasis':''}"><line class="edge-hit" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><line class="edge-mark" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><circle cx="${(a.x+b.x)/2}" cy="${(a.y+b.y)/2}" r="17"/><text x="${(a.x+b.x)/2}" y="${(a.y+b.y)/2+5}">${e.cost}</text></g>`;}).join('')+puzzle.nodes.map(n=>{const p=point(n),lit=r.reachable.includes(n.id);return `<g data-node="${n.id}" data-focus="node-${n.id}" role="button" tabindex="0" aria-label="${n.label}의 전기 경로 살펴보기" class="grid-node ${lit?'connected':message?'disconnected':''} ${!real&&focusNode===n.id?'focus-node':''} ${real&&session.hintStage>=2&&n.row>=2?'challenge-region':''}"><circle cx="${p.x}" cy="${p.y}" r="24"/><text x="${p.x}" y="${p.y+5}">${n.id==='P'?'ϟ':n.id}</text><text class="node-name" style="text-anchor:${n.col===0?'start':'end'}" x="${p.x+(n.col===0?36:-36)}" y="${p.y-24}">${n.label}</text><text class="node-status" style="text-anchor:${n.col===0?'start':'end'}" x="${p.x+(n.col===0?36:-36)}" y="${p.y-9}">${n.id==='P'?'전원':lit?'연결':'미연결'}</text></g>`;}).join(''):''}</svg><p class="facility-reaction" role="status">${reaction||focusExplanation}</p><div class="grid-mobile-edges">${r.ok?puzzle.edges.map(e=>`<button data-edge="${e.id}" data-focus="mobile-${e.id}" aria-pressed="${session.selection.includes(e.id)}" ${session.submitted?'disabled':''}>${names[e.a]}↔${names[e.b]} <b>${e.cost}</b></button>`).join(''):''}</div></div><aside class="grid-guide"><div class="gull" aria-hidden="true"><i></i><b>•</b><span>◆</span></div><h3>연결하면 전류가 흘러!</h3><p role="status">${feedback}</p><p class="grid-explain">${focusExplanation}</p><button data-action="hint" data-focus="hint" ${session.submitted?'disabled':''}>${session.hintStage>=3?'힌트 다시 보기':'힌트 '+(session.hintStage+1)}${!real&&(total>=30000&&session.hintStage<1||total>=55000&&session.hintStage<2)?' · 추천':''}</button>${real?'':`<button data-action="guide" data-focus="guide" ${session.submitted?'disabled':''}>함께 풀기${total>=75000&&!session.guided?' · 추천':''}</button>`}${help?'<p class="grid-help">도로를 누르면 설치, 다시 누르면 취소! 함께 쓰는 전선은 한 번만 계산해. 모두 연결하면 전기 보내기를 눌러 줘.</p>':''}</aside></div><footer><button data-action="help" data-focus="help">도움말</button><button data-action="reset" data-focus="reset" ${session.submitted?'disabled':''}>보드 초기화</button><button class="primary" data-action="submit" data-focus="submit" ${session.submitted||!r.ok?'disabled':''}>전기 보내기</button></footer>`;
    if(focused)dialog.querySelector(`[data-focus="${focused}"]`)?.focus({preventScroll:true});
    if(!real)guidance.update(gridScene(dialog,puzzle,session,focusNode));
    if(session.submitted&&timer===null){clearReactions();timer=setTimeout(()=>session.close(),1200);}
  };
  const click=e=>{
    const node=e.target.closest('[data-node]');if(node){if(!session.submitted)audio?.input();focusNode=node.dataset.node;reaction='';render();return;}
    const edge=e.target.closest('[data-edge]');if(edge){if(!session.submitted)audio?.input();if(session.toggle(edge.dataset.edge))changed();return;}
    const act=e.target.closest('[data-action]')?.dataset.action;
    if(act==='close'){session.close();return;}if(act==='help'){help=!help;if(help)audio?.play('P02');}
    if(act==='reset'){if(!session.submitted)audio?.input();session.reset();clearReactions();message='전선만 지웠어. 도움 기록은 유지돼.';}
    if(act==='hint'){const before=session.hintStage;session.hint();if(session.hintStage>before)audio?.play('P02');clearReactions();message='';}if(act==='guide'&&!real){if(!session.guided)audio?.play('P02');session.guide();clearReactions();message='';}
    if(act==='submit'){const fresh=!session.submitted;const r=session.submit();if(fresh&&(!r.solved||real))audio?.play(r.solved?'P04':'P03');clearReactions();if(!r.solved&&r.ok){const missing=puzzle.nodes.filter(n=>!r.reachable.includes(n.id)).map(n=>n.label);message=(missing.length?'아직 미연결: '+missing.join(', ')+'. ':'')+(r.cost>puzzle.budget?`공사비도 ${r.cost-puzzle.budget}만큼 초과했어.`:'전선을 다시 확인해 줘.');}}
    render();
  };
  dialog.addEventListener('click',click,{signal:abort.signal});dialog.addEventListener('cancel',e=>{e.preventDefault();session.close();},{signal:abort.signal});
  dialog.addEventListener('keydown',e=>{e.stopPropagation();if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[data-edge],g[data-node]')){e.preventDefault();click(e);}},{signal:abort.signal});dialog.addEventListener('keyup',e=>e.stopPropagation(),{signal:abort.signal});
  const syncActive=()=>session.setActive(!document.hidden&&document.hasFocus());window.addEventListener('focus',syncActive,{signal:abort.signal});window.addEventListener('blur',()=>session.setActive(false),{signal:abort.signal});document.addEventListener('visibilitychange',syncActive,{signal:abort.signal});
  let badgeTier=0;
  const pulse=real?null:setInterval(()=>{if(!document.hidden&&session.active&&!session.submitted){const ms=session.getSnapshot().activeMs,tier=ms>=75000?3:ms>=55000?2:ms>=30000?1:0;if(tier!==badgeTier){badgeTier=tier;render();}}},1000);
  container.append(dialog);render();dialog.showModal();dialog.querySelector('g[data-edge]')?.focus();syncActive();
  return {getSnapshot:()=>({...session.getSnapshot(),view:view()}),destroy(){if(disposed)return;disposed=true;session.destroy();guidance.destroy();clearTimeout(timer);clearTimeout(reactionTimer);clearInterval(pulse);abort.abort();dialog.close();dialog.remove();}};
}


