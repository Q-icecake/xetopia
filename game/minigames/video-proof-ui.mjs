import {VideoProof,ORANGE_UNITS,BLUE_UNITS,ERASE_GROUPS,transferGrid} from '../logic/video-proof.mjs';
import {LEARNING_GRID} from '../logic/learning.mjs';
import {CORNER_CELLS,RING_CELLS} from '../logic/rules.mjs';
const button=(act,value,label,attrs='')=>`<button type="button" data-act="${act}" data-value="${value}" data-focus="${act}-${value}" ${attrs}>${label}</button>`;
const labels={r2:'3행',r6:'7행',b3:'가운데 왼쪽 3×3',b5:'가운데 오른쪽 3×3',c0:'1열',c1:'2열',c7:'8열',c8:'9열',top:'위쪽 공통칸',bottom:'아래쪽 공통칸',left:'왼쪽 공통칸',right:'오른쪽 공통칸'};
export function videoProofView(saved){
 const flow=new VideoProof(LEARNING_GRID,saved),p=flow.data,stage=p.step,grid=stage===5?transferGrid(LEARNING_GRID):LEARNING_GRID;
 const countsA=flow.counts('a'),countsB=flow.counts('b');
 const chips=n=>Array.from({length:n},()=>'<i aria-hidden="true"></i>').join('');
 const meter=(kind)=>`<div class="su-token-counter ${kind}" aria-label="숫자 ${p.digit} ${kind==='a'?'주황':'파랑'} ${kind==='a'?countsA[p.digit]:countsB[p.digit]}개"><b>${p.digit}</b><span>${chips(kind==='a'?countsA[p.digit]:countsB[p.digit])}</span><strong>${kind==='a'?countsA[p.digit]:countsB[p.digit]}</strong></div>`;
 function board(kind,controls=false){
  const weights=flow.weights(kind),corners=new Set(CORNER_CELLS.map(c=>c.join(','))),ring=new Set(RING_CELLS.map(c=>c.join(',')));
  const table=`<table class="su-board" aria-label="${stage===5?'새 학습판':kind==='a'?'주황 네 단위':'파랑 네 열'}"><tbody>${grid.map((row,r)=>`<tr>${row.map((n,c)=>{
   const id=`${r},${c}`,transfer=stage===5,visible=!transfer||corners.has(id)||ring.has(id)&&flow.ready,active=transfer?corners.has(id)||ring.has(id):weights[r][c]>0;
   const first=stage===3&&id===flow.firstCell,enabled=kind==='a'?!p.firstA:p.firstA&&!p.firstB;
   const val=visible?n:ring.has(id)?'?':'·';
   const content=first?button('proof-first-'+kind,id,weights[r][c]?n:'·',`class="su-cell-button" aria-label="${r+1}행 ${c+1}열의 ${n}, ${kind==='a'?'주황':'파랑'}에서 지우기" ${enabled?'':'disabled'}`):val;
   return `<td class="su-cell su-video-cell ${active?'active':'dim'} ${active&&n===p.digit&&!transfer?'token':''} ${first?'paired':''} ${transfer&&ring.has(id)?'su-ring':''} ${transfer&&corners.has(id)?'su-corner':''}" data-cell="${id}" data-weight="${weights[r][c]}" aria-label="${r+1}행 ${c+1}열 ${visible?n:'가림'}">${content}</td>`;
  }).join('')}</tr>`).join('')}</tbody></table>`;
  const units=kind==='a'?ORANGE_UNITS:BLUE_UNITS;
  const switches=!controls?'':Object.keys(units).map(id=>{
   const row=id[0]==='r',box=id[0]==='b',n=Number(id.slice(1));
   const position=box?`left:${n===3?0:66.666}%;top:33.333%;width:33.333%;height:33.333%`:row?`left:-29px;top:${n/9*100}%;width:27px;height:11.111%`:`top:-29px;left:${n/9*100}%;height:27px;width:11.111%`;
   return button('proof-'+kind,id,p[kind].includes(id)?'✓':box?'+':row?'→':'↓',`class="su-video-unit ${box?'box':''}" style="${position}" aria-label="${labels[id]} 선택" aria-pressed="${p[kind].includes(id)}"`);
  }).join('');
  return `<section class="su-board-section su-video-${kind}" data-proof-side="${kind}"><div class="su-board-shell"><div class="su-board-area">${table}${switches}</div></div><p class="su-board-caption">${stage===5?'다른 유효 스도쿠 판':stage>=4?kind==='a'?'주황 → 고리':'파랑 → 모서리':kind==='a'?'가로 2줄 + 큰 칸 2개':'세로 4줄'}</p></section>`;
 }
 const title=[`주황으로 셀 네 구역을 하나씩 눌러봐.`,`파란 네 열에서도 ${p.digit}를 하나씩 모아봐.`,`이번엔 2를 눌러 같은지 확인해 봐.`,`같은 자리의 2를 양쪽에서 하나씩 지워봐.`,`양쪽에 함께 있는 칸 묶음을 지워봐.`,`새 판에서도 통할까? 가려진 고리의 3은 몇 개?`,`1+9와 4+6은 합이 같아. 숫자별 개수도 같을까?`,`숫자별 개수가 같으면, 자리도 알 수 있을까?`][stage];
 let body;
 if(stage<2)body=board(stage===0?'a':'b',true)+`<section class="su-panel su-video-panel">${stage===0?meter('a'):meter('a')+meter('b')}<p role="status">${stage===0?`${p.a.length} / 4 구역 · 한 구역에서 하나씩`:`${p.b.length} / 4 열 · 한 열에서 하나씩`}</p></section>`;
 else if(stage<=4){body=`<div class="su-video-pair">${board('a')}${board('b')}</div><section class="su-panel su-video-panel">${meter('a')}${meter('b')}${stage===2?button('proof-digit',2,'숫자 2로 바꾸기'):stage===3?`<p role="status">${!p.firstA?'주황의 빛나는 2를 눌러봐.':!p.firstB?'한쪽만 빼면 달라져. 파랑의 같은 칸도 눌러봐.':'같은 자리의 같은 숫자를 빼니 다시 같아.'}</p>`:`<div class="su-video-erase">${Object.keys(ERASE_GROUPS).map(id=>button('proof-remove',id,labels[id],p.removed.includes(id)?'disabled':'')).join('')}</div><p role="status">${p.removed.length===4?'고리 16칸 · 모서리 16칸이 남았어.':`공통 20칸 중 ${new Set([...p.removed.flatMap(id=>ERASE_GROUPS[id].map(c=>c.join(','))),flow.firstCell]).size}칸 지움`}</p>`}</section>`;}
 else if(stage===5)body=board('a')+`<section class="su-panel su-video-panel"><span class="su-digit-token">3</span><div class="su-predictions">${[0,1,2,3,4].map(n=>button('proof-transfer',n,n+'개',`aria-pressed="${p.transfer===n}"`)).join('')}</div><p role="status">${flow.ready?'다른 판에서도 모서리와 고리의 개수가 같아.':p.transfer!==null?'모서리의 3을 다시 세어봐.':'이번에도 모서리에서 세어봐.'}</p></section>`;
 else {const sums=stage===6;
  body=`<section class="su-video-compare"><div>${(sums?[1,9]:[2,4,2]).map(n=>`<b>${n}</b>`).join('')}</div><span>${sums?'합 10 = 합 10':'2 두 개 · 4 한 개'}</span><div>${(sums?[4,6]:[2,2,4]).map(n=>`<b>${n}</b>`).join('')}</div></section><section class="su-panel su-video-panel">${button(sums?'proof-sum':'proof-meaning','wrong',sums?'숫자별 개수도 같아':'자리까지 알 수 있어')}${button(sums?'proof-sum':'proof-meaning','counts',sums?'합만 같고, 숫자별 개수는 달라':'숫자별 개수만 알 수 있어')}<p role="status">${flow.ready?sums?'맞아. 우리가 보인 것은 합보다 더 강한 규칙이야.':'맞아. 모서리로 개수를 알고, 자리는 알 수 없어.':''}</p></section>`;
 }
 return {instruction:title,body:`<div class="su-video-stage su-video-step-${stage}">${body}</div>`};
}
