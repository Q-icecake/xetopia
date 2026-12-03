import xFrames from '../art/runtime/island-frames.json' with {type:'json'};
// Adapted from the preserved seunghan-boss.html submission. See provenance.json.
import {paintWorld,paintEffect,tintActor} from '../world/src/vfx.ts';
import {CFG} from './model.mjs';
import {FEEL} from '../world/src/feel.ts';
import horrorFrames from '../art/runtime/horror-frames.json' with {type:'json'};
import {XMotion} from '../art/x-motion.mjs';
export function createBossRenderer(canvas,game){
const ctx=canvas.getContext('2d');
const coloredFrames=new Map();
function coloredFrame(frame,key,color){
 const id=key+color;if(coloredFrames.has(id))return coloredFrames.get(id);
 const [x,y,w,h]=frame,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(xAtlas,x,y,w,h,0,0,w,h);if(color==='#ff626c')tintActor(g,w,h,color);else{g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,w,h);}coloredFrames.set(id,c);return c;
}
const motion=new XMotion(),motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
const arena=new Image();arena.src=new URL('../art/generated/boss-background-v1.png',import.meta.url).href;
const xAtlas=new Image();xAtlas.src=new URL('../art/generated/island-atlas-v1.png',import.meta.url).href;
const shadowAtlas=new Image();shadowAtlas.src=new URL('../art/generated/horror-atlas-v1.png',import.meta.url).href;
function text(t,x,y,size=16,color='#eee6ff',align='left'){ctx.fillStyle=color;ctx.font=`${size}px "Malgun Gothic",sans-serif`;ctx.textAlign=align;ctx.fillText(t,x,y);}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function line(x,y,X,Y,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();}
function arch(x,y,w,h){ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+w/2);ctx.quadraticCurveTo(x,y+12,x+w/2,y);ctx.quadraticCurveTo(x+w,y+12,x+w,y+w/2);ctx.lineTo(x+w,y+h);ctx.closePath();}
function scene(){const win=game.state==='won',t=game.time;
 if(arena.complete&&arena.naturalWidth){const scale=1000/arena.naturalWidth;ctx.drawImage(arena,0,470-805*scale,1000,arena.naturalHeight*scale);if(win){ctx.fillStyle='#ffe5a836';ctx.fillRect(0,0,1000,560);}return;}
const g=ctx.createLinearGradient(0,0,0,560);g.addColorStop(0,win?'#51425e':'#151323');g.addColorStop(1,win?'#393344':'#272035');ctx.fillStyle=g;ctx.fillRect(0,0,1000,560);
 for(let i=0;i<5;i++){const x=65+i*202;arch(x,94,135,310);ctx.fillStyle='#0b1022';ctx.fill();ctx.strokeStyle='#443752';ctx.lineWidth=7;ctx.stroke();ctx.save();arch(x+7,102,121,295);ctx.clip();const glow=ctx.createLinearGradient(x,100,x,400);glow.addColorStop(0,win?'#f2d593':'#695481');glow.addColorStop(1,'#202437');ctx.fillStyle=glow;ctx.fillRect(x,95,135,310);for(let j=0;j<5;j++)line(x+j*34,105,x+j*34,410,'#29223d',4);for(let j=0;j<6;j++)line(x,140+j*48,x+135,140+j*48,'#2a233c',3);line(x,100,x+135,400,'#8c7290',2);line(x+135,100,x,400,'#8c7290',2);ctx.restore();}
 for(let i=0;i<6;i++){rect(i*202+12,90,23,380,'#30283c');rect(i*202+7,435,33,35,'#40334c');}
 ctx.fillStyle=win?'#ffe3a02b':'#aa87e80c';ctx.beginPath();ctx.moveTo(440,110);ctx.lineTo(900,470);ctx.lineTo(200,470);ctx.closePath();ctx.fill();
 rect(0,470,1000,90,'#191720');line(0,470,1000,470,win?'#d8b77c':'#766384',3);for(let i=0;i<13;i++)line(500+(i-6)*65,470,500+(i-6)*135,560,'#38303e');line(0,507,1000,507,'#38303e');line(0,550,1000,550,'#38303e');
 for(const x of [55,390,610,945]){rect(x,424,5,46,'#958079');ctx.fillStyle=win?'#ffe8a7':'#ccafff';ctx.beginPath();ctx.ellipse(x+2,418,4,9,0,0,Math.PI*2);ctx.fill();}
 for(let i=0;i<25;i++){const x=(i*151+Math.sin(t*.4+i)*20)%1000,y=145+(i*43+t*6)%300;ctx.fillStyle=win?'#f7d78c55':'#b596cc33';ctx.fillRect(x,y,2,2);}
}
function drawFloor(reduced){
 if(game.pattern!=='floor'||!['warn','attack'].includes(game.phase))return;
 const warning=game.phase==='warn', pulse=reduced?.72:.58+Math.cos(game.time*12)*.26;
 for(const tile of game.floorTiles){
   const x=tile*CFG.tileWidth,w=CFG.tileWidth;
   if(warning){
     ctx.save();ctx.globalAlpha=pulse;rect(x,467,w,19,'#ffa65b');ctx.restore();
     for(let i=0;i<3;i++){const k=x+14+i*36;line(k,469,k+11,478,'#251229',3);line(k+11,478,k+4,487,'#251229',3);}
     text('⌄',x+w/2,459,23,'#ffdfa0','center');
   }else{
     const depth=ctx.createLinearGradient(0,468,0,518);depth.addColorStop(0,'#080710');depth.addColorStop(1,'#331d3e');
     rect(x,468,w,50,depth);line(x,469,x+7,487,'#ac7fbc',2);line(x+w-2,469,x+w-9,490,'#ac7fbc',2);
   }
 }
}
function drawShadows(reduced){
 const [sx,sy,sw,sh]=horrorFrames.frames.ghost;
 for(const m of game.minions){
   const y=m.y+(reduced?0:Math.sin(game.time*4+m.x*.01)*2);
   ctx.save();ctx.shadowColor='#ad8ed9';ctx.shadowBlur=8;
   if(shadowAtlas.complete&&shadowAtlas.naturalWidth)ctx.drawImage(shadowAtlas,sx,sy,sw,sh,m.x-4,y-5,m.w+8,m.h+5);
   else{ctx.fillStyle='#3c2c5c';ctx.beginPath();ctx.ellipse(m.x+19,y+20,18,20,0,0,Math.PI*2);ctx.fill();rect(m.x+10,y+13,5,3,'#f8d6ff');rect(m.x+23,y+13,5,3,'#f8d6ff');}
   ctx.restore();
 }
}
function draw(){ctx.setTransform(canvas.width/1000,0,0,canvas.height/560,0,0);ctx.save();const reduced=motionPreference.matches,shake=game.feel.shake(reduced);const age=(game.time-game.stageAt)*1000;
 const pulse=!reduced&&age<FEEL.bigShake.ms?FEEL.bigShake.px*(1-age/FEEL.bigShake.ms):0;
 ctx.translate(shake.x+(pulse?pulse*Math.cos(age*.11):0),shake.y+(pulse?pulse*.4*Math.sin(age*.17):0));scene();const p=game.p,b=game.b;
 if(game.state!=='won'&&game.stage>1)rect(0,0,1000,560,game.stage===2?'#26103e4f':'#4b092169');
 if(game.phase==='stagger'){
   if(!reduced&&age<150)rect(0,0,1000,560,'rgba(255,226,252,'+(.22*(1-age/150))+')');
   paintEffect(ctx,'boss','bossQ',age,b.x+43,b.y+52,1,reduced);
 }
 drawFloor(reduced);drawShadows(reduced);
 const bossHit=game.feel.actor('boss',reduced),playerHit=game.feel.actor('player',reduced,p.inv*1000);
 if(game.phase==='warn'&&game.state!=='won'){if(game.pattern==='wave'){rect(24,444,952,26,game.help?'#f4b16877':'#df9a4c44');for(let x=40;x<960;x+=50)text('↑',x,440,27,'#ffcb81');}else if(game.pattern==='spikes')for(const x of game.zones){rect(x-36,115,72,355,game.help?'#ffbd7555':'#ed9f6330');for(let y=130;y<460;y+=25)line(x-36,y,x+36,y+25,'#f3ad6c77',2);text('▼',x,130,25,'#ffd597','center');rect(x-36,466,72,4,'#ffd597');}}
 for(const h of game.hazards){if(h.vx){ctx.strokeStyle='#f8c78b';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(h.x+h.w/2,463,22,22,0,Math.PI,0);ctx.stroke();rect(h.x,466,44,4,'#fff0d2');}else{ctx.fillStyle='#c5bbdd';ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(h.x+h.w,h.y);ctx.lineTo(h.x+h.w/2,h.y+h.h);ctx.closePath();ctx.fill();line(h.x+36,h.y,h.x+36,h.y+90,'#ffddc2',3);}}
 if(game.state!=='won'||bossHit.flash||bossHit.outline){let bob=game.phase==='recover'?0:Math.sin(game.time*3)*5;ctx.save();ctx.translate(b.x+43,b.y+bob);
 if(game.phase==='stagger'&&!reduced)ctx.rotate(Math.sin(age*.015)*.10*game.timer);
 ctx.shadowColor='#ac6ce8';ctx.shadowBlur=game.phase==='recover'?25:12;ctx.fillStyle=bossHit.flash?'#fff8ee':game.vulnerable?'#ab79da':'#694391';ctx.beginPath();ctx.moveTo(0,-12);ctx.bezierCurveTo(-54,0,-40,56,-57,105);ctx.lineTo(-28,94);ctx.lineTo(-9,111);ctx.lineTo(10,96);ctx.lineTo(39,108);ctx.lineTo(58,100);ctx.bezierCurveTo(37,54,51,1,0,-12);ctx.fill();if(bossHit.outline){ctx.strokeStyle='#ffdda8';ctx.lineWidth=3;ctx.stroke();}ctx.shadowBlur=0;ctx.fillStyle='#1d1731';ctx.beginPath();ctx.ellipse(0,32,24,29,0,0,Math.PI*2);ctx.fill();line(-14,27,-5,31,'#f2dfff',3);line(5,31,14,27,'#f2dfff',3);line(-18,64,0,91,'#c6a0e9',2);line(18,64,0,91,'#c6a0e9',2);ctx.restore();if(game.vulnerable)text('F 반격 · Q 합친 빛',b.x+43,332,16,'#cbffc7','center');else{ctx.strokeStyle=game.shielded?'#e5b9ff':'#b89ce74d';ctx.lineWidth=game.shielded?4:2;ctx.beginPath();ctx.ellipse(b.x+43,412,63,76,0,0,Math.PI*2);
 if(game.shielded){ctx.fillStyle='#9165c654';ctx.fill();text('보호막 · 부하 '+game.minions.length,b.x+43,321,16,'#f4d7ff','center');}ctx.stroke();}}
 else{for(let i=0;i<(reduced?2:45);i++){const a=i*2.399,r=game.ending*90+(i%6)*7;rect(b.x+43+Math.cos(a)*r,400+Math.sin(a)*r,4,4,i%2?'#c4a2fb':'#e6c8ff');}}
 const pose=motion.sample({...p,facing:p.face,grounded:p.y>=CFG.floor-p.h-.01},game.time*1000,{attacking:p.swing>0,protected:p.inv>0,reduced:motionPreference.matches});
 ctx.save();ctx.fillStyle='#06080d77';ctx.beginPath();ctx.ellipse(p.x+15,474,24,5,0,0,Math.PI*2);ctx.fill();
 const [sx,sy,sw,sh]=xFrames.frames[pose.frame],dw=46*pose.scaleX,dh=48*pose.scaleY;ctx.translate(p.x+15+playerHit.recoil,p.y+48);ctx.globalAlpha=playerHit.alpha;ctx.rotate(pose.angle);ctx.scale(p.face<0?-1:1,1);
 if(xAtlas.complete&&xAtlas.naturalWidth){if(pose.protected){ctx.shadowColor=pose.damage?'#ffafbb':'#fff0ba';ctx.shadowBlur=4;for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]])ctx.drawImage(coloredFrame(xFrames.frames[pose.frame],pose.frame,'#ffb5bd'),-dw/2+dx,-dh+dy,dw,dh);ctx.shadowBlur=0;}if(playerHit.flash)ctx.drawImage(coloredFrame(xFrames.frames[pose.frame],pose.frame,'#ff626c'),-dw/2,-dh,dw,dh);else ctx.drawImage(xAtlas,sx,sy,sw,sh,-dw/2,-dh,dw,dh);}
 ctx.restore();if(pose.damage)text(`−${pose.damage}`,p.x+15,p.y-8-pose.damageRise,16,'#ffc4c9','center');else text('X',p.x+15,p.y-12,13,'#e4e5f9','center');
 for(const shot of game.shots){ctx.save();ctx.shadowBlur=20;ctx.shadowColor='#ffe18b';rect(shot.x,shot.y,24,16,'#ffedac');text('2',shot.x+12,shot.y+13,14,'#443154','center');ctx.restore();}
 for(let i=0;i<2;i++){ctx.fillStyle=i<game.light?'#ffe18b':'#5e526d';ctx.beginPath();ctx.arc(p.x+7+i*16,p.y-25,5,0,Math.PI*2);ctx.fill();}
 if(p.swing>0){ctx.strokeStyle='#f3e9ff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(p.x+15,p.y+25,75,p.face>0?-1.1:2.04,p.face>0?1.1:4.24);ctx.stroke();}
 paintWorld(ctx,game.feel,'boss',reduced);ctx.restore();
 rect(0,0,1000,86,'#0d0e18df');text('X / 탐험가',28,26,13,'#c6dfe5');for(let i=0;i<CFG.playerHP;i++){
   const breaking=i===p.hp&&game.lastHit&&game.time-game.lastHit.time<.25;
   const rise=breaking&&!motionPreference.matches?(game.time-game.lastHit.time)*24:0;
   text(i<p.hp?'♥':'♡',28+i*23,50-rise,20,breaking?'#ffc4c9':i<p.hp?'#f0b7c6':'#8a8094');
 }const contact=game.feel.last('player');if(contact)paintEffect(ctx,'boss','lost',game.feel.now-contact.at,34+p.hp*23,46,1,reduced);
 text('빛을 가둔 파수꾼 · '+game.stage+'단계',972,26,13,'#d2b8ed','right');for(let i=0;i<CFG.bossHP;i++)rect(666+i*(306/CFG.bossHP),38,Math.max(2,306/CFG.bossHP-3),11,i<b.hp?'#bb90e7':'#32313e');text(`${b.hp} / ${CFG.bossHP}`,642,48,12,'#b6aec7','right');
 text(game.light===2?'● + ● = 2  ·  Q 준비!':'○ + ○ = 2  ·  회피 / 반격으로 충전',500,30,13,game.light===2?'#ffe28a':'#c7bbd7','center');
 let label=phaseLabel();text(label,500,77,15,game.phase==='recover'?'#c3f4bd':'#f0d7b7','center');if(game.state==='playing'){rect(320,92,360,3,'#40354c');rect(320,92,360*Math.max(0,game.timer/game.duration),3,game.phase==='recover'?'#b7e7ae':'#cfabed');}if(game.noticeT>0)text(game.notice,500,525,16,'#fff0d4','center');else text('A / D  이동     SPACE  점프     F  스윙     Q  합친 빛',500,535,12,'#9e94ac','center');
}
function phaseLabel(){if(game.state==='ready')return '성당의 마지막 문턱';if(game.state==='won')return '저주 해제 · 빛이 돌아옵니다';if(game.state==='lost')return '쓰러졌습니다 · 다시 도전하세요';if(game.phase==='intro')return '파수꾼: 빛은 나만 지키면 돼…';if(game.phase==='stagger')return game.stage+'단계 · 파수꾼이 비틀거린다';
 if(game.phase==='gap')return '연속 공격 · 다음 예고를 봐';
 if(game.pattern==='floor'&&game.phase==='warn')return '성당의 종 · 금이 간 바닥을 벗어나';
 if(game.pattern==='floor'&&game.phase==='attack')return '바닥 붕괴 · 온전한 칸에 서 있어';
 if(game.phase==='recover'&&game.shielded)return '그림자 부하에게 F · 보호막을 해제해';
 if(game.phase==='warn')return game.pattern==='wave'?'↑ 지면 충격파 예고 · Space 점프 준비':'▼ 천장 가시 예고 · 빗금 구역에서 좌우로 이동';if(game.phase==='attack')return game.pattern==='wave'?'↑ 충격파! 점프로 넘으세요':'▼ 가시 낙하! 경고 구역을 벗어나세요';if(game.phase==='recover')return `◇ 빈틈 ${Math.max(0,game.timer).toFixed(1)}초 · F 반격 / Q 합친 빛`;return '다음 공격 준비';}

return {draw,phaseLabel};
}
