import {puzzleSound} from '../../audio/link.mjs';
import {listenToGuide} from '../../audio/guide-feedback.mjs';
import '../../sudoku.css';
import '../../minigames/grid.css';
import '../../minigames/akari.css';
import './puzzle-preview.css';
import { mountSudokuGuide as mountMinigame, validateSudokuGuide as validateHostResult,
 mountGridGuide as mountGrid, validateGridGuide as validateGridResult,
 mountAkariGuide as mountAkari, validateAkariGuide as validateAkariResult } from '../../minigames/guide-host.mjs';
import fixtures from '../../data/puzzles.proposed.json';
import grid from '../../minigames/data/power-grid.json';
import akari from '../../minigames/data/akari-main.json';

type Kind='sudoku'|'grid'|'akari';
const sudoku=fixtures.puzzles.find(p=>p.puzzleId==='kanghee-ring-001')!;
const host=document.querySelector<HTMLElement>('#preview-host')!;
const status=document.querySelector<HTMLElement>('#preview-status')!;
const saved:Partial<Record<Kind,any>>={};
let handle:{getSnapshot:()=>any;destroy:()=>void}|null=null;
let kind:Kind='sudoku',attempt='';
const names={sudoku:'스도쿠',grid:'전력망',akari:'아카리'};
let sound:ReturnType<typeof puzzleSound>|null=null;
function suspend(){sound?.close();sound=null;if(handle){saved[kind]=handle.getSnapshot();handle.destroy();handle=null;}attempt='';}
function open(next:Kind){
 suspend();kind=next;
 const context={stageId:'independent-preview',slotId:kind,attemptId:crypto.randomUUID()};attempt=context.attemptId;
 const mount=kind==='sudoku'?mountMinigame:kind==='grid'?mountGrid:mountAkari;
 const puzzle=kind==='sudoku'?sudoku:kind==='grid'?grid:akari;
 const validator=kind==='sudoku'?validateHostResult:kind==='grid'?validateGridResult:validateAkariResult;
 sound=puzzleSound(attempt);
 handle=mount(host,{...context,puzzle,snapshot:saved[kind]},(result:any,snapshot:any)=>{
  if(attempt!==context.attemptId||!validator(puzzle,context,result))return;
  sound?.close(result.outcome);sound=null;
  attempt='';handle?.destroy();handle=null;saved[kind]=snapshot;
  status.textContent=names[kind]+(result.outcome==='solved'?' · 정답 확인 완료! 다른 퍼즐도 골라보세요.':' · 닫은 위치를 보관했어요. 다시 누르면 이어집니다.');
  document.querySelector<HTMLButtonElement>(`[data-puzzle="${kind}"]`)?.focus();
 });
 sound.open(false);listenToGuide(host,sound);
 status.textContent=names[kind]+' · 연습을 마친 뒤 새 실전으로 이어집니다.';
 history.replaceState(null,'','?puzzle='+kind);
}
document.querySelectorAll<HTMLButtonElement>('[data-puzzle]').forEach(button=>button.addEventListener('click',()=>open(button.dataset.puzzle as Kind)));
document.querySelector('#preview-reset')!.addEventListener('click',()=>{suspend();delete saved[kind];open(kind);});
window.addEventListener('pagehide',suspend);
const requested=new URLSearchParams(location.search).get('puzzle');
open(requested==='grid'||requested==='akari'?requested:'sudoku');
