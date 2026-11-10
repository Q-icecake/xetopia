import { evaluateGrid } from './power-grid.mjs';
import { evaluateAkari } from './akari.mjs';
import { BLANKS, UNITS, LEARNING_GRID, LearningFlow } from '../logic/learning.mjs';
import {VideoProof} from '../logic/video-proof.mjs';

const toggled = (selection,id) => selection.includes(id)?selection.filter(x=>x!==id):[...selection,id];
export const gridPreview = (puzzle,selection,id) => evaluateGrid(puzzle,toggled(selection,id));
export const akariPreview = (puzzle,selection,id) => evaluateAkari(puzzle,toggled(selection,id).map(key=>key.split(',').map(Number)));
const item = (el,kind='add') => ({el,kind});
const query = (root,attr,id) => root.querySelector(`[${attr}="${id}"]`);

export function gridScene(dialog,puzzle,session,focusNode) {
  const r=session.evaluate(),node=id=>query(dialog,'data-node',id), edge=id=>query(dialog,'data-edge',id);
  const focus=r.ok?(puzzle.nodes.find(n=>n.id===focusNode)??puzzle.nodes[0]):null;
  const hintTarget=dialog.querySelector('.grid-edge.emphasis');
  return {
    area:dialog.querySelector('.grid-layout'),host:dialog.querySelector('.grid-guide'),enabled:r.ok&&!session.submitted,
    target:r.solved?dialog.querySelector('[data-action="submit"]'):hintTarget??(focus?node(focus.id):null),
    title:session.submitted?'유적의 전력이 돌아왔어':r.solved?'연결 준비 완료':focus?.label??'유적 연결 장치',
    text:session.submitted?'불이 켜진 길을 따라 계속 가자.':r.solved?'공사비와 연결을 확인했어. 전기 보내기를 눌러 줘.':hintTarget?'힌트에서 짚은 전선이야. 가리켜 비용과 연결이 어떻게 바뀌는지 먼저 봐.':!session.selection.length?'발전소에서 전선이 이어져야 불이 켜져. 길의 숫자 위에 올려봐.':r.cost>puzzle.budget?'예산을 넘었어. 연결한 길을 가리키면 뺄 때의 변화를 볼 수 있어.':'어두운 시설까지 길을 이어 봐. 같은 전선의 비용은 한 번만 들어.',
    preview(el) {
      if(el.dataset.node){const n=puzzle.nodes.find(n=>n.id===el.dataset.node);return {target:el,text:`${n.label}${r.reachable.includes(n.id)?'에는 전기가 닿아 있어.':'까지 발전소의 전선이 이어져야 해.'}`,marks:[item(el,'focus')]};}
      const id=el.dataset.edge,e=puzzle.edges.find(e=>e.id===id);if(!e||!r.ok)return null;
      const next=gridPreview(puzzle,session.selection,id),remove=session.selection.includes(id),marks=[item(edge(id),remove?'remove':'add')];
      for(const n of puzzle.nodes)if(r.reachable.includes(n.id)!==next.reachable.includes(n.id))marks.push(item(node(n.id),next.reachable.includes(n.id)?'add':'remove'));
      return {target:edge(id),text:`${remove?'거두면':'연결하면'} 공사비 ${r.cost} → ${next.cost} / ${puzzle.budget}, 켜진 시설 ${r.reachable.length-1} → ${next.reachable.length-1}개.${next.cost>puzzle.budget?' 예산 초과!':''}`,marks};
    },
  };
}

export function akariScene(dialog,puzzle,session,focusCell,ruleMode) {
  const r=session.evaluate(),cell=id=>query(dialog,'data-cell',id),wall=id=>query(dialog,'data-wall',id);
  const target=r.solved?dialog.querySelector('[data-action="submit"]'):dialog.querySelector('.akari-cell.guided')??(ruleMode==='wall'?wall(focusCell):cell(focusCell)??cell('0,0'));
  return {
    area:dialog.querySelector('.akari-layout'),host:dialog.querySelector('.akari-guide'),enabled:r.ok&&!session.submitted,target,
    title:session.submitted?'동굴의 빛이 돌아왔어':r.solved?'조명 준비 완료':ruleMode==='wall'?'벽 옆의 자리':'얼음 조명 장치',
    text:session.submitted?'밝아진 동굴로 돌아가자.':r.solved?'모든 조건을 맞췄어. 불 켜짐 확인을 눌러 줘.':ruleMode==='wall'?'벽의 숫자는 바로 옆 전구 개수야. 대각선은 세지 않아.':'흰 칸을 가리켜봐. 벽까지 뻗는 빛을 보고 전구를 놓거나 거둘 수 있어.',
    preview(el) {
      if(!r.ok)return null;
      const id=el.dataset.cell??el.dataset.wall,[y,x]=id.split(',').map(Number);
      if(el.dataset.wall){const w=r.walls.find(w=>w.cell.join(',')===id),marks=[];
        for(const[dy,dx]of[[1,0],[-1,0],[0,1],[0,-1]])marks.push(item(cell(`${y+dy},${x+dx}`),'focus'));
        return {target:el,text:w?`이 벽 바로 옆에는 전구 ${w.expected}개가 필요해. 지금은 ${w.actual}개야.`:'빛은 이 벽을 통과하지 못해.',marks};}
      const next=akariPreview(puzzle,session.selection,id),remove=session.selection.includes(id),marks=[item(el,remove?'remove':'add')],annotations=[];
      const ray=new Set([id]);for(const[dy,dx]of[[1,0],[-1,0],[0,1],[0,-1]]){let a=y+dy,b=x+dx;while(puzzle.board[a]?.[b]==='.'){ray.add(`${a},${b}`);a+=dy;b+=dx;}}
      for(const key of ray)marks.push(item(cell(key),remove&&!next.lit.includes(key)?'remove':'focus'));
      for(const key of next.conflicts)marks.push(item(cell(key),'conflict'));
      for(const w of next.walls)if(Math.abs(w.cell[0]-y)+Math.abs(w.cell[1]-x)===1){const target=wall(w.cell.join(','));marks.push(item(target,w.actual>w.expected?'conflict':'focus'));annotations.push({el:target,text:`예상 ${w.actual}/${w.expected}`});}
      const bad=next.conflicts.length>0||next.walls.some(w=>w.actual>w.expected);
      return {target:el,text:`${remove?'거두면':'놓으면'} 밝은 칸 ${r.lit.length} → ${next.lit.length}개.${bad?' 붉은 점선의 전구·벽 조건을 살펴봐.':' 빛은 가로·세로로 가고 벽에서 멈춰.'}`,marks,annotations};
    },
  };
}

export function sudokuScene(dialog,session,puzzle,focusDigit) {
  const s=session.learning.data,p=s.proof,learn=s.view==='learn',proof=s.view==='proof';
  const q=selector=>dialog.querySelector(selector),cell=id=>query(dialog,'data-cell',id);
  if(proof&&p.version===2){
    const target=q('.su-content [data-act^="proof-"]:not(:disabled):not([aria-pressed="true"])');
    return {area:q('.su-layout'),host:q('.su-video-panel'),enabled:session.state==='playing'&&!session.learning.ready,target,title:'같은 수를 모으고 지우기',text:q('.su-instruction')?.textContent??'',preview(el){
      const before=new VideoProof(LEARNING_GRID,p),after=new VideoProof(LEARNING_GRID,p);after.act(el.dataset.act,el.dataset.value);const marks=[];
      for(const board of dialog.querySelectorAll('[data-proof-side]')){const kind=board.dataset.proofSide,a=before.weights(kind),b=after.weights(kind);for(const cell of board.querySelectorAll('[data-cell]')){const[r,c]=cell.dataset.cell.split(',').map(Number);if(a[r][c]!==b[r][c])marks.push(item(cell,b[r][c]?'add':'remove'));}}
      return {target:el,text:el.dataset.act==='proof-remove'?'두 판의 같은 좌표에서 같은 숫자가 빠져.':'누르면 표시된 학습판을 직접 바꿔요.',marks};
    }};
  }
  const nextDigit=puzzle?.targetDigits?.find(d=>session.answers[d]===null)??puzzle?.targetDigits?.[0];
  const target=learn?s.step<3?(s.selected?q('.su-number-pad'):q('[data-act="select"]')):s.step===3?q('[data-act="mark"][aria-pressed="false"]'):q('.su-predictions'):proof?q('[aria-pressed="false"][data-act^="proof-"]')??q('[data-act="proof-remove"]:not(:disabled)')??q('[data-act="proof-back"]'):q(`[data-act="look"][data-value="${focusDigit??nextDigit}"]`);
  return {
    area:proof&&p.step>=2?q('.su-content'):q('.su-layout'),host:q('.su-panel')??q('.su-proof-bottom'),enabled:session.state==='playing'&&!session.learning.ready,target,
    title:learn?['세로줄의 빈자리','가로줄의 빈자리','3×3칸의 빈자리','같은 숫자, 두 영역','가려진 고리를 예상해 봐'][s.step]:proof?'표시를 쌓고 지우는 장치':'모서리와 고리 장치',
    text:learn?s.step<3?(s.selected?'숫자를 가리키면 넣었을 때 겹치는 곳을 먼저 볼 수 있어.':'빛나는 빈칸을 눌러봐. 같은 영역에는 1~9가 하나씩 있어.'):s.step===3?'파란 모서리와 노란 고리의 9를 직접 눌러 세어봐. 다시 누르면 취소돼.':'모서리에서 2를 세고, 고리에 있을 개수를 골라봐.':proof?['가장자리 화살표를 가리켜봐. 누르면 그 줄에 표시가 한 겹 쌓여.','큰 칸의 +를 가리켜봐. 누르면 아홉 칸에 표시가 쌓여.','지우기를 가리키면 양쪽에서 사라질 부분을 볼 수 있어.','같은 부분을 지우니 모서리와 고리가 남았어. 돌아가서 풀어보자.'][p.step]:'질문 숫자를 가리켜 모서리에서 찾아봐. 센 개수와 고리의 개수는 같아.',
    preview(el) {
      const act=el.dataset.act,v=el.dataset.value,marks=[],annotations=[];
      if(learn&&s.step<3&&(act==='select'||act==='digit')){
        const key=BLANKS[s.step].join(','),unit=UNITS[s.step],value=Number(v);
        for(const[y,x]of unit)marks.push(item(cell(`${y},${x}`),'focus'));
        if(act==='digit'){
          annotations.push({el:cell(key),text:v});
          const dup=unit.filter(([y,x])=>`${y},${x}`!==key&&LEARNING_GRID[y][x]===value);
          for(const[y,x]of dup)marks.push(item(cell(`${y},${x}`),'conflict'));
          if(dup.length)marks.push(item(cell(key),'conflict'));
          return {target:cell(key),text:dup.length?`${v}를 넣으면 붉은 칸의 같은 숫자와 겹쳐. 다른 숫자도 살펴봐.`:`${v}는 이 영역의 다른 숫자와 겹치지 않아.${s.selected?' 눌러서 넣어봐.':' 빈칸을 먼저 선택해 줘.'}`,marks,annotations};
        }
        return {target:cell(key),text:'이 아홉 칸에 서로 다른 숫자 1~9가 하나씩 있어야 해.',marks};
      }
      if(learn&&act==='mark'){
        const[y,x]=v.split(',').map(Number),value=LEARNING_GRID[y][x],remove=s.marks.includes(v),counts=session.learning.counts(),region=cell(v).dataset.region;
        return {target:cell(v),text:value===9?`${region==='corner'?'모서리':'고리'}의 표시 ${counts[region]} → ${counts[region]+(remove?-1:1)}개. ${remove?'다시 누르면 표시를 거둬.':'누르면 이 9를 세어.'}`:'지금은 숫자 9를 찾고 있어. 이 칸의 숫자와 비교해 봐.',marks:[item(cell(v),remove?'remove':'focus')]};
      }
      if(learn&&act==='predict')return {target:el,text:`고리의 2가 ${v}개라고 예상해요. 모서리를 센 뒤 눌러봐.`,marks:[]};
      if(proof&&act?.startsWith('proof-')&&['proof-line','proof-box','proof-remove'].includes(act)){
        const copy=new LearningFlow(session.learning.snapshot());copy.act(act,act==='proof-box'?Number(v):v);
        for(const board of dialog.querySelectorAll('.su-board')){const kind=board.querySelector('.su-weight-lines')?'lines':'boxes',before=session.learning.weights(kind),after=copy.weights(kind);
          for(const c of board.querySelectorAll('[data-cell]')){const[y,x]=c.dataset.cell.split(',').map(Number);if(before[y][x]!==after[y][x])marks.push(item(c,after[y][x]>before[y][x]?'add':'remove'));}}
        return {target:el,text:act==='proof-remove'?'점선 부분을 양쪽에서 한 겹씩 지워요. 모서리의 두 겹 중 한 겹은 남아요.':'점선 영역에 표시가 한 겹 바뀌어요. 숫자는 공개하지 않아요.',marks};
      }
      const input=el.matches('input')?el:el.querySelector('input[data-digit]');
      if(!learn&&!proof&&(act==='look'||input)){
        const digit=Number(input?.dataset.digit??v);
        for(const c of dialog.querySelectorAll('.su-corner'))if(Number(c.textContent)===digit)marks.push(item(c,'focus'));
        return {target:q(`[data-act="look"][data-value="${digit}"]`),text:input?`고리의 ${digit}를 ${input.value}개로 선택해요. 모서리에서 직접 센 개수와 비교해 봐.`:`공개된 모서리의 ${digit}만 표시했어. 직접 세고 오른쪽에서 개수를 골라봐.`,marks};
      }
      return null;
    },
  };
}
