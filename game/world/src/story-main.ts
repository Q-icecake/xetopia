import Phaser from 'phaser';
import './style.css';
import './story.css';
import './illustrated.css';
import './guidance.css';
import {WorldGuide,STORY} from './guidance.ts';
import '../../sudoku.css';
import '../../minigames/choice.css';
import '../../minigames/grid.css';
import gridPuzzle from '../../minigames/data/power-grid.json';
import { mountGridGuide as mountGrid, validateGridGuide as validateGridResult } from '../../minigames/guide-host.mjs';
import '../../minigames/akari.css';
import akariPuzzle from '../../minigames/data/akari-main.json';
import { mountAkariGuide as mountAkari, validateAkariGuide as validateAkariResult } from '../../minigames/guide-host.mjs';
import fixtures from '../../data/puzzles.proposed.json';
import { mountSudokuGuide as mountMinigame,validateSudokuGuide as validateSudokuCourse } from '../../minigames/guide-host.mjs';
import { mountChoice, GYARU_RIDDLE, validateChoiceResult } from '../../minigames/choice.mjs';
import { SudokuBridge, type PuzzleHandle } from './bridge.ts';
import { GyaruModel } from './gyaru-model.ts';
import { GyaruScene } from './gyaru-scene.ts';
import { IslandModel } from './island-model.ts';
import { IslandScene } from './island-scene.ts';
import { Campaign } from './campaign.ts';
import { IceModel } from './ice-model.ts';
import { IceScene } from './ice-scene.ts';
import { HorrorModel } from './horror-model.ts';
import { HorrorScene } from './horror-scene.ts';
import { HORROR_QUESTIONS } from '../../minigames/horror-questions.mjs';
import { TERRACE_QUESTIONS } from '../../minigames/terrace-questions.mjs';
import { mountBoss } from '../../boss/runtime.mjs';
import '../../boss/style.css';

const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s)!;
const campaign=new Campaign(),held=new Set<string>(),abort=new AbortController();
const reviewStage=new URLSearchParams(location.search).get('inspectStage');
const segmentReview=reviewStage==='island'||reviewStage==='ice'||reviewStage==='horror';
if(segmentReview)campaign.stage=reviewStage;
let world:GyaruModel|IslandModel|IceModel|HorrorModel=campaign.current;
let boss:ReturnType<typeof mountBoss>|null=null,storyNotice='';
let jump=false,attack=false,accumulator=0,disposed=false,lastUI='',game:Phaser.Game;
let choiceHandle:PuzzleHandle|null=null,choiceSaved:any=null,choiceContext:any=null;
const worldGuide=new WorldGuide($('#viewport'));
const choiceResults:any[]=[],received=new Set<string>();
const clear=()=>{held.clear();jump=false;attack=false;accumulator=0;};
const focus=()=>$('#canvas-host canvas')?.focus({preventScroll:true});
const returned=()=>{clear();focus();renderUI();};
const sudoku=new SudokuBridge(campaign.gyaru,fixtures.puzzles.find(p=>p.puzzleId==='kanghee-ring-001'),$('#puzzle-container'),mountMinigame,returned,'gyaru.math',validateSudokuCourse);
const grid=new SudokuBridge(campaign.island,gridPuzzle,$('#puzzle-container'),mountGrid,returned,'island.power_console',validateGridResult);
const akari=new SudokuBridge(campaign.ice,akariPuzzle,$('#puzzle-container'),mountAkari,returned,'ice.light_console',validateAkariResult);
const horrorBridges=Object.fromEntries((['first','second']as const).map(kind=>[kind,new SudokuBridge({stageId:'horror',beginPuzzle:()=>campaign.horror.beginQuiz(kind),finishPuzzle:solved=>campaign.horror.finishQuiz(kind,solved)},HORROR_QUESTIONS[kind],$('#puzzle-container'),mountChoice,returned,'horror.'+kind,validateChoiceResult)]));
const islandFirst=new SudokuBridge({stageId:'island',beginPuzzle:()=>campaign.island.beginQuiz('first'),finishPuzzle:solved=>campaign.island.finishQuiz('first',solved)},TERRACE_QUESTIONS.island,$('#puzzle-container'),mountChoice,returned,'island.chest1',validateChoiceResult);
const iceFirst=new SudokuBridge({stageId:'ice',beginPuzzle:()=>campaign.ice.beginQuiz('first'),finishPuzzle:solved=>campaign.ice.finishQuiz('first',solved)},TERRACE_QUESTIONS.ice,$('#puzzle-container'),mountChoice,returned,'ice.chest1',validateChoiceResult);
function enterBoss(){const context=campaign.beginBoss();if(!context)return;clear();storyNotice='';boss=mountBoss($('#viewport'),context,(result:any)=>{
  if(disposed||!boss||!campaign.acceptBoss(result,boss.inspect()))return;
  const previous=boss;boss=null;previous.destroy();world=campaign.current;clear();
  storyNotice=result.outcome==='defeat'?`보스에게 쓰러졌어. 두 상자는 그대로야. E로 재도전해 봐. (패배 ${campaign.bossFailures}회)`:result.outcome==='exit'?'게이트로 돌아왔어. E로 다시 도전할 수 있어.':'';
  lastUI='';returned();
});}
function openRiddle(){
  if(choiceHandle||world!==campaign.gyaru||!campaign.gyaru.beginQuiz('riddle'))return;
  const context={stageId:'gyaru',slotId:'gyaru.nonsense',attemptId:crypto.randomUUID()};choiceContext=context;
  choiceHandle=mountChoice($('#puzzle-container'),{...context,puzzle:GYARU_RIDDLE,snapshot:choiceSaved},(result:any,saved:any)=>{
    if(disposed||world!==campaign.gyaru||choiceContext!==context||received.has(result?.attemptId)||!validateChoiceResult(GYARU_RIDDLE,context,result))return;
    received.add(result.attemptId);choiceResults.push(result);choiceSaved=saved;choiceContext=null;
    choiceHandle?.destroy();choiceHandle=null;campaign.gyaru.finishQuiz('riddle',result.outcome==='solved');returned();
  });
}
function interact(){
  if(world.mode!=='world'||boss)return;clear();storyNotice='';const near=world.nearby();
  if(near==='exit'){
    if(segmentReview&&world.useExit()){storyNotice='개발 구간 점검 완료 · 전체 한 판 진행과 별도 기록';renderUI();return;}
    if(world.useExit()&&campaign.advance()){
      sudoku.suspend();grid.suspend();akari.suspend();islandFirst.suspend();iceFirst.suspend();const previous=world.stageId;world=campaign.current;clear();
      if(previous!==world.stageId){game.scene.stop(previous);game.scene.remove(previous);
        if(world instanceof IslandModel)game.scene.add('island',new IslandScene(campaign.island,tick),true);
        else if(world instanceof IceModel)game.scene.add('ice',new IceScene(campaign.ice,tick),true);
        else if(world instanceof HorrorModel)game.scene.add('horror',new HorrorScene(campaign.horror,tick),true);}
      lastUI='';if(campaign.stage==='boss')enterBoss();else focus();
    }
  }else if(world instanceof IslandModel){if(near==='first'){if(!world.keys.key1)storyNotice='첫 번째 열쇠가 필요해.';else islandFirst.open();}else if(near==='grid'){if(!world.keys.key2)storyNotice='두 번째 열쇠가 필요해.';else grid.open();}
  }else if(world instanceof IceModel){if(near==='first'){if(!world.keys.key1)storyNotice='첫 번째 열쇠가 필요해.';else iceFirst.open();}else if(near==='akari'){if(!world.keys.key2)storyNotice='두 번째 열쇠가 필요해.';else akari.open();}
  }else if(world instanceof HorrorModel){if(near==='first'||near==='second')horrorBridges[near].open();
  }else if(near==='riddle'){
    if(!world.keys.key1)$('#world-message').textContent='첫 번째 열쇠가 필요해.';
    else if(!world.quiz.riddle)openRiddle();
  } else if(near==='math'){
    if(!world.keys.key2)$('#world-message').textContent='원형 적을 모두 물리치고 두 번째 열쇠를 챙겨봐.';
    else if(!world.quiz.math)sudoku.open();
  }
  renderUI();
}
function pause(){if(world.mode==='world'){clear();world.pause();renderUI();$('#resume').focus();}}
function resume(){clear();world.resume();focus();renderUI();}
function renderUI(){
  const world=campaign.current;
  worldGuide.update(world,!!boss);
  const near=world.nearby(),gyaru=world instanceof GyaruModel,island=world instanceof IslandModel,horror=world instanceof HorrorModel;
  const deviceSolved=world instanceof IslandModel?world.powerRestored:world instanceof IceModel?world.pathLit:false;
  const inventory=`<span class="${world.keys.key1?'found':''}">열쇠Ⅰ</span><span class="${world.keys.key2?'found':''}">열쇠Ⅱ</span><b>상자 ${world.solvedCount} / 2</b>`;
  const id=[campaign.stage,world.stageId,world.mode,world.objective,near,world.player.hp,inventory,storyNotice].join(':');
  if(id===lastUI)return;lastUI=id;
  $('#viewport').dataset.mode=world.mode;$('#viewport').dataset.stage=world.stageId;document.body.dataset.stage=world.stageId;
  $('.world-name>span').textContent='XETOPIA · CHAPTER '+(gyaru?'01':island?'02':horror?'04':'03');$('h1').textContent=gyaru?'갸루 · 빛을 잃은 거리':island?'무인도 · 잠든 유적':horror?'공포 · 침묵한 성당':'아이스 · 얼음 속의 빛';
  $('#hearts').innerHTML=Array.from({length:8},(_,i)=>`<i class="${i>=world.player.hp?'empty':''}"></i>`).join('');
  $('.hp').setAttribute('aria-label',`체력 ${world.player.hp} / 8`);
  $('#inventory').innerHTML=inventory;
  $('#objective').textContent=campaign.stage==='ending'?'모든 길에 빛이 돌아왔어.':world.objective;
  $('#pause-panel').hidden=world.mode!=='paused'||!!boss;$('#complete-panel').hidden=campaign.stage!=='ending';
  const solvedNear=world instanceof GyaruModel?((near==='riddle'||near==='math')&&world.quiz[near]):near==='first'?world.quiz.first:(near==='second'||near==='grid'||near==='akari')?world.quiz.second:false;
  $('#interact').hidden=world.mode!=='world'||!near||!!solvedNear;
  $('#interact span').textContent=near==='first'?'첫 번째 상자':near==='second'?'두 번째 상자':near==='akari'?'동굴 조명 장치':near==='grid'?'유적 연결 장치':near==='riddle'?'첫 번째 상자':near==='math'?'수학 상자':gyaru?'무인도로 향하기':island?'얼음 동굴로 향하기':horror?'보스에게 도전하기':'성당으로 향하기';
  $('#world-message').textContent=storyNotice||(segmentReview?'개발 구간 점검 · 전체 진행과 별도 기록':'');
  if(campaign.stage==='ending')$('#explore').focus();
}
function tick(delta:number){
  if(disposed)return;if(world.mode!=='world'){accumulator=0;renderUI();return;}
  accumulator+=Math.min(delta,50)/1000;
  while(accumulator>=1/120){world.step(1/120,{left:held.has('KeyA')||held.has('ArrowLeft'),right:held.has('KeyD')||held.has('ArrowRight'),up:held.has('KeyW')||held.has('ArrowUp'),down:held.has('KeyS')||held.has('ArrowDown'),jump,attack});jump=false;attack=false;accumulator-=1/120;}
  renderUI();
}
const controls=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyE','KeyF','KeyP','Escape'];
window.addEventListener('keydown',e=>{
  if(!controls.includes(e.code)||world.mode==='puzzle'||boss||e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();world.mode==='paused'?resume():pause();return;}
  if(e.target instanceof Element&&e.target.closest('button,input,a,dialog'))return;e.preventDefault();if(world.mode!=='world')return;
  if(e.code==='KeyE'){interact();return;}if(e.code==='Space')jump=true;if(e.code==='KeyF')attack=true;held.add(e.code);
},{signal:abort.signal});
window.addEventListener('keyup',e=>held.delete(e.code),{signal:abort.signal});
window.addEventListener('blur',()=>{clear();pause();},{signal:abort.signal});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();pause();}},{signal:abort.signal});
$('#pause').addEventListener('click',pause,{signal:abort.signal});$('#resume').addEventListener('click',resume,{signal:abort.signal});$('#interact').addEventListener('click',interact,{signal:abort.signal});
$('#respawn').addEventListener('click',()=>{clear();world.respawn();focus();renderUI();},{signal:abort.signal});
$('#explore').addEventListener('click',()=>location.reload(),{signal:abort.signal});
document.body.classList.add('story');$('h1').textContent='갸루 · 빛을 잃은 거리';
game=new Phaser.Game({type:Phaser.CANVAS,width:1920,height:1200,parent:'canvas-host',backgroundColor:'#30233e',banner:false,audio:{noAudio:true},
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[world instanceof IslandModel?new IslandScene(world,tick):world instanceof IceModel?new IceScene(world,tick):world instanceof HorrorModel?new HorrorScene(world,tick):new GyaruScene(campaign.gyaru,tick)],
  callbacks:{postBoot(g){g.canvas.tabIndex=0;g.canvas.setAttribute('aria-label','갸루 맵. A D 이동, Space 점프, W S 사다리, F 스윙, E 상자 열기.');g.canvas.focus();}}});
function destroy(){
  if(disposed)return;disposed=true;clear();choiceContext=null;
  if(choiceHandle){choiceSaved=choiceHandle.getSnapshot();choiceHandle.destroy();choiceHandle=null;campaign.gyaru.finishQuiz('riddle',false);}
  sudoku.destroy();grid.destroy();akari.destroy();islandFirst.destroy();iceFirst.destroy();Object.values(horrorBridges).forEach(b=>b.destroy());boss?.destroy();boss=null;campaign.cancelBoss();worldGuide.destroy();abort.abort();game.destroy(true);
}
window.addEventListener('pagehide',destroy,{signal:abort.signal});
Object.defineProperty(window,'xetopiaInspect',{value:()=>structuredClone({buildScope:segmentReview?'segment-review':'campaign',world:world.snapshot(),campaign:campaign.snapshot(),sudoku:sudoku.inspect(),grid:grid.inspect(),islandFirst:islandFirst.inspect(),iceFirst:iceFirst.inspect(),akari:akari.inspect(),horrorQuizzes:Object.fromEntries(Object.entries(horrorBridges).map(([k,v])=>[k,v.inspect()])),boss:boss?.inspect()??null,riddle:{mounted:!!choiceHandle,snapshot:choiceHandle?.getSnapshot()??choiceSaved,results:choiceResults},held:[...held],disposed}),writable:false,configurable:false});
renderUI();
