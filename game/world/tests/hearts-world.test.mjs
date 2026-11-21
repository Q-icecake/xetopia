import test from 'node:test';
import assert from 'node:assert/strict';
import {Campaign} from '../src/campaign.ts';
import {HEART_EVENTS, HINT_AFTER, MAX_HEARTS} from '../src/hearts.ts';
import {HazardWarning} from '../src/guidance.ts';
import {choiceMistakes,GYARU_RIDDLE,validateChoiceResult} from '../../minigames/choice.mjs';
import {BossGame,CFG} from '../../boss/model.mjs';
import {validateBossResult} from '../../boss/runtime.mjs';

for(const stage of ['gyaru','island','ice','horror'])test(stage+' restarts only the route and keeps every earned device',()=>{
  const c=new Campaign();c.stage=stage;const w=c.current,other=c.snapshot(),start=w.snapshot();
  assert.equal(w.player.hp,4);
  for(const key of Object.keys(w.quiz))w.quiz[key]=true;
  if(stage==='horror'){w.bridge=true;w.buttonMs=3000;}
  if('bridgeMs' in w)w.bridgeMs=600;
  w.keys={key1:true,key2:true};w.enemies[0].hp=0;w.safe.x+=100;w.player.x+=200;
  const effects=[];w.hearts.onEvent=e=>effects.push(e.name);
  for(const hp of [3,2,1,4]){
    w.invincibleMs=0;w.damage(1,false,'enemy','enemy-1');
    assert.equal(w.player.hp,hp);assert.equal(w.invincibleMs,1000);
    w.damage(1,false,'enemy','enemy-1');assert.equal(w.player.hp,hp);
  }
  assert.deepEqual(w.player,start.player);assert.deepEqual(w.enemies,start.enemies);
  assert.deepEqual(w.safe,start.safe);assert.deepEqual(w.keys,start.keys);
  assert(Object.values(w.quiz).every(Boolean));assert.equal(w.useExit(),false);
  if(stage==='horror')assert(w.bridge);
  if('bridgeMs' in w)assert(w.bridgeReady&&w.pathLit&&w.gateOpen&&Object.values(w.opened).every(Boolean));
  const snapshot=c.snapshot();assert.equal(snapshot.hearts[stage].restarts,1);
  for(const id of Object.keys(snapshot.hearts).filter(id=>id!==stage))assert.deepEqual(other[id],snapshot[id]);
  assert.deepEqual(effects,[...Array(4).fill(HEART_EVENTS.lost),HEART_EVENTS.restart]);
});

test('real bat and ghost collisions cost one heart and respect one second of protection',()=>{
  for(const id of ['bat','ghost']){
    const w=new Campaign().horror,enemy=w.enemies.find(e=>e.id===id);
    w.floor=3;Object.assign(w.player,{x:enemy.x,y:298});
    const idle={left:false,right:false,jump:false,up:false,down:false,attack:false};
    w.step(.01,idle);assert.equal(w.player.hp,3);assert.equal(w.hearts.failures[id].cause,id);
    for(let i=0;i<19;i++)w.step(.05,idle);assert.equal(w.player.hp,3);assert(w.invincibleMs>0);
  }
});

test('out-of-bounds fall reports the cause synchronously in all world models',()=>{
  const c=new Campaign();
  for(const map of [c.gyaru,c.island,c.ice,c.horror]){
    let event;map.hearts.onEvent=e=>{event=e;};
    map.player.y=625;
    map.step(1/120,{left:false,right:false,up:false,down:false,jump:false,attack:false});
    assert.equal(event.site.cause,'fall');assert.equal(event.text,'낙하 −1');
    assert.equal(event.hp,3);assert.equal(map.player.y,map.safe.y);
  }
});

test('choice charges only a new selected wrong answer, clears marks on close, keeps cumulative hint',()=>{
  const c=new Campaign(),w=c.current;w.player.x=386;w.player.y=368;w.keys.key1=true;
  assert(w.beginQuiz('riddle'));const account=c.puzzleHearts('gyaru.nonsense','quiz');
  const round=choiceMistakes(GYARU_RIDDLE,{version:1},'a');
  for(const [id,expected] of [[null,'empty'],['crown','wrong'],['crown','repeat'],['crab','wrong']]){
    const actual=round.submit(id);assert.equal(actual,expected);if(actual==='wrong')account.wrong();
  }
  assert.equal(w.player.hp,2);
  const saved={attemptId:'a',wrongChoices:[...round.wrong]};
  assert.equal(choiceMistakes(GYARU_RIDDLE,saved,'a').submit('crown'),'repeat');
  assert.equal(choiceMistakes(GYARU_RIDDLE,saved,'b').submit('crown'),'wrong');
  assert.equal(account.wrong().failures,HINT_AFTER);assert.equal(w.player.hp,1);
  assert.equal(round.submit('king-kong'),'solved');assert(w.finishQuiz('riddle',true));
  assert.equal(w.player.hp,2);assert.equal(w.finishQuiz('riddle',true),false);
  w.hearts.reward(w.player);w.hearts.reward(w.player);w.hearts.reward(w.player);assert.equal(w.player.hp,MAX_HEARTS);
  assert.equal(validateChoiceResult(GYARU_RIDDLE,{}, {outcome:'solved',answerEvidence:{choice:'crab'}}),false);
});

test('third hazard approach and third map restart retain location counts, fresh campaign clears them',()=>{
  const c=new Campaign(),w=c.current,marker={hidden:true,style:{},dataset:{}},warning=new HazardWarning(marker);
  for(let cycle=0;cycle<3;cycle++)for(let i=0;i<4;i++){w.invincibleMs=0;w.damage(1,false,'lava','lava',{x:640,y:550,w:80,h:28});}
  const stats=c.snapshot().hearts.gyaru;
  assert.equal(stats.restarts,3);assert.equal(stats.lastWorst.count,4);assert.equal(stats.failures.lava.count,12);
  warning.update(w,false);assert(marker.hidden);w.player.x=575;warning.update(w,false);assert(!marker.hidden);assert.equal(marker.dataset.site,'lava');
  assert.equal(w.player.hp,4);assert.equal(w.useExit(),false);assert.deepEqual(new Campaign().snapshot().hearts.gyaru.failures,{});
});

test('boss fourth hit defeats, actual gate retry keeps assistance and rejects obsolete config',()=>{
  const c=new Campaign();c.stage='horror';const h=c.horror;
  Object.assign(h,{floor:5,keys:{key1:true,key2:true},quiz:{first:true,second:true}});Object.assign(h.player,{x:884,y:78});
  for(let attempt=0;attempt<3;attempt++){
    assert(h.useExit()&&c.advance());const context=c.beginBoss(),g=new BossGame(context);g.start();
    assert.equal(g.help,attempt>=2);assert.equal(g.b.hp,30);
    for(let i=0;i<4;i++){g.p.inv=0;g.hurt();assert.equal(g.p.hp,3-i);assert.equal(g.state,i===3?'lost':'playing');}
    const result={...context,moduleId:'seunghan-boss',configVersion:CFG.version,config:CFG,outcome:'defeat',playerHP:0,bossHP:30};
    assert(!validateBossResult(context,{...result,config:{...CFG,bossDamage:4,playerHP:8}}));
    assert(c.acceptBoss(result,{...context,b:g.b,p:g.p,state:g.state}));assert.equal(h.floor,5);assert.equal(h.player.hp,4);assert.equal(h.hearts.restarts,0);
  }
});
