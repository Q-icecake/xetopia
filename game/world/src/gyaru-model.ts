import { HeartWorld, MAX_HEARTS, type Cause } from './hearts.ts';
import { overlaps, MOTION, type Rect, type Mode } from './model.ts';
export type StoryInput={left:boolean;right:boolean;jump:boolean;up:boolean;down:boolean;attack:boolean};
export type QuizKind='riddle'|'math';
export const GYARU={
 lava:{x:640,y:550,w:80,h:28},key1:{x:862,y:535},button:{x:300,y:478,w:46},
 lift:{x:70,w:110,top:408,bottom:478,speed:112},chest1:{x:400,y:408},
 ladder:{x:860,top:300,bottom:408},key2:{x:115,y:277},
 ledge:{x:714,y:104,w:222,h:88},chest2:{x:816,y:104},exit:{x:916,y:104},
} as const;
const near=(a:number,b:number,d:number)=>Math.abs(a-b)<=d;
/** Soye's supplemental map: right lava/key, left lift, right ladder, four enemies, upper push-stone. */
export class GyaruModel extends HeartWorld{
 stageId='gyaru';mode:Mode='world';player={x:70,y:518,w:MOTION.width,h:MOTION.height,vy:0,grounded:true,facing:1,hp:MAX_HEARTS};
 safe={x:70,y:518};keys={key1:false,key2:false};quiz={riddle:false,math:false};completed=false;solvedCount=0;elapsedMs=0;steps=0;invincibleMs=0;
 lift={y:408,state:'idle' as 'idle'|'lowering'|'waiting'|'rising'|'top',activated:false};
 stone={x:450,y:156,w:42,h:36,moved:false,used:false};
 enemies=[195,300,405,510].map((x,i)=>({id:'circle-'+(i+1),x,y:270,w:30,h:30,hp:2,home:x,dir:i%2?-1:1,flash:0}));
 support:string|null='floor1a';climbing=false;attackMs=0;cooldownMs=0;attackSerial=0;
 private struck=new Set<string>();private buttonDown=false;private activeQuiz:QuizKind|null=null;
 get allEnemiesDefeated(){return this.enemies.every(e=>e.hp===0);}
 get platforms():(Rect&{id:string})[]{return[
 {id:'floor1a',x:24,y:558,w:616,h:25},{id:'floor1b',x:720,y:558,w:216,h:25},
 {id:'stair',x:470,y:518,w:72,h:20},{id:'floor2',x:70,y:478,w:360,h:20},
 {id:'floor3',x:70,y:408,w:866,h:20},{id:'floor4',x:70,y:300,w:866,h:20},
 {id:'upper-step1',x:44,y:258,w:65,h:20},{id:'upper-step2',x:76,y:216,w:65,h:20},
 {id:'upper',x:140,y:192,w:574,h:20},{id:'ledge',...GYARU.ledge},{id:'stone',...this.stone},
 {id:'lift',x:GYARU.lift.x,y:this.lift.y,w:GYARU.lift.w,h:12}];}
 get objective(){
 if(!this.keys.key1)return '오른쪽 열쇠로 첫 상자를 열자.';
 if(!this.lift.activated)return '왼쪽 하트 버튼으로 발판을 불러오자.';
 if(!this.quiz.riddle)return '하트 발판을 타고 첫 상자를 열자.';
 if(!this.allEnemiesDefeated)return '오른쪽 사다리 위, 붉은 적 '+this.enemies.filter(e=>e.hp>0).length+'마리를 물리치자.';
 if(!this.keys.key2)return '왼쪽에 나타난 두 번째 열쇠를 챙기자.';
 if(!this.stone.used)return '윗길의 돌을 오른쪽 홈까지 밀고 밟아 올라가자.';
 if(!this.quiz.math)return '마지막 상자에 갇힌 첫 번째 빛을 꺼내자.';
 return '길이 열렸어. 오른쪽 문으로 무인도에 가자.';
 }
 nearby():QuizKind|'exit'|null{const p=this.player,c=p.x+p.w/2,f=p.y+p.h;
 if(near(c,GYARU.chest1.x,46)&&near(f,GYARU.chest1.y,16))return'riddle';
 if(near(c,GYARU.chest2.x,44)&&near(f,GYARU.chest2.y,16))return'math';
 if(near(c,GYARU.exit.x,32)&&near(f,GYARU.exit.y,16))return'exit';return null;}
 step(dt:number,input:StoryInput){
 if(this.mode!=='world'||this.player.hp===0||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.05);this.elapsedMs+=dt*1000;this.steps++;
 for(const k of ['invincibleMs','attackMs','cooldownMs']as const)this[k]=Math.max(0,this[k]-dt*1000);
 const p=this.player,oldLift=this.lift.y,L=GYARU.lift;
 const liftState=this.lift.state,stoneMoved=this.stone.moved,stoneUsed=this.stone.used;
 if(this.lift.state==='lowering'){this.lift.y=Math.min(L.bottom,this.lift.y+L.speed*dt);if(this.lift.y===L.bottom)this.lift.state='waiting';}
 else if(this.lift.state==='rising'){this.lift.y=Math.max(L.top,this.lift.y-L.speed*dt);if(this.lift.y===L.top)this.lift.state='top';}
 if(this.support==='lift'&&p.grounded)p.y+=this.lift.y-oldLift;
 const direction=Number(input.right)-Number(input.left);if(direction)p.facing=direction;
 const inLadder=near(p.x+p.w/2,GYARU.ladder.x,23)&&p.y+p.h>=GYARU.ladder.top-2&&p.y+p.h<=GYARU.ladder.bottom+3;
 if(inLadder&&(input.up||input.down)&&!direction&&!input.jump){
 this.climbing=true;this.support=null;p.vy=0;p.x=GYARU.ladder.x-p.w/2;
 p.y=Math.max(GYARU.ladder.top-p.h,Math.min(GYARU.ladder.bottom-p.h,p.y+(Number(input.down)-Number(input.up))*120*dt));
 p.grounded=p.y===GYARU.ladder.top-p.h||p.y===GYARU.ladder.bottom-p.h;
 if(p.y===GYARU.ladder.top-p.h)this.safe={x:800,y:260};
 }else{
 this.climbing=false;const previousX=p.x;p.x=Math.max(24,Math.min(936-p.w,p.x+direction*MOTION.speed*dt));
 if(overlaps(p,this.stone)){
 if(p.grounded&&near(p.y+p.h,192,2)&&direction){this.stone.x=Math.max(440,Math.min(GYARU.ledge.x-this.stone.w,this.stone.x+(p.x-previousX)));this.stone.moved=this.stone.x>=640;}
 p.x=direction>=0?this.stone.x-p.w:this.stone.x+this.stone.w;}
 if(overlaps(p,GYARU.ledge))p.x=direction>=0?GYARU.ledge.x-p.w:GYARU.ledge.x+GYARU.ledge.w;
 if(input.jump&&p.grounded){p.vy=-MOTION.jump;this.sound('W01');p.grounded=false;this.support=null;}
 const airborne=!p.grounded;
 const previousBottom=p.y+p.h;p.vy+=MOTION.gravity*dt;p.y+=p.vy*dt;p.grounded=false;this.support=null;
 for(const s of this.platforms)if(p.vy>=0&&previousBottom<=s.y+.2&&p.y+p.h>=s.y&&p.x+p.w>s.x&&p.x<s.x+s.w){p.y=s.y-p.h;p.vy=0;p.grounded=true;this.support=s.id;if(s.id==='stone'&&this.stone.moved)this.stone.used=true;if(s.id==='upper'&&this.keys.key2)this.safe={x:200,y:152};}
 if(airborne&&p.grounded)this.sound('W02');
 }
 const onButton=p.grounded&&near(p.y+p.h,GYARU.button.y,1)&&near(p.x+p.w/2,GYARU.button.x,GYARU.button.w/2);
 if(onButton&&!this.buttonDown){this.lift.activated=true;this.lift.state='lowering';this.safe={x:260,y:438};}this.buttonDown=onButton;
 if(this.lift.state==='waiting'&&this.support==='lift')this.lift.state='rising';
 if(liftState!==this.lift.state||(!stoneMoved&&this.stone.moved)||(!stoneUsed&&this.stone.used))this.sound('W11');
 if(!this.keys.key1&&near(p.x+p.w/2,GYARU.key1.x,22)&&near(p.y+p.h,558,34)){this.keys.key1=true;this.sound('W08');this.safe={x:820,y:518};}
 if(this.allEnemiesDefeated&&!this.keys.key2&&near(p.x+p.w/2,GYARU.key2.x,22)&&near(p.y+p.h,300,25)){this.keys.key2=true;this.sound('W08');}
 if(input.attack&&this.cooldownMs===0){this.attackMs=240;this.cooldownMs=320;this.attackSerial++;this.sound('W03');this.struck.clear();}
 const reach={x:p.facing>0?p.x+p.w:p.x-74,y:p.y-7,w:74,h:54};
 for(const e of this.enemies){e.flash=Math.max(0,e.flash-dt*1000);if(!e.hp)continue;e.x+=e.dir*25*dt;if(e.x>e.home+24){e.x=e.home+24;e.dir=-1;}if(e.x<e.home-24){e.x=e.home-24;e.dir=1;}
 if(this.attackMs>0&&!this.struck.has(e.id)&&overlaps(reach,e)){this.struck.add(e.id);this.feel.strike(e,p.facing,24,this.platforms);}if(e.hp>0&&overlaps(p,e))this.damage(1,false,'enemy',e.id,e);}
 if(overlaps(p,GYARU.lava))this.damage(1,true,'lava','lava',GYARU.lava);else if(p.y>620)this.damage(1,true,'fall');
 }
 beginQuiz(kind:QuizKind){if(this.mode!=='world'||this.nearby()!==kind||this.quiz[kind]||!(kind==='riddle'?this.keys.key1:this.keys.key2))return false;this.activeQuiz=kind;this.mode='puzzle';this.player.vy=0;this.safe=kind==='riddle'?{x:370,y:368}:{x:778,y:64};return true;}
 finishQuiz(kind:QuizKind,solved:boolean){if(this.mode!=='puzzle'||this.activeQuiz!==kind)return false;if(solved&&!this.quiz[kind]){this.quiz[kind]=true;this.solvedCount++;this.hearts.reward(this.player);const chest=kind==='riddle'?GYARU.chest1:GYARU.chest2;this.feel.cue('chest',chest.x,chest.y-36);}this.player.x=this.safe.x;this.player.y=this.safe.y;this.player.vy=0;this.player.grounded=true;this.activeQuiz=null;this.mode='world';return true;}
 beginPuzzle(){return this.beginQuiz('math');}finishPuzzle(solved:boolean){return this.finishQuiz('math',solved);}
 useExit(){if(this.mode!=='world'||this.nearby()!=='exit'||!this.quiz.riddle||!this.quiz.math||!this.keys.key1||!this.keys.key2||!this.allEnemiesDefeated||!this.stone.used)return false;this.completed=true;this.mode='finished';return true;}
 damage(_amount:number,recover:boolean,cause:Cause='enemy',id:string=cause,position:Rect=this.player){if(this.mode!=='world'||this.invincibleMs>0||this.player.hp===0)return;this.invincibleMs=1000;this.feel.playerHit(this.player,position,this.player.facing);this.loseHeart(cause,id,position);if(recover&&this.player.hp>0){this.player.x=this.safe.x;this.player.y=this.safe.y;this.player.vy=0;this.support=null;}}
 pause(){if(this.mode==='world')this.mode='paused';}resume(){if(this.mode==='paused')this.mode='world';}
 respawn(){this.player={...this.player,x:this.safe.x,y:this.safe.y,vy:0,grounded:true};this.support=null;this.attackMs=0;this.invincibleMs=1000;this.climbing=false;this.mode='world';}
 restartMap(){
   this.feel.reset();const start=new GyaruModel();
   this.player=start.player;this.safe=start.safe;this.keys=start.keys;this.enemies=start.enemies;
   this.lift=start.lift;this.stone=start.stone;this.support=start.support;this.climbing=false;
   this.buttonDown=false;this.struck.clear();this.attackMs=0;this.cooldownMs=0;this.activeQuiz=null;
   this.invincibleMs=1000;this.mode='world';this.hearts.restarted();
 }
 snapshot(){return structuredClone({stageId:this.stageId,mode:this.mode,player:this.player,safe:this.safe,keys:this.keys,quiz:this.quiz,lift:this.lift,stone:this.stone,enemies:this.enemies,allEnemiesDefeated:this.allEnemiesDefeated,completed:this.completed,elapsedMs:this.elapsedMs,steps:this.steps,solvedCount:this.solvedCount,attackSerial:this.attackSerial,attackMs:this.attackMs,support:this.support,climbing:this.climbing,objective:this.objective,nearby:this.nearby(),platforms:this.platforms});}
}
