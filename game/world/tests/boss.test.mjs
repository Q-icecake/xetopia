import test from 'node:test';import assert from 'node:assert/strict';import {BossGame,CFG} from '../../boss/model.mjs';import {Campaign} from '../src/campaign.ts';
test('boss reset, damage, invulnerability, cooldown and repeated-failure help preserve approved values',()=>{
  const g=new BossGame();g.start();assert.equal(g.b.hp,30);assert.equal(g.p.hp,4);g.hurt();g.hurt();assert.equal(g.p.hp,3);for(const hp of [2,1,0]){g.p.inv=0;g.hurt();assert.equal(g.p.hp,hp);}assert.equal(g.state,'lost');assert.equal(g.failures,1);g.start();assert.equal(g.b.hp,30);assert.equal(g.p.hp,4);assert.equal(CFG.recovery,2);assert.equal(CFG.cooldown,.32);assert.equal(CFG.swing,.24);
  const helped=new BossGame({failures:2});assert.equal(helped.help,true);assert.equal(helped.warning,1.6);helped.start();helped.hurt();assert.equal(helped.p.hp,3);assert.equal(helped.b.hp,30);
});
test('one swing damages at most once and only during recovery; new swings require cooldown',()=>{
  const g=new BossGame();g.start();g.p.x=690;g.attack();for(let i=0;i<29;i++)g.step(1/120);assert.equal(g.b.hp,30);g.enter('recover');g.p.cool=0;g.attack();for(let i=0;i<29;i++)g.step(1/120);assert.equal(g.b.hp,29);g.attack();g.step(1/120);assert.equal(g.b.hp,29);for(let i=0;i<12;i++)g.step(1/120);g.attack();g.step(1/120);assert.equal(g.b.hp,28);
});
function fight(useMath=false){
 const g=new BossGame();g.start();let hits=0,lastHP=30,minX=760,maxX=0;
 for(let i=0;i<120*160&&g.state==='playing';i++){
  g.keys.clear();minX=Math.min(minX,g.b.x);maxX=Math.max(maxX,g.b.x);
  const avoiding=g.pattern==='spikes'&&(g.phase==='warn'||g.phase==='attack'&&g.timer>.35);
  const near=g.b.x-64;
  const candidates=Array.from({length:42},(_,j)=>40+j*20).filter(x=>g.zones.every(z=>Math.abs(x+15-z)>65));
  const target=avoiding?candidates.sort((a,b)=>Math.abs(a-near)-Math.abs(b-near))[0]:near;
  if(g.p.x<target-2)g.keys.add('KeyD');else if(g.p.x>target+2)g.keys.add('KeyA');else if(g.phase==='recover'&&g.p.face<0)g.keys.add('KeyD');
  if(g.phase==='warn'&&g.pattern==='wave'&&g.timer<.35&&g.p.y>=422)g.jump();
  if(g.phase==='recover'&&g.p.face>0){if(useMath&&g.light===2)g.fire();g.attack();}
  g.step(1/120);if(g.b.hp!==lastHP){hits++;lastHP=g.b.hp;}
 }
 return {g,hits,minX,maxX};
}
test('moving boss remains winnable from start with only movement, jumps and separate swings',()=>{
 const {g,hits,minX,maxX}=fight();assert.equal(g.state,'won');assert.equal(hits,30);assert(g.p.hp>0);assert(maxX-minX>100);assert.equal(g.hazards.length,0);
});
test('math weapon consumes two real charges, deals two only in recovery, and clears after one collision',()=>{
 const g=new BossGame();g.start();g.p.x=640;g.fire();assert.equal(g.light,0);assert.equal(g.fire(),false);for(let i=0;i<90;i++)g.step(1/120);assert.equal(g.b.hp,30);assert.equal(g.shots.length,0);
 g.enter('recover');g.charge();assert.equal(g.light,2);g.fire();for(let i=0;i<60;i++)g.step(1/120);assert.equal(g.b.hp,28);assert.equal(g.mathHits,1);assert.equal(g.shots.length,0);
 const {g:played}=fight(true);assert.equal(played.state,'won');assert(played.mathHits>0);assert(played.shotsFired>0);assert.equal(played.shots.length,0);
});
test('second phase adds a third visible spike zone while preserving warning and two-second opening',()=>{
 const g=new BossGame();g.start();g.cycle=1;g.enter('warn');assert.equal(g.zones.length,2);g.b.hp=15;g.enter('warn');assert.equal(g.zones.length,3);assert.equal(g.timer,1.2);g.enter('attack');assert.equal(g.hazards.length,3);g.enter('recover');assert.equal(g.timer,2);
});
test('boss result needs both puzzle gates, current identity and actual runtime outcome; retry retains map progress',()=>{
  const c=new Campaign();c.stage='horror';assert.equal(c.advance(),false);c.horror.quiz={first:true,second:true};c.horror.keys={key1:true,key2:true};c.horror.completed=true;c.horror.mode='finished';assert(c.advance());const ctx=c.beginBoss();assert(ctx);assert.equal(c.beginBoss(),null);
  const g=new BossGame();g.start();const r={moduleId:'seunghan-boss',configVersion:CFG.version,config:CFG,...ctx,outcome:'victory',bossHP:0,playerHP:4,activeMs:1};
  assert.equal(c.acceptBoss(r,{...ctx,state:'playing',p:g.p,b:g.b}),false);for(let i=0;i<4;i++){g.p.inv=0;g.hurt();}const loss={...r,outcome:'defeat',bossHP:30,playerHP:0};assert(c.acceptBoss(loss,{...ctx,state:g.state,p:g.p,b:g.b}));assert.equal(c.bossFailures,1);assert(c.horror.quiz.first&&c.horror.quiz.second);assert.equal(c.stage,'horror');assert.equal(c.acceptBoss(loss,{...ctx,state:'lost',p:g.p,b:g.b}),false);
  c.horror.useExit();assert(c.advance());const retry=c.beginBoss();assert.notEqual(ctx.attemptId,retry.attemptId);assert.equal(retry.failures,1);assert.equal(c.acceptBoss(r,{...ctx,state:'won',p:{hp:4},b:{hp:0}}),false);c.cancelBoss();assert.equal(c.bossFailures,1);assert.equal(c.bossResults.length,1);
});
