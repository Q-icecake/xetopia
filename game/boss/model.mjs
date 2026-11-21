// Adapted from the preserved seunghan-boss.html submission. See provenance.json.
import {FeelClock} from '../world/src/feel.ts';
export const CFG=Object.freeze({version:'boss-30-1/3',width:1000,floor:470,playerHP:4,bossHP:30,bossDamage:1,swingDamage:1,mathDamage:2,mathCost:2,speed:300,jump:650,gravity:1750,recovery:2,invincible:1,swing:.24,cooldown:.32});
export class BossGame{
 constructor({failures=0,assist=false}={}){this.failures=failures;this.assist=assist;this.keys=new Set();this.state='ready';this.feel=new FeelClock();this.resetActors();}
 resetActors(){this.feel.reset();this.lastHit=null;this.p={x:220,y:CFG.floor-48,w:30,h:48,vy:0,face:1,hp:CFG.playerHP,inv:0,swing:0,cool:0,hit:false};this.b={x:760,y:360,w:86,h:110,hp:CFG.bossHP,dir:-1};this.phase='intro';this.timer=1;this.duration=1;this.pattern='wave';this.cycle=0;this.hazards=[];this.zones=[];this.time=0;this.ending=0;this.notice='빛 두 개 · 빈틈에 Q로 합쳐 쏘기';this.noticeT=3;this.keys.clear();this.light=2;this.shots=[];this.shotsFired=0;this.mathHits=0;this.evaded=true;}
 get enraged(){return this.b.hp<=15;}
 charge(){this.light=Math.min(2,this.light+1);}
 get help(){return this.assist||this.failures>=2;}
 get warning(){return 1.2+(this.assist?1:Math.min(1.2,Math.floor(this.failures/2)*.4));}
 start(){this.resetActors();this.state='playing';}
 pause(){if(this.state==='playing'){this.state='paused';this.keys.clear();}else if(this.state==='paused'){this.state='playing';this.keys.clear();}}
 hurt(source=this.p){if(this.state!=='playing'||this.p.inv>0)return;this.feel.playerHit(this.p,source,this.p.face);this.evaded=false;this.p.hp=Math.max(0,this.p.hp-CFG.bossDamage);this.p.inv=CFG.invincible;this.lastHit={time:this.time,cause:this.pattern,hp:this.p.hp};this.notice=this.pattern==='wave'?'충격파 −1':'가시 −1';this.noticeT=1;if(!this.p.hp)this.finish(false);}
 finish(win){if(this.state!=='playing')return;this.state=win?'won':'lost';if(!win)this.failures++;this.hazards=[];this.shots=[];this.keys.clear();this.p.swing=0;}
 fire(){if(this.state!=='playing')return false;if(this.light<CFG.mathCost){this.notice='빛이 더 필요해 · 피하거나 F로 반격하면 +1';this.noticeT=1.4;return false;}this.light-=CFG.mathCost;this.shotsFired++;this.shots.push({x:this.p.x+15,y:this.p.y+24,w:24,h:16,vx:this.p.face*580});this.notice='1 + 1 = 2 · 합친 빛 발사!';this.noticeT=1.2;return true;}
 attack(){const p=this.p;if(this.state!=='playing'||p.cool>0)return;p.swing=CFG.swing;p.cool=CFG.cooldown;p.hit=false;}
 jump(){if(this.state==='playing'&&this.p.y>=CFG.floor-this.p.h-.01)this.p.vy=-CFG.jump;}
 enter(phase){this.phase=phase;if(phase==='warn'){this.pattern=this.cycle%2===0?'wave':'spikes';this.timer=this.warning;this.zones=this.pattern==='spikes'?[Math.max(65,Math.min(935,this.p.x+15)),this.p.x<500?650:300]:[];if(this.enraged&&this.pattern==='spikes')this.zones.push(this.p.x<500?120:900);}else if(phase==='attack'){this.evaded=true;this.timer=this.pattern==='wave'?1.9:1.05;this.hazards=this.pattern==='wave'?[{x:this.b.x-10,y:442,w:44,h:28,vx:-470},{x:this.b.x+86,y:442,w:44,h:28,vx:470}]:this.zones.map(x=>({x:x-36,y:88,w:72,h:105,vy:610}));}else if(phase==='recover'){this.hazards=[];this.timer=CFG.recovery;if(this.evaded){this.charge();this.notice='회피 성공 · 빛 +1! 지금 반격';this.noticeT=1;}}else if(phase==='rest'){this.timer=.5;this.cycle++;}this.duration=this.timer;}
 step(dt){if(this.state==='won'){this.ending=Math.min(3,this.ending+dt);return;}if(this.state!=='playing')return;const p=this.p;this.time+=dt;p.inv=Math.max(0,p.inv-dt);p.cool=Math.max(0,p.cool-dt);p.swing=Math.max(0,p.swing-dt);this.noticeT=Math.max(0,this.noticeT-dt);
 let move=(this.keys.has('KeyD')||this.keys.has('ArrowRight')?1:0)-(this.keys.has('KeyA')||this.keys.has('ArrowLeft')?1:0);if(move)p.face=move;p.x=Math.max(24,Math.min(946,p.x+move*CFG.speed*dt));p.vy+=CFG.gravity*dt;p.y=Math.min(CFG.floor-p.h,p.y+p.vy*dt);if(p.y>=CFG.floor-p.h)p.vy=0;
 if(['intro','rest','warn'].includes(this.phase)){this.b.x+=this.b.dir*(this.enraged?68:42)*dt;if(this.b.x<=550||this.b.x>=830){this.b.x=Math.max(550,Math.min(830,this.b.x));this.b.dir*=-1;}}
 for(const h of this.hazards){h.x+=(h.vx||0)*dt;h.y+=(h.vy||0)*dt;if(overlap(p,h))this.hurt(h);}if(this.state!=='playing')return;
 for(const shot of this.shots){shot.x+=shot.vx*dt;if(overlap(shot,this.b)){shot.spent=true;if(this.phase==='recover'){this.b.hp=Math.max(0,this.b.hp-CFG.mathDamage);this.feel.cue('bossQ',this.b.x+43,this.b.y+46,Math.sign(shot.vx),'boss',this.b.hp);this.mathHits++;this.notice='1 + 1 = 2 · 합친 빛 적중! −2';this.noticeT=1;if(!this.b.hp){this.finish(true);return;}}else{this.notice='보호막이 막았어 · 초록 빈틈에 쏴 봐';this.noticeT=1;}}}
 this.shots=this.shots.filter(s=>!s.spent&&s.x>-40&&s.x<1040);
 // The ghost has no contact damage: hazards alone deal damage. Directional melee still requires overlap.
 if(p.swing>0&&!p.hit){const reach={x:p.face>0?p.x+p.w:p.x-82,y:p.y-10,w:82,h:68};if(overlap(reach,this.b)){p.hit=true;if(this.phase==='recover'){this.b.hp=Math.max(0,this.b.hp-CFG.swingDamage);this.feel.cue('bossF',this.b.x+43,this.b.y+46,p.face,'boss',this.b.hp);this.charge();this.notice=`반격 성공 −${CFG.swingDamage} · 빛 +1`;this.noticeT=.7;if(!this.b.hp){this.finish(true);return;}}else{this.notice='보호막 · 공격 뒤 빈틈을 기다리세요';this.noticeT=.7;}}}
 this.timer-=dt;if(this.timer<=0){if(this.phase==='intro'||this.phase==='rest')this.enter('warn');else if(this.phase==='warn')this.enter('attack');else if(this.phase==='attack')this.enter('recover');else this.enter('rest');}}
}
function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
