import {HINT_AFTER, type HeartWorld} from './hearts.ts';
type MovingHazard={id:string;x:number;y:number;w:number;h:number;hp?:number};
type WarningMap=HeartWorld & {stageId:string; enemies:MovingHazard[]; spikes?:MovingHazard[]; icicles?:MovingHazard[]; pendulums?:MovingHazard[]};

export class HazardWarning {
 private element:HTMLElement;
 private nearby=new Set<string>();
 private until=0;
 private stage='';
 private onWarning?:()=>void;
 constructor(element:HTMLElement,onWarning?:()=>void){this.element=element;this.onWarning=onWarning;}
 update(map:WarningMap,hidden:boolean){
   if(this.stage!==map.stageId){this.stage=map.stageId;this.nearby.clear();this.until=0;}
   const now=performance.now();
   this.element.hidden=hidden||now>=this.until;
   if(hidden)return;
   const sites=Object.values(map.hearts.failures);
   for(const site of sites){
     if(site.cause==='quiz'||site.cause==='guide')continue;
     const group=site.cause==='spike'?map.spikes:site.cause==='icicle'?map.icicles:
       site.cause==='pendulum'?map.pendulums:map.enemies;
     const live=group?.find(h=>h.id===site.id);
     const x=live?live.x+live.w/2:site.x,y=live?live.y+live.h/2:site.y;
     const distance=Math.hypot(map.player.x+map.player.w/2-x,map.player.y+map.player.h/2-y);
     if(distance>120||live?.hp===0){this.nearby.delete(site.id);continue;}
     if(!this.nearby.has(site.id)&&site.count>=HINT_AFTER){
       this.onWarning?.();this.until=now+600;this.element.hidden=false;this.element.dataset.site=site.id;
     }
     this.nearby.add(site.id);
     if(!this.element.hidden&&this.element.dataset.site===site.id){
       this.element.style.left=x/9.6+'%';this.element.style.top=Math.min(y/6,97)+'%';
     }
   }
 }
}

export type GuideTarget={x:number;y:number;label:string;kind?:string};
const at=(x:number,y:number,label:string,kind='move'):GuideTarget=>({x,y,label,kind});
/** Current actionable target, never puzzle solutions. All positions use the live physics state. */
export function guideTarget(w:any):GuideTarget{
 const p=w.player,x=p.x+14,foot=p.y+40;
 if(w.stageId==='gyaru'){
  if(!w.keys.key1)return x<640?at(600,548,x<540?'D / → · 용암 앞까지':'Space · 용암을 뛰어넘어','danger'):at(862,535,'열쇠를 향해 이동');
  if(!w.lift.activated){if(x>720&&foot>500)return at(724,548,'← + Space · 용암을 다시 넘어','danger');if(foot>530)return at(505,518,'Space · 발판 위로');if(foot>490)return at(410,478,'← + Space · 왼쪽으로');return at(300,472,'하트 버튼을 밟아봐','device');}
  if(!w.quiz.riddle){if(foot>420)return at(125,w.lift.y,'발판에 올라타','device');return at(400,382,'E · 첫 상자','device');}
  if(!w.allEnemiesDefeated){if(foot>310)return at(860,352,'W / ↑ · 사다리 오르기');const e=w.enemies.filter((e:any)=>e.hp>0).sort((a:any,b:any)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];return at(e.x+15,e.y,'가까이서 F · 두 번','danger');}
  if(!w.keys.key2)return at(115,277,'두 번째 열쇠를 챙겨');
  if(foot>265)return at(80,258,'Space · 왼쪽 윗길');if(foot>225)return at(105,216,'Space · 한 칸 더');if(foot>200)return at(170,192,'→ + Space · 윗길로');
  if(!w.stone.used){if(!w.stone.moved)return at(w.stone.x+21,w.stone.y,'→ 돌을 빛나는 홈까지 밀어','device');if(w.support!=='stone')return at(w.stone.x+21,w.stone.y,'→ + Space · 돌 위로');return at(750,104,'→ + Space · 턱 넘기');}
  if(foot>115)return at(750,104,'→ + Space · 마지막 턱 넘기');
  return w.quiz.math?at(916,82,'E · 무인도로','exit'):at(816,80,'E · 빛의 상자','device');
 }
 if(w.stageId==='island'||w.stageId==='ice'){
  if(!w.keys.key1){if(w.stageId==='island'&&x<590)return at(w.log.x+50,w.log.y,w.support==='log'?'발판이 오른쪽에 닿으면 이동':'움직이는 통나무에 올라타','device');return at(725,525,w.stageId==='ice'&&x<590?'반대 방향키로 빙판 제동':'첫 열쇠를 챙겨');}
  if(!w.quiz.first){if(foot>512)return at(900,506,'Space · 오른쪽 계단');if(foot>470)return at(870,464,'Space · 한 칸 더');if(foot>428)return at(840,422,'Space · 한 칸 더');if(foot>390)return at(818,380,'← + Space · 상자 층으로');return at(350,353,'E · 첫 상자','device');}
  if(!w.keys.key2)return at(190,354,'왼쪽의 두 번째 열쇠');
  if(!w.quiz.second){if(foot>344)return at(65,338,'Space · 왼쪽 계단');if(foot>302)return at(92,296,'Space · 한 칸 더');if(foot>260)return at(122,254,'Space · 한 칸 더');if(foot>222)return at(165,212,'→ + Space · 윗길로');return at(365,185,w.stageId==='island'?'E · 전력망을 연결해':'E · 동굴을 밝혀','device');}
  return at(892,184,w.bridgeReady?'E · 다음 세계로':'빛이 길을 여는 중','exit');
 }
 if(!w.keys.key1){if(w.support==='raft')return at(445,w.lift.y,'→ + Space · 다음 발판');if(w.support==='lift')return at(w.raft2.x+52,w.raft2.y,'→ + Space · 세 번째 발판');if(w.support==='raft2')return at(732,540,'오른쪽 땅에 닿으면 이동');if(x<680)return at(w.raft.x+52,w.raft.y,'움직이는 발판에 올라타','device');return at(752,532,'첫 열쇠를 챙겨');}
 if(!w.quiz.first){if(foot>530)return at(901,522,'Space · 오른쪽 계단');if(foot>493)return at(867,485,'Space · 한 칸 더');if(foot>458)return at(850,448,'Space · 상자 층으로');return at(868,421,'E · 시계 상자','device');}
 if(!w.bridge)return at(650,414,w.support==='button'?(w.buttonMs/1000).toFixed(1)+' / 3초 · 그대로 서 있어':'Space · 버튼 위에서 3초','device');
 if(w.floor<=2)return at(185,393,'왼쪽 바람 속으로','wind');
 if(!w.keys.key2)return at(252,311,'두 번째 열쇠를 챙겨');
 if(w.floor===3)return at(880,285,'W / ↑ · 사다리로 4층');
 if(!w.quiz.second){const next=w.spikes.filter((s:any)=>s.x<x&&s.x>x-140).sort((a:any,b:any)=>b.x-a.x)[0];return next?at(next.x+13,next.y+48,'가시가 올라가면 지나가','danger'):at(328,201,'E · 구슬 상자','device');}
 if(w.floor===4)return at(185,178,'바람을 타고 꼭대기로','wind');
 return at(900,89,'E · 빛의 파수꾼에게','exit');
}
export const STORY:Record<string,{name:string;line:string}>={
 gyaru:{name:'X · 아직 비어 있는 이름',line:'파수꾼이 빛을 혼자 가둔 뒤 길이 끊겼어. 작은 빛부터 찾아 나누자.'},
 island:{name:'첫 번째 빛 · 함께 잇기',line:'혼자서는 어두운 유적도, 길을 함께 쓰면 모두 밝힐 수 있어.'},
 ice:{name:'두 번째 빛 · 서로 비추기',line:'빛은 벽에서 멈추지만 빈칸으로 퍼져. 부딪히지 않게 나눠 보자.'},
 horror:{name:'마지막 길 · 파수꾼의 성당',line:'빛을 잃을까 두려워 모두 가둔 파수꾼. 되찾은 작은 빛들을 함께 모아 만나자.'}
};
export class WorldGuide{
 private root:HTMLElement;private beacon:HTMLElement;private story:HTMLElement;private toast:HTMLElement;private button:HTMLButtonElement;
 private abort=new AbortController();private stage='';private label='';private enabled=true;private previous:any=null;private noticeUntil=0;
 constructor(host:HTMLElement){
 this.root=document.createElement('div');this.root.className='world-guidance';this.root.innerHTML='<div class="world-beacon" aria-hidden="true"><i></i><span></span></div><p class="story-beat" role="status"></p><p class="world-reward" role="status"></p><button type="button" class="guide-toggle" aria-pressed="true">길 안내 켜짐</button>';host.append(this.root);
 this.beacon=this.root.querySelector('.world-beacon')!;this.story=this.root.querySelector('.story-beat')!;this.toast=this.root.querySelector('.world-reward')!;this.button=this.root.querySelector('button')!;
 this.button.addEventListener('click',()=>{this.enabled=!this.enabled;this.button.textContent=this.enabled?'길 안내 켜짐':'길 안내 꺼짐';this.button.setAttribute('aria-pressed',String(this.enabled));host.querySelector<HTMLCanvasElement>('canvas')?.focus();},{signal:this.abort.signal});
 }
 update(w:any,boss:boolean){
 const active=w.mode==='world'&&!boss;this.root.hidden=boss||w.mode==='finished';this.button.hidden=!active;
 if(this.stage!==w.stageId){this.stage=w.stageId;this.previous=null;const s=STORY[this.stage];this.story.innerHTML='<b>'+s.name+'</b><span>'+s.line+'</span>';this.noticeUntil=0;}
 this.story.hidden=!active||w.elapsedMs>6500;
 const now={key1:w.keys.key1,key2:w.keys.key2,solved:w.solvedCount,hp:w.player.hp,enemies:w.enemies.filter((e:any)=>e.hp>0).length};
 if(this.previous&&active){let message='';if(now.key1&&!this.previous.key1)message='열쇠Ⅰ 획득 · 첫 상자가 반짝여!';
 else if(now.key2&&!this.previous.key2)message='열쇠Ⅱ 획득 · 다음 상자로!';
 else if(now.solved>this.previous.solved)message=now.solved===2?'두 빛이 모였어 · 출구가 열려!':'첫 번째 장치가 깨어났어!';
 else if(now.enemies<this.previous.enemies)message='좋아! '+(now.enemies?'남은 적 '+now.enemies+'마리':'길이 안전해졌어');
 else if(now.hp<this.previous.hp)message='잠깐 무적 · 빛나는 동안 안전한 곳으로';
 if(message){this.toast.textContent=message;this.noticeUntil=w.elapsedMs+1600;this.toast.classList.remove('pop');void this.toast.offsetWidth;this.toast.classList.add('pop');}}
 this.previous=now;this.toast.hidden=!active||w.elapsedMs>=this.noticeUntil;
 const target=guideTarget(w);this.beacon.hidden=!active||!this.enabled;
 this.beacon.style.left=target.x/9.6+'%';this.beacon.style.top=Math.max(100,target.y)/6+'%';this.beacon.style.setProperty('--label-offset',(Math.max(105,Math.min(845,target.x))-target.x)+'px');this.beacon.dataset.kind=target.kind??'move';
 if(this.label!==target.label){this.label=target.label;this.beacon.querySelector('span')!.textContent=target.label;}
 }
 destroy(){this.abort.abort();this.root.remove();}
}
