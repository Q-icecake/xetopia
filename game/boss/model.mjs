// Adapted from the preserved seunghan-boss.html submission. See provenance.json.
import {FeelClock} from '../world/src/feel.ts';

export const CFG = Object.freeze({
  version:'boss-30-1/3', width:1000, floor:470, playerHP:4, bossHP:30, bossDamage:1,
  swingDamage:1, mathDamage:2, mathCost:2, speed:300, jump:650, gravity:1750,
  recovery:2, invincible:1, swing:.24, cooldown:.32, stagger:1, comboGap:.5, tileWidth:125,
});
const overlap = (a,b) => a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;
const clamp = (value,lo,hi) => Math.max(lo,Math.min(hi,value));
export const HIT_NAMES = {wave:'충격파',spikes:'가시',floor:'꺼진 바닥',minion:'그림자 부하'};
export const stageForHP = hp => hp>20 ? 1 : hp>10 ? 2 : 3;

export class BossGame {
  constructor({failures=0,assist=false}={}) {
    this.failures=failures; this.assist=assist; this.keys=new Set(); this.state='ready';
    this.feel=new FeelClock(); this.resetActors();
  }
  resetActors() {
    this.feel.reset(); this.lastHit=null;
    this.p={x:220,y:CFG.floor-48,w:30,h:48,vy:0,face:1,hp:CFG.playerHP,inv:0,swing:0,cool:0,hit:false};
    this.b={x:760,y:360,w:86,h:110,hp:CFG.bossHP,dir:-1};
    this.phase='intro'; this.timer=1; this.duration=1; this.pattern='wave'; this.cycle=0; this.comboPart=0;
    this.hazards=[]; this.zones=[]; this.floorTiles=[]; this.minions=[]; this.stageAt=-Infinity;
    this.time=0; this.ending=0; this.notice='빛 두 개 · 빈틈에 Q로 합쳐 쏘기'; this.noticeT=3;
    this.keys.clear(); this.light=2; this.shots=[]; this.shotsFired=0; this.mathHits=0; this.evaded=true;
  }
  get stage(){return stageForHP(this.b.hp);}
  get enraged(){return this.stage>1;}
  get shielded(){return this.minions.length>0;}
  get vulnerable(){return this.phase==='recover' && !this.shielded;}
  get help(){return this.assist||this.failures>=2;}
  get warning(){return 1.2+(this.assist?1:Math.min(1.2,Math.floor(this.failures/2)*.4));}
  charge(){this.light=Math.min(2,this.light+1);}
  start(){this.resetActors();this.state='playing';}
  pause(){
    if(this.state==='playing')this.state='paused';
    else if(this.state==='paused')this.state='playing';
    this.keys.clear();
  }
  hurt(source=this.p,cause=this.pattern) {
    if(this.state!=='playing'||this.p.inv>0)return;
    this.feel.playerHit(this.p,source,this.p.face); this.evaded=false;
    this.p.hp=Math.max(0,this.p.hp-CFG.bossDamage); this.p.inv=CFG.invincible;
    this.lastHit={time:this.time,cause,hp:this.p.hp}; this.notice=HIT_NAMES[cause]+' −1'; this.noticeT=1;
    if(!this.p.hp)this.finish(false);
  }
  finish(win) {
    if(this.state!=='playing')return;
    this.state=win?'won':'lost'; if(!win)this.failures++;
    this.hazards=[]; this.shots=[]; this.minions=[]; this.floorTiles=[]; this.keys.clear(); this.p.swing=0;
  }
  fire() {
    if(this.state!=='playing')return false;
    if(this.light<CFG.mathCost){this.notice='빛이 더 필요해 · 피하거나 F로 반격하면 +1';this.noticeT=1.4;return false;}
    this.light-=CFG.mathCost; this.shotsFired++;
    this.shots.push({x:this.p.x+15,y:this.p.y+24,w:24,h:16,vx:this.p.face*580});
    this.notice='1 + 1 = 2 · 합친 빛 발사!';this.noticeT=1.2;return true;
  }
  attack(){
    const p=this.p;if(this.state!=='playing'||p.cool>0)return;
    p.swing=CFG.swing;p.cool=CFG.cooldown;p.hit=false;
  }
  supported(x) {
    return this.phase!=='attack'||this.pattern!=='floor'||!this.floorTiles.includes(Math.floor(x/CFG.tileWidth));
  }
  jump(){
    const p=this.p;
    if(this.state==='playing'&&Math.abs(p.y+p.h-CFG.floor)<.01&&this.supported(p.x+p.w/2))p.vy=-CFG.jump;
  }
  changeStage() {
    this.stageAt=this.time; this.cycle=0; this.comboPart=0; this.hazards=[]; this.shots=[]; this.floorTiles=[]; this.zones=[];
    // Pick two separated spawn points, outside the player's immediate contact range.
    const sites=[110,340,630,875].filter(x=>Math.abs(x-this.p.x)>145);
    this.minions=[sites[0],sites.at(-1)].map((x,i)=>({id:'shadow-'+this.stage+'-'+i,x,y:CFG.floor-38,w:38,h:38}));
    this.enter('stagger');
    this.notice='그림자 부하 둘 · F로 보호막을 해제해';this.noticeT=2.6;
  }
  hitBoss(kind,dir) {
    if(!this.vulnerable){
      this.notice=this.shielded?'보호막 · 그림자 부하를 F로 쓰러뜨려':'보호막 · 초록 빈틈을 기다려';
      this.noticeT=.8;return;
    }
    const previous=this.stage, math=kind==='bossQ';
    this.b.hp=Math.max(0,this.b.hp-(math?CFG.mathDamage:CFG.swingDamage));
    this.feel.cue(kind,this.b.x+43,this.b.y+46,dir,'boss',this.b.hp);
    if(math){this.mathHits++;this.notice='1 + 1 = 2 · 합친 빛 적중! −2';}
    else{this.charge();this.notice='반격 성공 −1 · 빛 +1';}
    this.noticeT=1;
    if(this.b.hp===0)this.finish(true);
    else if(this.stage!==previous)this.changeStage();
  }
  enter(phase) {
    this.phase=phase;
    switch(phase){
      case 'stagger': this.timer=CFG.stagger; break;
      case 'gap': this.timer=CFG.comboGap; this.hazards=[]; this.floorTiles=[]; break;
      case 'warn': {
        const rotation=this.stage===2?['floor','spikes','wave']:['wave','spikes'];
        this.pattern=rotation[(this.cycle+this.comboPart)%rotation.length];
        this.timer=this.warning; this.zones=[]; this.floorTiles=[];
        if(this.pattern==='spikes'){
          this.zones=[clamp(this.p.x+15,65,935),this.p.x<500?650:300];
          if(this.enraged)this.zones.push(this.p.x<500?120:900);
        }else if(this.pattern==='floor'){
          const tile=Math.floor((this.p.x+15)/CFG.tileWidth);
          this.floorTiles=[tile,(tile+3)%8,(tile+5)%8];
        }
        break;
      }
      case 'attack':
        if(!this.comboPart)this.evaded=true;
        this.timer=this.pattern==='wave'?1.9:1.05;
        if(this.pattern==='wave')this.hazards=[{x:this.b.x-10,y:442,w:44,h:28,vx:-470},{x:this.b.x+86,y:442,w:44,h:28,vx:470}];
        else if(this.pattern==='spikes')this.hazards=this.zones.map(x=>({x:x-36,y:88,w:72,h:105,vy:610}));
        else this.hazards=[];
        break;
      case 'recover':
        this.hazards=[]; this.floorTiles=[]; this.timer=CFG.recovery;
        if(this.evaded){this.charge();this.notice='회피 성공 · 빛 +1';this.noticeT=1;}
        break;
      case 'rest': this.timer=.5;this.cycle++;this.comboPart=0;break;
    }
    this.duration=this.timer;
  }
  advancePhase() {
    switch(this.phase){
      case 'warn': this.enter('attack');break;
      case 'attack':
        if(this.stage===3&&!this.comboPart){this.comboPart=1;this.enter('gap');}
        else this.enter('recover');
        break;
      case 'recover':this.enter('rest');break;
      default:this.enter('warn');break;
    }
  }
  movePlayer(dt) {
    const p=this.p, move=Number(this.keys.has('KeyD')||this.keys.has('ArrowRight'))-Number(this.keys.has('KeyA')||this.keys.has('ArrowLeft'));
    if(move)p.face=move;
    p.x=clamp(p.x+move*CFG.speed*dt,24,946); p.vy+=CFG.gravity*dt; p.y+=p.vy*dt;
    if(this.supported(p.x+p.w/2)){
      if(p.y+p.h>=CFG.floor){p.y=CFG.floor-p.h;p.vy=0;}
    }else if(p.y+p.h>=CFG.floor+38){
      this.hurt(p,'floor');
      const safe=Array.from({length:8},(_,i)=>(i+.5)*CFG.tileWidth).filter(x=>this.supported(x));
      p.x=safe.reduce((a,b)=>Math.abs(a-p.x-p.w/2)<=Math.abs(b-p.x-p.w/2)?a:b)-p.w/2;
      p.y=CFG.floor-p.h;p.vy=0;
    }
  }
  step(dt) {
    if(this.state==='won'){this.ending=Math.min(3,this.ending+dt);return;}
    if(this.state!=='playing')return;
    const p=this.p;this.time+=dt;
    p.inv=Math.max(0,p.inv-dt);p.cool=Math.max(0,p.cool-dt);p.swing=Math.max(0,p.swing-dt);this.noticeT=Math.max(0,this.noticeT-dt);
    this.movePlayer(dt);
    if(['intro','rest','warn'].includes(this.phase)){
      this.b.x+=this.b.dir*(this.enraged?68:42)*dt;
      if(this.b.x<=550||this.b.x>=830){this.b.x=clamp(this.b.x,550,830);this.b.dir*=-1;}
    }
    for(const h of this.hazards){h.x+=(h.vx||0)*dt;h.y+=(h.vy||0)*dt;if(overlap(p,h))this.hurt(h);}
    if(this.state!=='playing')return;
    for(const shot of this.shots){
      shot.x+=shot.vx*dt;
      if(overlap(shot,this.b)){
        shot.spent=true;this.hitBoss('bossQ',Math.sign(shot.vx));
        if(this.state!=='playing'||this.phase==='stagger')break;
      }
    }
    this.shots=this.shots.filter(s=>!s.spent&&s.x>-40&&s.x<1040);
    if(this.state!=='playing')return;
    if(this.phase!=='stagger'){
      for(const m of this.minions)m.x+=Math.sign(p.x+p.w/2-m.x-m.w/2)*48*dt;
    }
    if(p.swing>0&&!p.hit){
      const reach={x:p.face>0?p.x+p.w:p.x-82,y:p.y-10,w:82,h:68};
      const minion=this.minions.find(m=>overlap(reach,m));
      if(minion){
        p.hit=true;this.minions=this.minions.filter(m=>m!==minion);this.charge();
        this.feel.cue('kill',minion.x+19,minion.y+19,p.face,minion.id,0);
        this.notice='부하 격파 · 빛 +1';this.noticeT=1;
      }else if(overlap(reach,this.b)){p.hit=true;this.hitBoss('bossF',p.face);}
    }
    if(this.state!=='playing')return;
    if(this.phase!=='stagger')for(const m of this.minions)if(overlap(p,m))this.hurt(m,'minion');
    this.timer-=dt;if(this.timer<=0&&this.state==='playing')this.advancePhase();
  }
}
