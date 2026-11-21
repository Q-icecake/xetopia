import Phaser from 'phaser';
import * as audio from '../../audio/link.mjs';
import './style.css';
import '../../sudoku.css';
import fixtures from '../../data/puzzles.proposed.json';
import { mountMinigame,validateHostResult } from '../../minigames/sudoku-course.mjs';
import { validatePuzzle } from '../../logic/rules.mjs';
import { WorldModel } from './model.ts';
import { SudokuBridge } from './bridge.ts';
import { GardenScene } from './garden.ts';

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const puzzle=fixtures.puzzles.find(p=>p.puzzleId==='kanghee-ring-001');
if(!puzzle || !validatePuzzle(puzzle).ok) throw Error('Invalid Sudoku fixture');
const world=new WorldModel();
const held=new Set<string>();
let jump=false, accumulator=0, disposed=false, game: Phaser.Game;
let lastUI='';
const abort=new AbortController();
const clearInput=()=>{ held.clear(); jump=false; accumulator=0; };
const canvasFocus=()=>$('#canvas-host canvas')?.focus({preventScroll:true});
const returned=()=>{clearInput();canvasFocus();updateUI();};
const bridge=new SudokuBridge(world,puzzle,$('#puzzle-container'),mountMinigame,returned,'training.sudoku',validateHostResult);
const movement=['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyE','Escape','KeyP'];

function interact() {
  if(world.mode!=='world') return;
  if(world.nearby()==='device' && !world.gateOpen) {
    clearInput();
    if(!bridge.open()) $('#world-message').textContent='장치를 열지 못했어요. 다시 시도해 주세요.';
  } else if(world.nearby()==='exit') { clearInput(); world.useExit(); }
  updateUI();
}
function pause() { if(world.mode==='world') { clearInput(); world.pause(); audio.pauseGame(); updateUI(); $('#resume').focus(); } }
function resume() { clearInput(); world.resume(); audio.resumeGame(); canvasFocus(); updateUI(); }
function updateUI() {
  const near=world.nearby();
  const identity=[world.mode,world.gateOpen,near,world.player.hp,world.completed].join(':');
  if(identity===lastUI) return;
  lastUI=identity;
  $('#viewport').dataset.mode=world.mode;
  $('#viewport').dataset.gate=world.gateOpen?'open':'locked';
  $('#hearts').innerHTML=Array.from({length:8},(_,i)=>`<i class="${i>=world.player.hp?'empty':''}"></i>`).join('');
  $('.hp').setAttribute('aria-label',`체력 ${world.player.hp} / 8`);
  $('#objective').textContent=world.gateOpen?'열린 길을 지나 출구에서 E를 눌러 보세요.':'장치에서 모서리의 비밀을 풀어 보세요.';
  $('#pause-panel').hidden=world.mode!=='paused';
  $('#complete-panel').hidden=world.mode!=='finished';
  const usable=world.mode==='world' && ((near==='device'&&!world.gateOpen)||near==='exit');
  $('#interact').hidden=!usable;
  $('#interact span').textContent=near==='exit'?'열린 길로 나가기':bridge.inspect().snapshot?'이어서 풀기':'장치 살펴보기';
  $('#world-message').textContent=world.mode==='world'&&world.gateOpen&&near==='device'?'정답으로 길이 열렸어요. 오른쪽으로 가 보세요.':'';
  if(world.mode==='finished') $('#explore').focus();
}
function tick(delta: number) {
  if(disposed) return;
  if(world.mode!=='world') {accumulator=0;updateUI();return;}
  accumulator+=Math.min(delta,50)/1000;
  while(accumulator>=1/120) {
    const before=world.player,grounded=before.grounded,hp=before.hp;
    world.step(1/120,{left:held.has('KeyA')||held.has('ArrowLeft'),right:held.has('KeyD')||held.has('ArrowRight'),jump});
    if(jump&&grounded&&!world.player.grounded)audio.play('W01');
    if(!grounded&&world.player.grounded&&before===world.player)audio.play('W02');
    if(world.player.hp<hp)audio.signal('heart:lost',undefined,'world');
    if(before!==world.player&&hp===1)audio.signal('map:restart');
    jump=false;accumulator-=1/120;
  }
  updateUI();
}
window.addEventListener('keydown',e=>{
  if(!movement.includes(e.code)) return;
  if(world.mode==='puzzle') return;
  if(e.repeat) return;
  if(e.code==='Escape'||e.code==='KeyP') {e.preventDefault();world.mode==='paused'?resume():pause();return;}
  if(e.target instanceof Element&&e.target.closest('button,a,input,dialog')) return;
  e.preventDefault();
  if(world.mode!=='world') return;
  if(e.code==='KeyE') {interact();return;}
  if(e.code==='Space') jump=true;
  held.add(e.code);
},{signal:abort.signal});
window.addEventListener('keyup',e=>held.delete(e.code),{signal:abort.signal});
window.addEventListener('blur',()=>{clearInput();pause();},{signal:abort.signal});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();pause();}},{signal:abort.signal});
audio.muteButton($('#pause-panel'));
$('#pause').addEventListener('click',pause,{signal:abort.signal});
$('#resume').addEventListener('click',resume,{signal:abort.signal});
$('#interact').addEventListener('click',interact,{signal:abort.signal});
$('#respawn').addEventListener('click',()=>{clearInput();if(world.mode==='paused')audio.resumeGame();world.respawn();canvasFocus();updateUI();},{signal:abort.signal});
$('#explore').addEventListener('click',()=>{world.mode='world';canvasFocus();updateUI();},{signal:abort.signal});

try {
  game=new Phaser.Game({type:Phaser.CANVAS,width:960,height:600,parent:'canvas-host',backgroundColor:'#e2e9d8',
    banner:false,audio:{noAudio:true},render:{antialias:true,roundPixels:false},
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
    scene:[new GardenScene(world,tick)],
    callbacks:{postBoot(g){g.canvas.tabIndex=0;g.canvas.setAttribute('aria-label','연결의 정원. A D 이동, Space 점프, E 장치 작동.');g.canvas.focus();}}});
} catch {$('#boot-error').hidden=false;}

function destroy() {if(disposed)return;disposed=true;clearInput();bridge.destroy();audio.disposeAudio();abort.abort();game?.destroy(true);}
window.addEventListener('pagehide',destroy,{signal:abort.signal});
// Read-only QA surface. Completion and movement must use the actual controls.
Object.defineProperty(window,'xetopiaInspect',{value:()=>structuredClone({world:world.snapshot(),puzzle:bridge.inspect(),held:[...held],disposed}),writable:false,configurable:false});
updateUI();
