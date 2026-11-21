import { HeartWorld, MAX_HEARTS, type Cause } from './hearts.ts';
import {FEEL} from './feel.ts';
import {pointedOverlap} from './terrace-model.ts';
import {MOTION,overlaps,type Mode,type Rect} from './model.ts';import type {StoryInput} from './gyaru-model.ts';
export type HorrorQuiz='first'|'second';
export class HorrorModel extends HeartWorld{
  stageId='horror';mode:Mode='world';player={x:56,y:518,w:28,h:40,vy:0,grounded:true,facing:1,hp:MAX_HEARTS};floor:1|2|3|4|5=1;safe={x:56,y:518,floor:1 as 1|2|3|4|5};
  keys={key1:false,key2:false};quiz={first:false,second:false};completed=false;curseLifted=false;elapsedMs=0;steps=0;solvedCount=0;invincibleMs=0;
  bridge=false;buttonMs=0;support:string|null='ground-start';climbing=false;wind:2|4|null=null;
  bellPhase:'idle'|'count'|'result'|'demo'|'open'='idle';
  bellMisses=0;bellResultMs=0;bellStoppedAt=0;bellDemoMs=0;
  get onBell(){return this.floor===2&&this.player.grounded&&this.support==='button'&&Math.abs(this.player.x+14-650)<23;}
  get bellLine(){
    if(this.bellPhase==='demo')return '이 리듬으로 여섯 번째에 E!';
    if(this.bellPhase==='result')return (this.bellStoppedAt/1000).toFixed(1)+'초 — '+(this.bridge?'딱 맞았어!':this.bellStoppedAt<FEEL.targetMs?'조금 일찍!':'조금 늦게!');
    if(this.bellPhase==='count')return this.buttonMs<=FEEL.visibleMs?'종 박자를 기억해 · 3초에 E':'속으로 세고 3초에 E';
    return '';
  }
  private startBell(){
    this.bellPhase='count';this.buttonMs=0;this.bellDemoMs=0;
    this.feel.cue('tick',650,393);
  }
  private leaveBell(){
    this.bellPhase=this.bridge?'open':'idle';this.buttonMs=this.bridge?FEEL.targetMs:0;
    this.bellDemoMs=0;this.bellResultMs=0;
  }
  stopBell(){
    if(!this.onBell||this.bellPhase!=='count'||this.mode!=='world'||this.player.hp<=0)return false;
    this.bellStoppedAt=Math.round(this.buttonMs*1e6)/1e6;
    this.bridge=Math.abs(this.bellStoppedAt-FEEL.targetMs)<=FEEL.marginMs;
    this.feel.cue('stop',650,393);
    this.feel.cue(this.bridge?'success':'miss',650,393);
    if(this.bridge)this.buttonMs=FEEL.targetMs;else this.bellMisses++;
    this.bellPhase='result';this.bellResultMs=0;
    return true;
  }
  private advanceBell(ms:number){
    if(!this.onBell){this.leaveBell();return;}
    if(this.bellPhase==='result'){
      this.bellResultMs+=ms;
      if(this.bellResultMs+1e-6>=FEEL.resultMs){
        if(this.bridge)this.bellPhase='open';
        else if(this.bellMisses===3||this.bellMisses===6){this.bellPhase='demo';this.bellDemoMs=0;this.buttonMs=0;this.sound('P02');this.sound('bell:tick');}
        else this.startBell();
      }
      return;
    }
    if(this.bridge)return;
    if(this.bellPhase==='demo'){
      const before=this.bellDemoMs;
      this.bellDemoMs+=ms;
      for(const beat of [FEEL.beatMs,FEEL.visibleMs])
        if(before+1e-6<beat&&this.bellDemoMs+1e-6>=beat)this.sound('P01');
      if(this.bellDemoMs+1e-6>=FEEL.targetMs)this.startBell();
      return;
    }
    if(this.bellPhase==='idle')this.startBell();
    const previous=this.buttonMs;this.buttonMs+=ms;
    for(const beat of [FEEL.beatMs,FEEL.visibleMs]){
      if(previous+1e-6<beat&&this.buttonMs+1e-6>=beat)this.feel.cue('tick',650,393);
    }
  }
  raft={x:160,y:558,w:105,h:16,dir:1,wait:.4};raft2={x:520,y:558,w:105,h:16,dir:1,wait:.4};lift={x:395,y:558,w:100,h:14,dir:-1,wait:.4};
  enemies=[{id:'bat',x:438,y:310,w:28,h:28,hp:3,home:438,dir:1,flash:0},{id:'ghost',x:654,y:308,w:28,h:30,hp:3,home:654,dir:-1,flash:0}];
  attackMs=0;cooldownMs=0;attackSerial=0;private struck=new Set<string>();private activeQuiz:HorrorQuiz|null=null;
  get platforms():(Rect&{id:string;floor?:number})[]{return [{id:'ground-start',x:20,y:558,w:160,h:42,floor:1},{id:'ground-right',x:680,y:558,w:260,h:42,floor:1},{id:'floor2',x:540,y:448,w:396,h:15,floor:2},...(this.bridge?[{id:'bridge',x:140,y:448,w:400,h:15,floor:2}]:[]),{id:'stair1',x:866,y:522,w:70,h:18},{id:'stair2',x:832,y:485,w:70,h:18},{id:'button',x:628,y:414,w:44,h:34,floor:2},{id:'floor3',x:140,y:338,w:796,h:14,floor:3},{id:'floor4',x:140,y:228,w:796,h:14,floor:4},{id:'top',x:140,y:118,w:796,h:14,floor:5},{id:'raft',...this.raft,floor:1},{id:'raft2',...this.raft2,floor:1},{id:'lift',...this.lift,floor:1}];}
  get pendulums(){return [430,585].map((anchorX,i)=>{const angle=Math.sin(this.elapsedMs/800+i*1.3)*.7;return {id:'pendulum-'+i,anchorX,anchorY:18,x:anchorX+Math.sin(angle)*82-17,y:18+Math.cos(angle)*82-17,w:34,h:34};});}
  get pendulum(){return this.pendulums[0];}
  get spikes(){return [600,672,744].map((x,i)=>({id:'spike-'+i,x,y:136+(1+Math.sin(this.elapsedMs/700-i*1.6))*19,w:26,h:48}));}
  get objective(){if(!this.keys.key1)return '이동 발판으로 초록 용암을 건너 첫 열쇠를 찾아봐.';if(!this.quiz.first)return '오른쪽 계단을 올라 2층의 첫 상자를 열어봐.';if(!this.bridge)return '2층 종의 박자를 보고 3초에 E를 눌러봐.';if(this.floor<=2)return '왼쪽 바람을 타면 3층에 닿을 거야.';if(!this.keys.key2)return '3층 왼쪽의 두 번째 열쇠를 챙겨봐.';if(this.floor===3)return '오른쪽 사다리로 4층에 올라가 봐. 적은 피하거나 F로 공격해.';if(!this.quiz.second)return '천장 가시가 올라가면 지나가서 왼쪽 상자를 열어봐.';if(this.floor===4)return '왼쪽 바람을 타고 꼭대기로 올라가 봐.';return '진자를 피해 성당의 마지막 문에서 E를 눌러봐.';}
  nearby():HorrorQuiz|'exit'|null{const x=this.player.x+14,foot=this.player.y+40;if(this.floor===2&&Math.abs(foot-448)<17&&Math.abs(x-868)<44)return 'first';if(this.floor===4&&Math.abs(foot-228)<17&&Math.abs(x-328)<44)return 'second';if(this.floor===5&&Math.abs(foot-118)<17&&Math.abs(x-900)<38)return 'exit';return null;}
  step(dt:number,input:StoryInput){if(this.mode!=='world'||this.player.hp===0||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.05);this.elapsedMs+=dt*1000;this.steps++;
    this.invincibleMs=Math.max(0,this.invincibleMs-dt*1000);this.attackMs=Math.max(0,this.attackMs-dt*1000);this.cooldownMs=Math.max(0,this.cooldownMs-dt*1000);
    const p=this.player;
    for(const[id,platform,axis,lo,hi,speed]of [['raft',this.raft,'x',160,280,60],['lift',this.lift,'y',514,558,44],['raft2',this.raft2,'x',520,595,50]]as const){
      const before=platform[axis];if(platform.wait>0)platform.wait=Math.max(0,platform.wait-dt);else{platform[axis]+=platform.dir*speed*dt;if(platform[axis]>=hi){platform[axis]=hi;platform.dir=-1;platform.wait=.4;}else if(platform[axis]<=lo){platform[axis]=lo;platform.dir=1;platform.wait=.4;}}
      if(this.support===id&&p.grounded)p[axis]+=platform[axis]-before;
    }
    if(this.wind!==null){const top=this.wind===2?338:118;p.x=176;p.y=Math.max(top-40,p.y-170*dt);p.vy=0;p.grounded=false;this.support=null;if(p.y===top-40){this.floor=this.wind===2?3:5;this.wind=null;p.grounded=true;this.safe={x:230,y:p.y,floor:this.floor};}return;}
    const dir=Number(input.right)-Number(input.left);if(dir)p.facing=dir;
    const inLadder=(this.floor===3||this.floor===4)&&Math.abs(p.x+14-880)<25&&p.y+40>=228&&p.y+40<=339;
    if(inLadder&&(input.up||input.down)&&!dir&&!input.jump){this.climbing=true;p.x=866;p.vy=0;p.y=Math.max(188,Math.min(298,p.y+(Number(input.down)-Number(input.up))*100*dt));p.grounded=p.y===188||p.y===298;this.support=null;if(p.y===188){this.floor=4;this.safe={x:862,y:188,floor:4};}if(p.y===298){this.floor=3;this.safe={x:826,y:298,floor:3};}}
    else{this.climbing=false;const min=this.floor>=3?140:this.floor===2?this.bridge?140:540:0;p.x=Math.max(min,Math.min(936-p.w,p.x+dir*MOTION.speed*dt));
      if(input.jump&&p.grounded){p.vy=-MOTION.jump;this.sound('W01');p.grounded=false;this.support=null;}const airborne=!p.grounded;const bottom=p.y+40;p.vy+=MOTION.gravity*dt;p.y+=p.vy*dt;p.grounded=false;this.support=null;
      for(const platform of this.platforms){if(this.floor===4&&platform.floor!==4||this.floor===5&&platform.floor!==5)continue;
        if(p.vy>=0&&bottom<=platform.y+.2&&p.y+40>=platform.y&&p.x+28>platform.x&&p.x<platform.x+platform.w){p.y=platform.y-40;p.vy=0;p.grounded=true;this.support=platform.id;if(platform.floor)this.floor=platform.floor as typeof this.floor;}}
      if(airborne&&p.grounded)this.sound('W02');
    }
    const hadKey1=this.keys.key1,hadKey2=this.keys.key2;
    if(this.floor===1&&Math.abs(p.x+14-752)<24&&p.y+40>530){this.keys.key1=true;this.safe={x:700,y:518,floor:1};}
    if(this.floor===3&&Math.abs(p.x+14-252)<25){this.keys.key2=true;this.safe={x:254,y:298,floor:3};}
    this.advanceBell(dt*1000);
    // Ordered wind entrances keep an unanswered chest reachable; no extra quiz is introduced.
    if(p.grounded&&p.x+14<218&&p.x+14>150){if(this.floor===2&&this.bridge&&this.quiz.first)this.wind=2;if(this.floor===4&&this.quiz.second)this.wind=4;}
    if((!hadKey1&&this.keys.key1)||(!hadKey2&&this.keys.key2))this.sound('W08');
    if(input.attack&&this.cooldownMs===0){this.attackMs=240;this.cooldownMs=320;this.attackSerial++;this.sound('W03');this.struck.clear();}const reach={x:p.facing>0?p.x+28:p.x-74,y:p.y-7,w:74,h:54};
    for(const e of this.enemies){e.flash=Math.max(0,e.flash-dt*1000);if(!e.hp)continue;e.x+=e.dir*23*dt;if(e.x>e.home+20){e.x=e.home+20;e.dir=-1;}if(e.x<e.home-20){e.x=e.home-20;e.dir=1;}if(this.attackMs>0&&!this.struck.has(e.id)&&overlaps(reach,e)){this.struck.add(e.id);this.feel.strike(e,p.facing,20,this.platforms);}if(e.hp&&overlaps(p,e))this.damage(1,false,e.id==='bat'?'bat':'ghost',e.id,e);}
    if(this.floor===1&&p.x+28>180&&p.x<680&&p.y+40>561)this.damage(1,true,'lava');else if(p.y>620)this.damage(1,true,'fall');
    if(this.floor===4)for(const h of this.spikes)if(pointedOverlap(p,h))this.damage(1,false,'spike',h.id,h);
    if(this.floor===5)for(const h of this.pendulums)if(circleHitsRect(p,h))this.damage(1,false,'pendulum',h.id,h);
  }
  beginQuiz(kind:HorrorQuiz){if(this.mode!=='world'||this.nearby()!==kind||this.quiz[kind]||!(kind==='first'?this.keys.key1:this.keys.key2))return false;this.activeQuiz=kind;this.mode='puzzle';this.player.vy=0;this.safe=kind==='first'?{x:826,y:408,floor:2}:{x:345,y:188,floor:4};return true;}
  finishQuiz(kind:HorrorQuiz,solved:boolean){if(this.mode!=='puzzle'||this.activeQuiz!==kind)return false;if(solved&&!this.quiz[kind]){this.quiz[kind]=true;this.solvedCount++;this.hearts.reward(this.player);this.feel.cue('chest',kind==='first'?868:328,kind==='first'?411:191);}this.activeQuiz=null;this.mode='world';this.recover();return true;}
  useExit(){if(this.mode!=='world'||this.nearby()!=='exit'||!this.quiz.first||!this.quiz.second||!this.keys.key1||!this.keys.key2)return false;this.completed=true;this.mode='finished';return true;}
  recover(){this.player={...this.player,x:this.safe.x,y:this.safe.y,vy:0,grounded:true};this.floor=this.safe.floor;this.wind=null;this.climbing=false;this.support=null;this.invincibleMs=1000;}
  damage(_amount:number,recover:boolean,cause:Cause='enemy',id:string=cause,position:Rect=this.player){if(this.invincibleMs>0||this.mode!=='world'||this.player.hp===0)return;this.invincibleMs=1000;this.feel.playerHit(this.player,position,this.player.facing);this.loseHeart(cause,id,position);if(recover&&this.player.hp>0)this.recover();}
  pause(){if(this.mode==='world')this.mode='paused';}resume(){if(this.mode==='paused')this.mode='world';}
  respawn(){this.recover();this.leaveBell();this.attackMs=0;this.mode='world';}
  returnFromBoss(){this.safe={x:850,y:78,floor:5};this.recover();this.player.hp=MAX_HEARTS;this.mode='world';}
  restartMap(){
    this.feel.reset();const start=new HorrorModel();
    this.player=start.player;this.safe=start.safe;this.keys=start.keys;this.enemies=start.enemies;
    this.floor=1;this.raft=start.raft;this.raft2=start.raft2;this.lift=start.lift;this.support=start.support;
    this.leaveBell();this.wind=null;this.climbing=false;this.activeQuiz=null;
    this.attackMs=0;this.cooldownMs=0;this.struck.clear();this.invincibleMs=1000;
    this.mode='world';this.hearts.restarted();
  }
  snapshot(){return structuredClone({stageId:this.stageId,mode:this.mode,player:this.player,safe:this.safe,floor:this.floor,keys:this.keys,quiz:this.quiz,completed:this.completed,curseLifted:this.curseLifted,elapsedMs:this.elapsedMs,steps:this.steps,solvedCount:this.solvedCount,bridge:this.bridge,buttonMs:this.buttonMs,bell:{phase:this.bellPhase,misses:this.bellMisses,resultMs:this.bellResultMs,stoppedAt:this.bellStoppedAt,demoMs:this.bellDemoMs,line:this.bellLine,onButton:this.onBell},support:this.support,climbing:this.climbing,wind:this.wind,raft:this.raft,raft2:this.raft2,lift:this.lift,platforms:this.platforms,spikes:this.spikes,pendulums:this.pendulums,enemies:this.enemies,pendulum:this.pendulum,attackMs:this.attackMs,attackSerial:this.attackSerial,objective:this.objective,nearby:this.nearby()});}
}
export function circleHitsRect(p:Rect,h:Rect){const cx=h.x+h.w/2,cy=h.y+h.h/2,x=Math.max(p.x,Math.min(cx,p.x+p.w)),y=Math.max(p.y,Math.min(cy,p.y+p.h));return (x-cx)**2+(y-cy)**2<(h.w/2)**2;}
