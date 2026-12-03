import * as audio from '../audio/link.mjs';
import {FEEL_EVENTS} from '../world/src/feel.ts';
import {heartGlyphs} from '../minigames/choice.mjs';
import { BossGame, CFG, HIT_NAMES } from './model.mjs';import {createBossRenderer} from './renderer.mjs';
export function validateBossResult(context,result){return result?.moduleId==='seunghan-boss'&&result.configVersion===CFG.version&&result.runId===context.runId&&result.attemptId===context.attemptId&&
  result.config?.bossHP===30&&result.config?.bossDamage===1&&result.config?.playerHP===4&&result.config?.swingDamage===1&&
  (result.outcome==='victory'&&result.bossHP===0||result.outcome==='defeat'&&result.playerHP===0&&result.bossHP>0||result.outcome==='exit'&&result.bossHP>0&&result.playerHP>0);}
/** @param {HTMLElement} container
 * @param {{runId:string,attemptId:string,failures?:number,assist?:boolean,onHeartLost?:(hit:object)=>void}} options
 * @param {Function} onResult */
export function mountBoss(container,{runId,attemptId,failures=0,assist=false,onHeartLost=null},onResult){
  const game=new BossGame({failures,assist}),root=document.createElement('section');root.className='boss-runtime';root.setAttribute('aria-label','빛을 가둔 파수꾼 전투');
  root.innerHTML='<canvas width="2000" height="1120" tabindex="0" aria-label="보스 전투. 이동 A D, 점프 Space, 스윙 F, 합친 빛 Q, 일시정지 Esc."></canvas><div class="boss-tools"><button data-boss="pause">일시정지</button><label><input type="checkbox" data-boss="assist">경고 도움</label><button data-boss="exit">게이트로 나가기</button><span class="boss-hearts" role="img"></span><span class="boss-hit-reason" role="status"></span><span class="boss-status" role="status"></span></div><div class="boss-pause" hidden><h2>잠시 숨 고르기</h2><p>충격파는 점프, 가시와 금 간 바닥은 옆으로 피해.<br>그림자 부하는 F 한 번. 모두 쓰러뜨리면 보호막이 풀려.<br>초록 빈틈 2초에 F 반격 또는 Q 빛 발사.<br>빛 두 개를 합치면 1+1=2 피해. 회피·반격으로 빛을 모아.</p><button data-boss="resume">계속하기</button></div>';
  container.append(root);const canvas=root.querySelector('canvas'),renderer=createBossRenderer(canvas,game),abort=new AbortController();let disposed=false,emitted=false,raf=null,last=0,ui='',lastHP=-1,defeatedAt=null,reasonTimer=null;
  const scene='boss:'+attemptId, intro='boss-start:'+attemptId;
  let warning='';
  const stopWarning=(fadeSeconds=0)=>{if(warning){audio.stop(warning,{fadeSeconds});warning='';}};
  audio.muteButton(root.querySelector('.boss-pause'));
  audio.warm(scene,['X02','X04','X08','X10','W06','X14','X15','X03','X05','X06','X07','X09','X11','X12','W01','W03','W05','bell:tick']);
  root.querySelector('input').checked=assist;
  game.feel.onCue=mark=>{const name=FEEL_EVENTS[mark.kind];if(name){window.dispatchEvent(new CustomEvent(name,{detail:{stageId:'boss',...mark}}));audio.signal(name,scene);}};
  const buffered=new Set();
  const inspect=()=>structuredClone({runId,attemptId,config:CFG,state:game.state,phase:game.phase,pattern:game.pattern,stage:game.stage,stageAt:game.stageAt,minions:game.minions,shielded:game.shielded,floorTiles:game.floorTiles,comboPart:game.comboPart,cycle:game.cycle,feel:game.feel.snapshot(),lastHit:game.lastHit,timer:game.timer,p:game.p,b:game.b,hazards:game.hazards,light:game.light,shots:game.shots,shotsFired:game.shotsFired,mathHits:game.mathHits,enraged:game.enraged,zones:game.zones,time:game.time,failures:game.failures,warning:game.warning,help:game.help,ending:game.ending,keys:[...game.keys],disposed});
  const emit=outcome=>{if(disposed||emitted)return;const result={moduleId:'seunghan-boss',configVersion:CFG.version,config:CFG,runId,attemptId,outcome,bossHP:game.b.hp,playerHP:game.p.hp,activeMs:Math.round(game.time*1000),failures:game.failures,assistanceUsed:game.help?'hint':'none'};if(!validateBossResult({runId,attemptId},result))return;emitted=true;game.keys.clear();onResult(result);};
  const sync=()=>{const key=[game.state,game.p.hp,game.b.hp,game.failures,game.warning,game.phase,game.minions.length,game.light].join(':');if(key===ui)return;ui=key;root.querySelector('.boss-pause').hidden=game.state!=='paused';root.querySelector('[data-boss="pause"]').textContent=game.state==='paused'?'계속하기':'일시정지';if(lastHP!==game.p.hp){
    const hit=lastHP>game.p.hp;lastHP=game.p.hp;
    const row=root.querySelector('.boss-hearts');row.innerHTML=heartGlyphs({hp:lastHP,max:CFG.playerHP},hit?'lost':'');
    row.setAttribute('aria-label','하트 '+lastHP+' / '+CFG.playerHP);
    if(hit){const reason=HIT_NAMES[game.lastHit.cause]+' −1';root.querySelector('.boss-hit-reason').textContent=reason;
      clearTimeout(reasonTimer);reasonTimer=setTimeout(()=>{root.querySelector('.boss-hit-reason').textContent='';},1200);onHeartLost?.(game.lastHit);}
  }root.querySelector('.boss-status').textContent=`보스 ${game.stage}단계 ${game.b.hp}/${CFG.bossHP}${game.shielded?' · 보호막 '+game.minions.length:''} · 빛 ${game.light}/2 · 패배 ${game.failures} · 예고 ${game.warning.toFixed(1)}초`;};
  const pause=()=>{game.keys.clear();buffered.clear();if(game.state==='playing'){game.pause();audio.pauseGame();sync();root.querySelector('[data-boss="resume"]').focus();}};
  const resume=()=>{game.keys.clear();if(game.state==='paused'){game.pause();audio.resumeGame();last=0;game.feel.clearStep();canvas.focus();sync();}};
  root.addEventListener('click',e=>{const act=e.target.closest('[data-boss]')?.dataset.boss;if(act==='pause')game.state==='paused'?resume():pause();if(act==='resume')resume();if(act==='exit')emit(game.state==='won'?'victory':game.state==='lost'?'defeat':'exit');},{signal:abort.signal});
  root.querySelector('input').addEventListener('change',e=>{game.assist=e.target.checked;canvas.focus();sync();},{signal:abort.signal});
  function command(code){
    if(code==='Space'){
      const vy=game.p.vy;game.jump();if(game.p.vy<0&&vy!==game.p.vy)audio.play('W01',scene);
    }
    if(code==='KeyF'){
      const cool=game.p.cool;game.attack();if(game.p.cool>cool)audio.play('W03',scene);
    }
    if(code==='KeyQ'&&game.state==='playing')audio.play(game.fire()?'X06':'X07',scene);
  }
  // Observe the public result of each fixed step, before the next step or a draw.
  function stepWithSound(dt){
    const phase=game.phase,state=game.state,hp=game.p.hp,stage=game.stage,shield=game.shielded,minions=game.minions.length;
    const melee=game.p.hit,shots=game.shots;
    game.step(dt);
    if(state!=='playing')return;
    if(game.p.hp<hp)audio.signal('heart:lost',scene,game.lastHit?.cause==='wave'?'wave':'world');
    if((phase!=='recover'||shield)&&((!melee&&game.p.hit&&game.minions.length===minions)||shots.some(shot=>shot.spent)))audio.play('X05',scene);
    if(game.stage!==stage){stopWarning();audio.play('X09',scene);}
    if(game.state==='won'||game.state==='lost'){
      audio.mark('verified',{scene,outcome:game.state,bossHP:game.b.hp,playerHP:game.p.hp});
      stopWarning();audio.play(game.state==='won'?'X11':'X12','transition:'+attemptId);return;
    }
    if(phase===game.phase)return;
    if(game.phase==='warn'){
      audio.stop(intro);warning='boss-warning:'+attemptId+':'+game.cycle;audio.play('X02',warning);
      if(game.pattern==='floor')audio.signal('bell:tick',warning,'first');
    }else if(game.phase==='attack'){
      stopWarning(.12);if(game.pattern!=='floor')audio.play(game.pattern==='wave'?'X14':'X15',scene);
    }else if(game.phase==='recover'&&game.evaded)audio.play('X03',scene);
  }
  const codes=['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyF','KeyQ','Escape','KeyP'];
  window.addEventListener('keydown',e=>{if(!codes.includes(e.code)||e.repeat)return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();game.state==='paused'?resume():pause();return;}if(e.target instanceof Element&&e.target.closest('button,input'))return;e.preventDefault();if(game.state==='playing'){game.keys.add(e.code);if(game.feel.remaining)buffered.add(e.code);else command(e.code);}},{signal:abort.signal});
  window.addEventListener('keyup',e=>game.keys.delete(e.code),{signal:abort.signal});window.addEventListener('blur',pause,{signal:abort.signal});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},{signal:abort.signal});
  const frame=ms=>{if(disposed)return;if(!last)last=ms;const delta=Math.min(ms-last,50);last=ms;
    if(game.state!=='paused')game.feel.frame(delta,dt=>{for(const code of buffered)command(code);buffered.clear();stepWithSound(dt);});renderer.draw();sync();if(game.state==='lost'){defeatedAt??=ms;if(ms-defeatedAt>=250)emit('defeat');}else if(game.state==='won'&&game.ending>=2)emit('victory');if(!disposed&&!emitted)raf=requestAnimationFrame(frame);};
  game.start();audio.play('M06',scene);audio.play('X01',intro);sync();canvas.focus();raf=requestAnimationFrame(frame);
  return {inspect,pause,resume,destroy(){if(disposed)return;disposed=true;if(game.state==='paused')audio.resumeGame();stopWarning();audio.stop(intro);audio.stop(scene,{fadeMusic:true});clearTimeout(reasonTimer);game.keys.clear();if(raf!==null)cancelAnimationFrame(raf);abort.abort();game.hazards=[];game.shots=[];root.remove();}};
}

