import Phaser from 'phaser';
import * as audio from '../../audio/link.mjs';
import './style.css';
import './story.css';
import './illustrated.css';
import './guidance.css';
import './film.css';
import './sound-check.css';
import {waitForSoundCheck} from './sound-check.ts';
import {showFilm} from './film-player.ts';
import {FilmDirector, watchPractice} from './film-director.ts';
import {devices, exits, filmFile, mapDevices, practices, type Device, type FilmId} from './film-catalog.ts';
import {MAX_HEARTS,HINT_AFTER,HEART_LABELS,HEART_EVENTS,type HeartSite} from './hearts.ts';
import {FEEL_EVENTS,reducedMotion} from './feel.ts';
import {KeyLocks, keyForDevice, NUMERAL, SLOTS} from './key-locks.ts';
import {KeyDisplay} from './key-display.ts';
import {hudEffect} from './vfx.ts';
import {WorldGuide,STORY,HazardWarning} from './guidance.ts';
import '../../sudoku.css';
import '../../minigames/choice.css';
import '../../minigames/grid.css';
import gridPuzzle from '../../minigames/data/power-grid.json';
import { mountGridGuide, validateGridGuide as validateGridResult } from '../../minigames/guide-host.mjs';
import '../../minigames/akari.css';
import akariPuzzle from '../../minigames/data/akari-main.json';
import { mountAkariGuide, validateAkariGuide as validateAkariResult } from '../../minigames/guide-host.mjs';
import fixtures from '../../data/puzzles.proposed.json';
import { mountSudokuGuide,validateSudokuGuide as validateSudokuCourse } from '../../minigames/guide-host.mjs';
import { heartGlyphs, mountChoice, GYARU_RIDDLE, validateChoiceResult } from '../../minigames/choice.mjs';
import { SudokuBridge, type Mount, type PuzzleHandle } from './bridge.ts';
import { GYARU, GyaruModel } from './gyaru-model.ts';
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
const firstActionPreview=location.pathname==='/checkpoints/cp23-p3/'&&new URLSearchParams(location.search).get('firstAction')==='gyaru';
const segmentReview=reviewStage==='island'||reviewStage==='ice'||reviewStage==='horror';
if(!segmentReview&&!firstActionPreview){
  await waitForSoundCheck($('#sound-check'));
  $<HTMLVideoElement>('#opening video').src=filmFile('V00');
}
$('#sound-check').remove();
$('#viewport').classList.remove('checking-sound');
if(segmentReview)campaign.stage=reviewStage;
const films=new FilmDirector();
function withGuideClock(mount: Mount): Mount {
  return (host, options, done) => {
    // The bridge also provides a non-enumerable audio handle on these per-attempt options.
    Object.defineProperty(options, 'clock', {value: films.guideNow});
    return mount(host, options, done);
  };
}
const mountMinigame = withGuideClock(mountSudokuGuide);
const mountGrid = withGuideClock(mountGridGuide);
const mountAkari = withGuideClock(mountAkariGuide);
const opening=segmentReview||firstActionPreview ? null : films.request('V00');
if(opening)$('#viewport').classList.add('showing-opening');
let world:GyaruModel|IslandModel|IceModel|HorrorModel=campaign.current;
let boss:ReturnType<typeof mountBoss>|null=null,storyNotice='';
let jump=false,attack=false,disposed=false,lastUI='',game:Phaser.Game;
let choiceHandle:PuzzleHandle|null=null,choiceSaved:any=null,choiceContext:any=null;
let riddleSound:ReturnType<typeof audio.puzzleSound>|null=null;
const worldGuide=new WorldGuide($('#viewport'));
const locks=new KeyLocks();
const keyDisplay=new KeyDisplay($('#viewport'));
let restarting=false, reasonTimer=0, restartTimer=0, recapTimer=0, heartView='';
const hazardWarning=new HazardWarning($('#heart-warning'),()=>audio.play('P02'));
const choiceResults:any[]=[],received=new Set<string>();
const clear=()=>{held.clear();jump=false;attack=false;world.feel.clearStep();};
const bellLine=document.createElement('output');
bellLine.className='bell-line';bellLine.hidden=true;bellLine.setAttribute('role','status');$('#viewport').append(bellLine);
const focus=()=>$('#canvas-host canvas')?.focus({preventScroll:true});
const returned=()=>{clear();focus();renderUI();};
function present(id:FilmId, resumeView:()=>void, once=true) {
  if(disposed||films.active)return;
  const view=segmentReview ? null : films.request(id,once);
  if(!view){resumeView();return;}
  clear();
  showFilm(view,game.canvas,()=>{if(!disposed)resumeView();});
}
// The bridge invokes this callback only after its validator and the world have handled the result.
function afterDevice(device:Device, bridge:SudokuBridge, awarded:boolean) {
  if(awarded && bridge.results.at(-1)?.outcome==='solved')present(devices[device][1],returned);
  else returned();
}
const sudoku:SudokuBridge=new SudokuBridge(campaign.gyaru,fixtures.puzzles.find(p=>p.puzzleId==='kanghee-ring-001'),$('#puzzle-container'),mountMinigame,()=>afterDevice('gyaru.math',sudoku,campaign.gyaru.quiz.math),'gyaru.math',validateSudokuCourse,()=>campaign.puzzleHearts('gyaru.math','guide'));
const grid:SudokuBridge=new SudokuBridge(campaign.island,gridPuzzle,$('#puzzle-container'),mountGrid,()=>afterDevice('island.power_console',grid,campaign.island.quiz.second),'island.power_console',validateGridResult,()=>campaign.puzzleHearts('island.power_console','guide'));
const akari:SudokuBridge=new SudokuBridge(campaign.ice,akariPuzzle,$('#puzzle-container'),mountAkari,()=>afterDevice('ice.light_console',akari,campaign.ice.quiz.second),'ice.light_console',validateAkariResult,()=>campaign.puzzleHearts('ice.light_console','guide'));
const horrorBridges:Record<string,SudokuBridge>=Object.fromEntries((['first','second']as const).map(kind=>[kind,new SudokuBridge({stageId:'horror',beginPuzzle:()=>campaign.horror.beginQuiz(kind),finishPuzzle:solved=>campaign.horror.finishQuiz(kind,solved)},HORROR_QUESTIONS[kind],$('#puzzle-container'),mountChoice,()=>afterDevice(`horror.${kind}`,horrorBridges[kind],campaign.horror.quiz[kind]),'horror.'+kind,validateChoiceResult,()=>campaign.puzzleHearts('horror.'+kind,'quiz'))]));
const islandFirst:SudokuBridge=new SudokuBridge({stageId:'island',beginPuzzle:()=>campaign.island.beginQuiz('first'),finishPuzzle:solved=>campaign.island.finishQuiz('first',solved)},TERRACE_QUESTIONS.island,$('#puzzle-container'),mountChoice,()=>afterDevice('island.chest1',islandFirst,campaign.island.quiz.first),'island.chest1',validateChoiceResult,()=>campaign.puzzleHearts('island.chest1','quiz'));
const iceFirst:SudokuBridge=new SudokuBridge({stageId:'ice',beginPuzzle:()=>campaign.ice.beginQuiz('first'),finishPuzzle:solved=>campaign.ice.finishQuiz('first',solved)},TERRACE_QUESTIONS.ice,$('#puzzle-container'),mountChoice,()=>afterDevice('ice.chest1',iceFirst,campaign.ice.quiz.first),'ice.chest1',validateChoiceResult,()=>campaign.puzzleHearts('ice.chest1','quiz'));
function drawHearts(change=''){
  const hp=world.player.hp,key=world.stageId+'-'+hp;
  if(!change && heartView===key)return;
  heartView=key;$('#hearts').innerHTML=heartGlyphs({hp,max:MAX_HEARTS},change);
  $('.hp').setAttribute('aria-label','체력 '+hp+' / '+MAX_HEARTS);
}
function showReason(text:string){
  clearTimeout(reasonTimer);$('#heart-reason').textContent=text;
  reasonTimer=window.setTimeout(()=>{$('#heart-reason').textContent='';},1200);
}
function closeEmptyPuzzle(){
  if(choiceHandle){
    riddleSound?.close();riddleSound=null;
    choiceSaved=choiceHandle.getSnapshot();choiceContext=null;choiceHandle.destroy();choiceHandle=null;
    campaign.gyaru.finishQuiz('riddle',false);
  }
  for(const bridge of [sudoku,grid,akari,islandFirst,iceFirst,...Object.values(horrorBridges)])bridge.suspend();
}
function restartSequence(site:HeartSite,reset:()=>void){
  if(restarting)return;
  restarting=true;locks.cancel();keyDisplay.clear();clear();const overlay=$('#heart-restart');
  const fromDialog=world.mode==='puzzle';
  const start=()=>{
    if(fromDialog)closeEmptyPuzzle();
    overlay.hidden=false;overlay.dataset.phase='break';overlay.querySelector('strong')!.textContent='';
    restartTimer=window.setTimeout(()=>{
      overlay.dataset.phase='dark';
      const label=HEART_LABELS[site.cause];
      const particle=(label.charCodeAt(label.length-1)-0xac00)%28===0||label.endsWith('물')?'로':'으로';
      overlay.querySelector('strong')!.textContent=label+particle+' 하트를 모두 잃었어 — 맵 처음부터!';
      restartTimer=window.setTimeout(()=>{
        reset();overlay.dataset.phase='light';lastUI='';drawHearts();renderUI();
        restartTimer=window.setTimeout(()=>{
          overlay.hidden=true;restarting=false;returned();
          const worst=world.hearts.lastWorst;
          if(worst&&world.hearts.restarts>=HINT_AFTER){
            const line=$('#heart-recap');line.textContent='지난번엔 '+HEART_LABELS[worst.cause]+'에서 하트를 가장 많이 잃었어';line.hidden=false;
            clearTimeout(recapTimer);recapTimer=window.setTimeout(()=>{line.hidden=true;},1500);
          }
        },400);
      },900);
    },300);
  };
  if(fromDialog)restartTimer=window.setTimeout(start,600);else start();
}
for(const map of [campaign.gyaru,campaign.island,campaign.ice,campaign.horror]){
  map.onSound=id=>{
    if(map!==world||disposed)return;
    if(id==='P01')audio.signal('bell:tick',undefined,'beat');
    else audio.play(id);
  };
  map.feel.onCue=mark=>{
    const name=FEEL_EVENTS[mark.kind as keyof typeof FEEL_EVENTS];
    if(map!==world||disposed)return;
    if(name)window.dispatchEvent(new CustomEvent(name,{detail:{stageId:map.stageId,...mark}}));
    if(name==='bell:tick' && map instanceof HorrorModel){
      audio.bellActive(true);
      audio.signal(name,undefined,map.buttonMs===0?'first':'beat');
    }else if(name)audio.signal(name);
    else if(mark.kind==='chest')audio.signal('chest');
    // device shares the validated bridge reward P07.
  };
  map.hearts.onEvent=event=>{
    if(map!==world||disposed)return;
    if(event.name===HEART_EVENTS.lost||event.name===HEART_EVENTS.gained){
      drawHearts(event.name===HEART_EVENTS.lost?'lost':'gained');showReason(event.text);
      const glyph=$('#hearts').querySelector('.heart-lost,.heart-gained')??$('#hearts');
      hudEffect($<HTMLCanvasElement>('#heart-fx'),glyph,map.stageId,event.name===HEART_EVENTS.gained,event.hp===0);
    }
    window.dispatchEvent(new CustomEvent(event.name,{detail:{stageId:map.stageId,...event}}));
    const cause=event.site?.cause;
    if(event.name===HEART_EVENTS.lost){
      const wrong=cause==='quiz'||cause==='guide';
      if(wrong)audio.heartFeedback(event.name,cause);
      else audio.signal(event.name,undefined,'world');
      if(cause==='guide'&&event.site&&map.hearts.count(event.site.id)===HINT_AFTER)audio.play('P02');
    }else if(event.name===HEART_EVENTS.gained||event.name===HEART_EVENTS.bonus){
      audio.heartFeedback(event.name);
    }else if(event.name===HEART_EVENTS.restart){
      audio.signal(event.name,'transition:restart');
      audio.enterMap(map.stageId,true);
    }else if(event.name===HEART_EVENTS.returned)audio.signal(event.name);
  };
  map.hearts.onEmpty=restartSequence;
}
function enterBoss(){const context=campaign.beginBoss();if(!context)return;clear();storyNotice='';boss=mountBoss($('#viewport'),{...context,onHeartLost:(hit:unknown)=>window.dispatchEvent(new CustomEvent(HEART_EVENTS.lost,{detail:{stageId:'boss',hit}}))},(result:any)=>{
  if(disposed||!boss||!campaign.acceptBoss(result,boss.inspect()))return;
  audio.mark('verified',{outcome:result.outcome,stage:campaign.stage,attemptId:result.attemptId});
  const previous=boss;boss=null;previous.destroy();world=campaign.current;clear();
  storyNotice=result.outcome==='defeat'?`보스에게 쓰러졌어. 두 상자는 그대로야. E로 재도전해 봐. (패배 ${campaign.bossFailures}회)`:result.outcome==='exit'?'게이트로 돌아왔어. E로 다시 도전할 수 있어.':'';
  if(result.outcome==='victory'&&campaign.stage==='ending'){
    audio.play('X13','transition:ending');audio.play('M07','ending');
    lastUI='';renderUI();present('V21',returned);return;
  }
  else audio.enterMap(world.stageId);
  lastUI='';returned();
});audio.leaveMap();}
function openRiddle(){
  if(choiceHandle||world!==campaign.gyaru||!campaign.gyaru.beginQuiz('riddle'))return false;
  const context={stageId:'gyaru',slotId:'gyaru.nonsense',attemptId:crypto.randomUUID()};choiceContext=context;
  const sound=audio.puzzleSound(context.attemptId);riddleSound=sound;
  choiceHandle=mountChoice($('#puzzle-container'),{...context,puzzle:GYARU_RIDDLE,snapshot:choiceSaved,audio:sound,hearts:campaign.puzzleHearts(context.slotId,'quiz')},(result:any,saved:any)=>{
    if(disposed||world!==campaign.gyaru||choiceContext!==context||received.has(result?.attemptId)||!validateChoiceResult(GYARU_RIDDLE,context,result))return;
    received.add(result.attemptId);choiceResults.push(result);choiceSaved=saved;choiceContext=null;
    sound.close(result.outcome);riddleSound=null;
    choiceHandle?.destroy();choiceHandle=null;const accepted=campaign.gyaru.finishQuiz('riddle',result.outcome==='solved');
    if(accepted&&result.outcome==='solved'){audio.play('P07');present(devices['gyaru.nonsense'][1],returned);}
    else returned();
  });sound.open();return true;
}
function interact(){
  if(restarting||films.active||locks.pending||world.mode!=='world'||boss)return;
  if(world instanceof HorrorModel&&world.onBell&&!world.bridge){world.stopBell();focus();renderUI();return;}
  clear();storyNotice='';const near=world.nearby();
  const slot=keyForDevice(near);
  if(slot){
    if(!world.keys[slot]){
      audio.play('W09');keyDisplay.shake(slot);
      storyNotice=slot==='key1'?'첫 번째 열쇠가 필요해.':world instanceof GyaruModel?'원형 적을 모두 물리치고 두 번째 열쇠를 챙겨봐.':'두 번째 열쇠가 필요해.';
    }else{
      const map=world;
      const open=()=>{
        if(disposed||restarting||world!==map||map.mode!=='world'||map.nearby()!==near)return false;
        if(map instanceof GyaruModel)return near==='riddle'?openRiddle():sudoku.open();
        if(map instanceof IslandModel)return near==='first'?islandFirst.open():grid.open();
        if(map instanceof IceModel)return near==='first'?iceFirst.open():akari.open();
        return horrorBridges[slot==='key1'?'first':'second'].open();
      };
      const index=slot==='key1'?0:1;
      const device=mapDevices[map.stageId as keyof typeof mapDevices][index];
      const solved=map instanceof GyaruModel ? (index===0?map.quiz.riddle:map.quiz.math)
        : (index===0?map.quiz.first:map.quiz.second);
      const unlock=()=>{
        const use=locks.start(slot,reducedMotion(),()=>{
          const mounted=open();
          if(mounted&&!segmentReview)watchPractice($('#puzzle-container'),(kind,frame)=>{
            present(practices[kind],()=>{if(frame.isConnected)frame.contentWindow?.focus();});
          });
          return mounted;
        });
        if(use)keyDisplay.fly(slot,null,use.duration);
      };
      if(solved)unlock();else present(devices[device][0],unlock);
    }
    renderUI();return;
  }
  if(near==='exit'){
    if(segmentReview&&world.useExit()){storyNotice='개발 구간 점검 완료 · 전체 한 판 진행과 별도 기록';renderUI();return;}
    if(world.useExit()&&campaign.advance()){
      audio.play('W12');
      sudoku.suspend();grid.suspend();akari.suspend();islandFirst.suspend();iceFirst.suspend();const previous=world.stageId;world=campaign.current;clear();
      if(previous!==world.stageId){audio.enterMap(world.stageId);game.scene.stop(previous);game.scene.remove(previous);
        if(world instanceof IslandModel)game.scene.add('island',new IslandScene(campaign.island,tick),true);
        else if(world instanceof IceModel)game.scene.add('ice',new IceScene(campaign.ice,tick),true);
        else if(world instanceof HorrorModel)game.scene.add('horror',new HorrorScene(campaign.horror,tick),true);}
      lastUI='';renderUI();
      const bossGate=campaign.stage==='boss';
      present(exits[previous as keyof typeof exits],bossGate?enterBoss:focus,bossGate);
    }
  }
  renderUI();
}
function pause(){if(!restarting&&!films.active&&world.mode==='world'){locks.cancel();keyDisplay.clear();clear();world.pause();audio.pauseGame();renderUI();$('#resume').focus();}}
function resume(){clear();world.resume();audio.resumeGame();focus();renderUI();}
function renderUI(){
  const world=campaign.current;
  worldGuide.update(world,!!boss);
  const bell=world instanceof HorrorModel?world:null;
  const atBell=!!bell&&bell.onBell&&world.mode==='world'&&!boss;
  if(bell)audio.bellActive(atBell && (!bell.bridge || bell.bellPhase==='result'));
  const line=atBell?bell!.bellLine:'';
  $('#viewport').toggleAttribute('data-bell-active',!!line);
  bellLine.hidden=!line;if(bellLine.textContent!==line)bellLine.textContent=line;
  // The frozen guide still prints seconds. Replace its device caption in this host before paint.
  if(bell&&bell.quiz.first&&!bell.bridge){
    const beacon=$('.world-beacon span');
    if(beacon.textContent?.includes('3초')||atBell)beacon.textContent=atBell?'성당의 종':'Space · 종 받침대에 올라가';
  }
  hazardWarning.update(world,restarting||!!boss||world.mode!=='world');
  const marker=$('#heart-marker'),worst=world.hearts.lastWorst;
  marker.hidden=!worst||world.hearts.restarts<HINT_AFTER||!!boss;
  if(worst&&!marker.hidden){marker.style.left=worst.x/9.6+'%';marker.style.top=Math.min(97,worst.y/6)+'%';}
  const near=world.nearby(),gyaru=world instanceof GyaruModel,island=world instanceof IslandModel,horror=world instanceof HorrorModel;
  const deviceSolved=world instanceof IslandModel?world.powerRestored:world instanceof IceModel?world.pathLit:false;
  const solved=world instanceof GyaruModel?{key1:world.quiz.riddle,key2:world.quiz.math}:{key1:world.quiz.first,key2:world.quiz.second};
  locks.bind(world.keys,solved);
  const inventory=SLOTS.map(slot=>{
    const found=world.keys[slot],used=found&&locks.state(slot)==='open';
    return '<span data-slot="'+slot+'" class="'+(found?'found':'')+'">열쇠'+NUMERAL[slot]+(used?' · 사용함':'')+'</span>';
  }).join('')+'<b>상자 '+world.solvedCount+' / 2</b>';
  const id=[campaign.stage,world.stageId,world.mode,world.objective,near,atBell,bell?.bellPhase,world.player.hp,inventory,storyNotice].join(':');
  const keyUI=id+locks.state('key1')+locks.state('key2')+films.active+!!boss+restarting;
  if(keyUI===lastUI)return;lastUI=keyUI;
  $('#viewport').dataset.mode=world.mode;$('#viewport').dataset.stage=world.stageId;document.body.dataset.stage=world.stageId;
  $('.world-name>span').textContent='XETOPIA · CHAPTER '+(gyaru?'01':island?'02':horror?'04':'03');$('h1').textContent=gyaru?'갸루 · 빛을 잃은 거리':island?'무인도 · 잠든 유적':horror?'공포 · 침묵한 성당':'아이스 · 얼음 속의 빛';
  drawHearts();
  $('#inventory').innerHTML=inventory;
  keyDisplay.update(world.stageId,world.keys,locks,world.mode==='world'&&!boss&&!films.active&&!restarting);
  $('#objective').textContent=campaign.stage==='ending'?'모든 길에 빛이 돌아왔어.':world.objective;
  $('#pause-panel').hidden=world.mode!=='paused'||!!boss;$('#complete-panel').hidden=campaign.stage!=='ending';
  const solvedNear=world instanceof GyaruModel?((near==='riddle'||near==='math')&&world.quiz[near]):near==='first'?world.quiz.first:(near==='second'||near==='grid'||near==='akari')?world.quiz.second:false;
  const bellControl=atBell&&!bell!.bridge;
  $('#interact').hidden=world.mode!=='world'||(!bellControl&&(!near||!!solvedNear));
  $('#interact kbd').hidden=bellControl;
  $('#interact span').textContent=bellControl?'멈추기 (E)':near==='first'?'첫 번째 상자':near==='second'?'두 번째 상자':near==='akari'?'동굴 조명 장치':near==='grid'?'유적 연결 장치':near==='riddle'?'첫 번째 상자':near==='math'?'수학 상자':gyaru?'무인도로 향하기':island?'얼음 동굴로 향하기':horror?'보스에게 도전하기':'성당으로 향하기';
  $('#world-message').textContent=storyNotice||(segmentReview?'개발 구간 점검 · 전체 진행과 별도 기록':'');
  if(campaign.stage==='ending')$('#explore').focus();
}
function tick(delta:number){
  if(disposed||films.active)return;
  if(locks.pending){locks.advance(delta);renderUI();return;}
  if(world.mode==='world'||restarting){
    world.feel.frame(Math.min(delta,50),dt=>{
      if(restarting||world.mode!=='world')return;
      world.step(dt,{left:held.has('KeyA')||held.has('ArrowLeft'),right:held.has('KeyD')||held.has('ArrowRight'),up:held.has('KeyW')||held.has('ArrowUp'),down:held.has('KeyS')||held.has('ArrowDown'),jump,attack});
      jump=false;attack=false;
    });
  }else world.feel.clearStep();
  renderUI();
}
const controls=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyE','KeyF','KeyP','Escape'];
window.addEventListener('keydown',e=>{
  if(restarting||films.active||!controls.includes(e.code)||world.mode==='puzzle'||boss||e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();world.mode==='paused'?resume():pause();return;}
  if(e.target instanceof Element&&e.target.closest('button,input,a,dialog'))return;e.preventDefault();if(world.mode!=='world'||locks.pending)return;
  if(e.code==='KeyE'){interact();return;}if(e.code==='Space')jump=true;if(e.code==='KeyF')attack=true;held.add(e.code);
},{signal:abort.signal});
window.addEventListener('keyup',e=>held.delete(e.code),{signal:abort.signal});
window.addEventListener('blur',()=>{clear();pause();},{signal:abort.signal});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();pause();}},{signal:abort.signal});
audio.muteButton($('#pause-panel'));
$('#pause').addEventListener('click',pause,{signal:abort.signal});$('#resume').addEventListener('click',resume,{signal:abort.signal});$('#interact').addEventListener('click',interact,{signal:abort.signal});
$('#respawn').addEventListener('click',()=>{clear();if(world.mode==='paused')audio.resumeGame();world.respawn();focus();renderUI();},{signal:abort.signal});
$('#explore').addEventListener('click',()=>location.reload(),{signal:abort.signal});
document.body.classList.add('story');$('h1').textContent='갸루 · 빛을 잃은 거리';
function bootWorld(){
  if(game||disposed)return;
  game=new Phaser.Game({type:Phaser.CANVAS,width:1920,height:1200,parent:'canvas-host',backgroundColor:'#30233e',banner:false,audio:{noAudio:true},
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[world instanceof IslandModel?new IslandScene(world,tick):world instanceof IceModel?new IceScene(world,tick):world instanceof HorrorModel?new HorrorScene(world,tick):new GyaruScene(campaign.gyaru,tick)],
  callbacks:{postBoot(g){g.canvas.tabIndex=0;g.canvas.setAttribute('aria-label','갸루 맵. A D 이동, Space 점프, W S 사다리, F 스윙, E 상자 열기.');
    if(opening){if(!opening.active)g.canvas.focus({preventScroll:true});}
    else {audio.enterMap(world.stageId);g.canvas.focus();
      if(firstActionPreview){
        // Start the opt-in inspection at the keyed chest. The normal game owns the whole attempt.
        const map=campaign.gyaru;
        map.keys.key1=true;
        map.player.x=GYARU.chest1.x-map.player.w/2;
        map.player.y=GYARU.chest1.y-map.player.h;
        openRiddle();
      }
    }}}});
}
if(opening){
  // Give the first media frame priority over Phaser's texture loads and canvas boot.
  $('#opening video').addEventListener('playing',()=>requestAnimationFrame(bootWorld),{once:true,signal:abort.signal});
  showFilm(opening,$('#canvas-host'),()=>{bootWorld();audio.enterMap(world.stageId);returned();});
}else bootWorld();
function destroy(){
  if(disposed)return;disposed=true;clearTimeout(reasonTimer);clearTimeout(restartTimer);clearTimeout(recapTimer);clear();choiceContext=null;
  if(choiceHandle){choiceSaved=choiceHandle.getSnapshot();choiceHandle.destroy();choiceHandle=null;campaign.gyaru.finishQuiz('riddle',false);}
  sudoku.destroy();grid.destroy();akari.destroy();islandFirst.destroy();iceFirst.destroy();Object.values(horrorBridges).forEach(b=>b.destroy());boss?.destroy();boss=null;campaign.cancelBoss();audio.disposeAudio();locks.cancel();keyDisplay.destroy();worldGuide.destroy();abort.abort();game?.destroy(true);
}
window.addEventListener('pagehide',destroy,{signal:abort.signal});
Object.defineProperty(window,'xetopiaInspect',{value:()=>structuredClone({buildScope:segmentReview?'segment-review':'campaign',world:{...world.snapshot(),feel:world.feel.snapshot(),invincibleMs:world.invincibleMs},campaign:campaign.snapshot(),sudoku:sudoku.inspect(),grid:grid.inspect(),islandFirst:islandFirst.inspect(),iceFirst:iceFirst.inspect(),akari:akari.inspect(),horrorQuizzes:Object.fromEntries(Object.entries(horrorBridges).map(([k,v])=>[k,v.inspect()])),boss:boss?.inspect()??null,riddle:{mounted:!!choiceHandle,snapshot:choiceHandle?.getSnapshot()??choiceSaved,results:choiceResults},held:[...held],disposed,film:films.inspect()}),writable:false,configurable:false});
renderUI();
