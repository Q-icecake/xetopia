import { HeartWorld, MAX_HEARTS, type Cause } from './hearts.ts';
import {FEEL} from './feel.ts';
import { MOTION, overlaps, type Mode, type Rect } from './model.ts';
import type { StoryInput } from './gyaru-model.ts';
export type TerraceQuiz='first'|'second';
export type Surface=Rect&{id:string;floor?:number};
const approach=(v:number,t:number,d:number)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
/** Three-storey simulation in fixed logical coordinates, independent of raster resolution. */
export class TerraceModel extends HeartWorld{
  readonly stageId:'island'|'ice';mode:Mode='world';
  player={x:70,y:508,w:28,h:40,vx:0,vy:0,grounded:true,facing:1,hp:MAX_HEARTS};
  floor=1;safe={x:70,y:508,floor:1};keys={key1:false,key2:false};quiz={first:false,second:false};opened={first:false,second:false};
  elapsedMs=0;steps=0;completed=false;invincibleMs=0;bridgeMs=0;visitedConsole=false;
  support:string|null='start';log={x:330,y:548,w:100,h:22,dir:1,wait:.5};
  attackMs=0;cooldownMs=0;attackSerial=0;private struck=new Set<string>();private activeQuiz:TerraceQuiz|null=null;
  enemies:{id:string;x:number;y:number;w:number;h:number;hp:number;home:number;dir:number;flash:number}[];
  constructor(theme:'island'|'ice'){
    super();this.stageId=theme;
    this.enemies=[theme==='island'?520:555,theme==='island'?710:665].map((x,i)=>({id:theme+'-enemy-'+i,x,y:theme==='island'?344:176,w:40,h:36,hp:2,home:x,dir:i?-1:1,flash:0}));
  }
  get solvedCount(){return Number(this.quiz.first)+Number(this.quiz.second);}
  get powerRestored(){return this.quiz.first&&this.quiz.second;}
  get pathLit(){return this.powerRestored;}
  get bridgeReady(){return this.powerRestored&&this.bridgeMs>=600;}
  get gateOpen(){return this.bridgeReady;}
  get lights(){return [this.pathLit,this.pathLit,this.pathLit];}
  private iceJump=false;
  private iceLast=false;
  private iceMoving=false;
  private trailMs=0;
  get slippery(){const p=this.player;return this.stageId==='ice'&&this.floor===1&&p.grounded&&p.x+14>=350&&p.x+14<=590;}
  get platforms():Surface[]{return [
    {id:'start',x:20,y:548,w:this.stageId==='island'?330:920,h:48,floor:1},
    ...(this.stageId==='island'?[{id:'right',x:590,y:548,w:350,h:48,floor:1},{id:'log',...this.log,floor:1}]:[]),
    {id:'floor2',x:20,y:380,w:820,h:24,floor:2},
    {id:'right-step1',x:864,y:506,w:76,h:22},{id:'right-step2',x:832,y:464,w:76,h:22},{id:'right-step3',x:800,y:422,w:76,h:22},
    {id:'left-step1',x:28,y:338,w:76,h:22},{id:'left-step2',x:60,y:296,w:76,h:22},{id:'left-step3',x:92,y:254,w:76,h:22},
    {id:'floor3',x:124,y:212,w:526,h:24,floor:3},
    {id:'exit',x:770,y:212,w:170,h:24,floor:3},
    ...(this.stageId==='ice'||this.bridgeReady?[{id:'bridge',x:650,y:212,w:120,h:24,floor:3}]:[])
  ];}
  get icicles(){return [500,600,700].map((x,i)=>({id:'icicle-'+i,x,y:242+(1+Math.sin(this.elapsedMs/650-i*1.8))*32,w:26,h:70}));}
  get objective(){
    if(!this.keys.key1)return this.stageId==='island'?'통나무를 타고 오른쪽 열쇠를 찾아봐.':'빙판을 지나 오른쪽 열쇠를 찾아봐.';
    if(!this.quiz.first)return '오른쪽 계단을 올라 첫 상자의 문제를 풀어봐.';
    if(!this.keys.key2)return '같은 층 왼쪽에서 두 번째 열쇠를 챙겨봐.';
    if(!this.quiz.second)return '왼쪽 계단 위의 두 번째 상자를 열어봐.';
    return this.bridgeReady?'두 장치가 깨어났어. 오른쪽 출구로 가자.':'두 장치가 출구의 길을 깨우고 있어!';
  }
  nearby():'first'|'grid'|'akari'|'exit'|null{
    const x=this.player.x+14,foot=this.player.y+40;
    if(Math.abs(foot-380)<18&&Math.abs(x-350)<48)return 'first';
    if(Math.abs(foot-212)<18&&Math.abs(x-365)<48)return this.stageId==='island'?'grid':'akari';
    if(Math.abs(foot-212)<18&&Math.abs(x-892)<40)return 'exit';return null;
  }
  step(dt:number,input:StoryInput){
    if(this.mode!=='world'||this.player.hp===0||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.05);this.elapsedMs+=dt*1000;this.steps++;
    for(const k of ['invincibleMs','attackMs','cooldownMs']as const)this[k]=Math.max(0,this[k]-dt*1000);
    if(this.powerRestored)this.bridgeMs=Math.min(600,this.bridgeMs+dt*1000);
    const p=this.player,old=this.log.x;
    if(this.stageId==='island'){
      if(this.log.wait>0)this.log.wait=Math.max(0,this.log.wait-dt);
      else{this.log.x+=this.log.dir*60*dt;if(this.log.x>=510){this.log.x=510;this.log.dir=-1;this.log.wait=.5;}else if(this.log.x<=330){this.log.x=330;this.log.dir=1;this.log.wait=.5;}}
      if(this.support==='log'&&p.grounded)p.x+=this.log.x-old;
    }
    const dir=Number(input.right)-Number(input.left);if(dir)p.facing=dir;
    if(p.grounded)this.iceJump=false;
    const ice=this.slippery;
    if(ice){
      p.vx=Math.max(-FEEL.iceSpeed,Math.min(FEEL.iceSpeed,p.vx));
      const rate=dir===0?FEEL.iceDrag:p.vx*dir<0?FEEL.iceBrake:FEEL.iceAccel;
      p.vx=approach(p.vx,dir*FEEL.iceSpeed,rate*dt);
      if(input.jump)this.iceJump=true;
    }else if(!this.iceJump)p.vx=dir*MOTION.speed;
    if(ice&&!this.iceLast){this.feel.cue('iceEnter',p.x+14,p.y+40,p.facing);this.trailMs=0;}
    if(ice&&Math.abs(p.vx)>1){
      this.trailMs+=dt*1000;
      if(this.trailMs>=FEEL.trailMs){this.trailMs-=FEEL.trailMs;this.feel.cue('iceSlide',p.x+14,p.y+40,p.facing);}
    }else if(ice&&this.iceMoving)this.feel.cue('iceMark',p.x+14,p.y+40,p.facing);
    this.iceLast=ice;this.iceMoving=ice&&Math.abs(p.vx)>1;
    p.x=Math.max(20,Math.min(940-p.w,p.x+p.vx*dt));
    const barrierX=this.stageId==='island'?648:782;
    if(!this.bridgeReady&&overlaps(p,{x:barrierX,y:90,w:12,h:122})){p.x=barrierX-p.w;p.vx=0;}
    if(input.jump&&p.grounded){p.vy=-MOTION.jump;this.sound('W01');p.grounded=false;this.support=null;}
    const airborne=!p.grounded;
    const bottom=p.y+40;p.vy+=MOTION.gravity*dt;p.y+=p.vy*dt;p.grounded=false;this.support=null;
    for(const s of this.platforms){if(p.vy>=0&&bottom<=s.y+.2&&p.y+40>=s.y&&p.x+28>s.x&&p.x<s.x+s.w){p.y=s.y-40;p.vy=0;p.grounded=true;this.support=s.id;if(s.floor)this.floor=s.floor;}}
    if(airborne&&p.grounded)this.sound('W02');
    if(p.grounded&&this.support==='floor2'&&this.safe.floor<2)this.safe={x:770,y:340,floor:2};
    if(p.grounded&&this.support==='floor3'&&this.safe.floor<3)this.safe={x:190,y:172,floor:3};
    const hadKey1=this.keys.key1,hadKey2=this.keys.key2;
    if(Math.abs(p.x+14-725)<25&&Math.abs(p.y+40-548)<25){this.keys.key1=true;if(this.safe.floor===1)this.safe={x:695,y:508,floor:1};}
    if(Math.abs(p.x+14-190)<25&&Math.abs(p.y+40-380)<25)this.keys.key2=true;
    if((!hadKey1&&this.keys.key1)||(!hadKey2&&this.keys.key2))this.sound('W08');
    if(input.attack&&this.cooldownMs===0){this.attackMs=240;this.cooldownMs=320;this.attackSerial++;this.sound('W03');this.struck.clear();}
    const reach={x:p.facing>0?p.x+28:p.x-74,y:p.y-7,w:74,h:54};
    for(const e of this.enemies){if(!e.hp)continue;e.flash=Math.max(0,e.flash-dt*1000);e.x+=e.dir*23*dt;if(e.x>=e.home+22){e.x=e.home+22;e.dir=-1;}if(e.x<=e.home-22){e.x=e.home-22;e.dir=1;}
      if(this.attackMs>0&&!this.struck.has(e.id)&&overlaps(reach,e)){this.struck.add(e.id);this.feel.strike(e,p.facing,22,this.platforms);}
      if(e.hp&&overlaps(p,e))this.damage(1,false,'enemy',e.id,e);
    }
    if(this.stageId==='ice')for(const h of this.icicles)if(pointedOverlap(p,h))this.damage(1,false,'icicle',h.id,h);
    if(this.stageId==='island'&&p.x+28>350&&p.x<590&&p.y+40>564)this.damage(1,true,'water');else if(p.y>610)this.damage(1,true,'fall');
  }
  beginQuiz(kind:TerraceQuiz){const near=this.nearby();if(this.mode!=='world'||this.quiz[kind]||!(kind==='first'?this.keys.key1:this.keys.key2)||near!==(kind==='first'?'first':this.stageId==='island'?'grid':'akari'))return false;
    this.activeQuiz=kind;this.opened[kind]=true;this.visitedConsole=true;this.mode='puzzle';this.player.vx=0;this.player.vy=0;
    this.safe=kind==='first'?{x:300,y:340,floor:2}:{x:305,y:172,floor:3};return true;
  }
  finishQuiz(kind:TerraceQuiz,solved:boolean){if(this.mode!=='puzzle'||this.activeQuiz!==kind)return false;if(solved&&!this.quiz[kind]){this.quiz[kind]=true;this.hearts.reward(this.player);this.feel.cue(kind==='first'?'chest':'device',kind==='first'?350:365,kind==='first'?345:175);}this.activeQuiz=null;this.mode='world';this.recover();return true;}
  beginPuzzle(){return this.beginQuiz('second');}finishPuzzle(solved:boolean){return this.finishQuiz('second',solved);}
  useExit(){if(this.mode!=='world'||this.nearby()!=='exit'||!this.bridgeReady||!this.keys.key1||!this.keys.key2)return false;this.completed=true;this.mode='finished';return true;}
  recover(){this.player={...this.player,...this.safe,vx:0,vy:0,grounded:true};this.floor=this.safe.floor;this.support=null;this.invincibleMs=1000;}
  damage(_amount=1,reset=true,cause:Cause='enemy',id:string=cause,position:Rect=this.player){
    if(this.mode!=='world'||this.player.hp===0)return;
    if(this.invincibleMs<=0){this.invincibleMs=1000;this.feel.playerHit(this.player,position,this.player.facing);this.loseHeart(cause,id,position);}
    if(reset&&this.player.hp>0)this.recover();
  }
  pause(){if(this.mode==='world'){this.mode='paused';this.player.vx=0;}}resume(){if(this.mode==='paused')this.mode='world';}
  respawn(){this.recover();this.mode='world';this.attackMs=0;this.cooldownMs=0;}
  restartMap(){
    this.feel.reset();this.iceLast=false;this.iceJump=false;this.iceMoving=false;const start=new TerraceModel(this.stageId);
    this.player=start.player;this.safe=start.safe;this.keys=start.keys;this.enemies=start.enemies;
    this.floor=1;this.log=start.log;this.support=start.support;this.activeQuiz=null;this.struck.clear();
    this.opened={...this.quiz};this.attackMs=0;this.cooldownMs=0;this.invincibleMs=1000;
    this.mode='world';this.hearts.restarted();
  }
  snapshot(){return structuredClone({stageId:this.stageId,mode:this.mode,player:this.player,safe:this.safe,floor:this.floor,keys:this.keys,quiz:this.quiz,opened:this.opened,solvedCount:this.solvedCount,completed:this.completed,elapsedMs:this.elapsedMs,steps:this.steps,support:this.support,log:this.log,enemies:this.enemies,attackMs:this.attackMs,attackSerial:this.attackSerial,invincibleMs:this.invincibleMs,bridgeMs:this.bridgeMs,powerRestored:this.powerRestored,bridgeReady:this.bridgeReady,pathLit:this.pathLit,gateOpen:this.gateOpen,lights:this.lights,slippery:this.slippery,icicles:this.stageId==='ice'?this.icicles:[],platforms:this.platforms,nearby:this.nearby(),objective:this.objective});}
}
/** Downward triangle collision, matching the actual taper rather than its empty corners. */
export function pointedOverlap(p:Rect,h:Rect){
  if(p.y>=h.y+h.h||p.y+p.h<=h.y)return false;
  const half=h.w/2*(1-(Math.max(p.y,h.y)-h.y)/h.h),mid=h.x+h.w/2;
  return p.x+p.w>mid-half&&p.x<mid+half;
}
