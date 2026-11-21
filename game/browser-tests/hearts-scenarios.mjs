// Seeded model playthroughs. The browser run supplies the time spent in the
// teaching UI. All travel, collisions, keys, gates and boss hits use production models.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {Campaign} from '../world/src/campaign.ts';
import {BossGame,CFG} from '../boss/model.mjs';
import {GYARU_RIDDLE,choiceMistakes,validateChoiceResult,CHOICE_VERSION} from '../minigames/choice.mjs';
import {TERRACE_QUESTIONS} from '../minigames/terrace-questions.mjs';
import {HORROR_QUESTIONS} from '../minigames/horror-questions.mjs';
import {GUIDES,createGuideSession,validateGuideResult} from '../minigames/guide-contract.mjs';
import {enumerateGrid} from '../minigames/power-grid.mjs';
import gp from '../minigames/data/power-grid.json' with {type:'json'};
import gc from '../minigames/data/power-grid-challenge.json' with {type:'json'};

const out='docs/evidence/cp18-r1';
const calibrationSource=process.env.XETOPIA_CALIBRATION??out+'/clean-shipped/report.json';
const calibration=JSON.parse(await readFile(calibrationSource,'utf8'));
const education=Object.fromEntries(calibration.guides.map(g=>[g.kind,Object.values(g.result.course.timing).reduce((a,b)=>a+b,0)/1000]));
assert.deepEqual(Object.keys(education).sort(),['akari','grid','sudoku']);
const correct={
  sudoku:{bridge:[{answer:2,work:{'9-total':3,'9-shown':1}},{answer:0,work:{}},{answer:3,work:{}}]},
  grid:{boards:{practice:enumerateGrid(gp).solutions[0],challenge:enumerateGrid(gc).solutions[0]}},
  akari:{boards:{practice:{bulbs:['0,1','0,3','2,4','3,0','4,1']},challenge:{bulbs:['0,2','0,4','1,0','2,3','2,5','3,1','3,4','5,3']}}},
};
function simulate(seed){
  const campaign=new Campaign(), depleted=Symbol('restart');
  let rng=seed,w=campaign.current,seconds=74,point='',waitingForBoss=0;
  const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/2**32;};
  const delay=()=>.3+random()*.3;
  const wrongs={},targets={},puzzleSaves={},learned=new Set(),hazards={},firstQuota={},log=[],times={};
  const empty={left:false,right:false,up:false,down:false,jump:false,attack:false};
  const frame=(input={})=>{seconds+=1/120;if(seconds>1800)throw Error('30분 관측 상한 · '+point);w.step(1/120,{...empty,...input});};
  const idle=duration=>{for(let n=Math.ceil(duration*120);n>0;n--)frame();};
  function until(predicate,input={},limit=3600){
    for(let n=0;n<limit;n++){frame(input);if(predicate())return;}
    throw Error(point+' · 입력 대기 초과 (x='+Math.round(w.player.x)+', y='+Math.round(w.player.y)+')');
  }
  function move(x){point=w.stageId+' 이동 '+x;const right=w.player.x<x;until(()=>right?w.player.x>=x:w.player.x<=x,right?{right:true}:{left:true});}
  function jump(input,support){point=w.stageId+' 발판 '+support;frame({...input,jump:true});until(()=>w.support===support,input,400);}
  function react(){idle(delay());}
  function award(slot,kind,puzzle){
    if(w.quiz[slot])return;
    point=w.stageId+' '+slot;react();assert(w.beginQuiz(slot),point);
    const id=w.stageId+'.'+slot,ctx={stageId:w.stageId,slotId:id,attemptId:id+'-'+w.hearts.restarts};
    const account=campaign.puzzleHearts(id,kind?'guide':'quiz');
    if(kind){
      if(!learned.has(id)){seconds+=education[kind];learned.add(id);}
      let result;
      const session=createGuideSession(kind,ctx,puzzleSaves[id],r=>{result=r;},()=>seconds*1000,()=>{
        wrongs[id]=1;puzzleSaves[id]=session.snapshot();account.wrong();
      });
      const send=raw=>session.update({privateContent:{[GUIDES[kind].key]:raw}});
      if(!wrongs[id]){
        const raw=structuredClone(correct[kind]);raw.phase='challenge';
        if(kind==='sudoku'){raw.bridge[2].answer=4;raw.bridgeChecked=[true,true,false];}
        else{raw.checked={challenge:false};if(kind==='grid')raw.boards.challenge=['PA'];else raw.boards.challenge.bulbs=['0,2'];}
        send(raw);seconds+=delay();if(kind==='sudoku')raw.bridgeChecked[2]=true;else raw.checked.challenge=true;send(raw);
      }
      send({...correct[kind],phase:GUIDES[kind].resultPhase});assert(session.resultVisible&&session.solved);
      seconds+=.8;session.finish();assert(validateGuideResult(kind,null,ctx,result));assert(w.finishQuiz(slot,true));
    }else{
      targets[id]??=random()<.5?1:2;wrongs[id]??=0;
      const attempt=choiceMistakes(puzzle,null,ctx.attemptId),options=puzzle.options.filter(o=>o.id!==puzzle.answer);
      while(wrongs[id]<targets[id]){seconds+=delay();assert.equal(attempt.submit(options[wrongs[id]].id),'wrong');wrongs[id]++;account.wrong();}
      seconds+=delay();assert.equal(attempt.submit(puzzle.answer),'solved');
      const result={...ctx,contractVersion:'XETO-10M-2.0',validatorVersion:CHOICE_VERSION,moduleId:'choice-quiz',puzzleId:puzzle.puzzleId,outcome:'solved',answerEvidence:{choice:puzzle.answer}};
      assert(validateChoiceResult(puzzle,ctx,result));seconds+=.7;assert(w.finishQuiz(slot,true));
    }
  }
  function takeHazards(cause,approach,quota=3){
    while(hazards[w.stageId]<quota){const old=hazards[w.stageId];approach();point=w.stageId+' '+cause;until(()=>hazards[w.stageId]>old,cause==='고드름'?{}:{right:true});}
  }
  function gyaru(){
    takeHazards('용암',()=>react(),firstQuota.gyaru);
    move(600);jump({right:true},'floor1b');move(848);move(724);jump({left:true},'floor1a');move(500);jump({},'stair');jump({left:true},'floor2');move(286);
    move(90);until(()=>w.lift.state==='top'&&w.support==='lift');move(386);award('riddle',null,GYARU_RIDDLE);
    move(846);until(()=>w.player.y===260,{up:true});
    if(hazards.gyaru<3){move(505);until(()=>hazards.gyaru>=3);move(810);}
    for(const x of [580,475,370,265]){move(x);react();for(let n=0;n<2;n++){frame({attack:true});idle(.39);}}
    move(100);assert(w.keys.key2);move(80);jump({},'upper-step1');jump({},'upper-step2');jump({right:true},'upper');until(()=>w.stone.x===672,{right:true});jump({right:true},'stone');jump({right:true},'ledge');move(812);award('math','sudoku');move(900);
  }
  function terrace(){
    const island=w.stageId==='island';
    if(island){
      takeHazards('물',()=>{move(290);until(()=>w.invincibleMs===0&&w.log.x>480&&w.log.dir===1);},firstQuota.island);
      move(330);until(()=>w.log.x<=345&&w.log.dir===1);move(365);until(()=>w.log.x>=500);
    }
    move(710);move(850);
    for(const y of [506,464,422]){frame({jump:true});until(()=>w.player.grounded&&Math.abs(w.player.y+40-y)<1);}
    frame({jump:true});move(818);until(()=>w.player.grounded&&w.floor===2);
    if(island&&hazards.island>=3){for(let i=0;i<360;i++)frame({left:true,attack:true});}
    else if(!island&&hazards.ice<firstQuota.ice){move(495);takeHazards('고드름',()=>{},firstQuota.ice);}
    move(336);award('first',null,TERRACE_QUESTIONS[w.stageId]);
    if(hazards[w.stageId]<3){move(island?514:495);until(()=>hazards[w.stageId]>=3);}
    move(174);move(90);
    for(const y of [338,296,254]){frame({jump:true});until(()=>w.player.grounded&&Math.abs(w.player.y+40-y)<1);}
    frame({jump:true});move(145);until(()=>w.player.grounded&&w.floor===3);
    move(351);award('second',island?'grid':'akari');until(()=>w.bridgeReady);
    if(!island)for(let i=0;i<355;i++)frame({right:true,attack:true});
    move(878);
  }
  function horror(){
    takeHazards('용암',()=>{move(110);until(()=>w.invincibleMs===0&&w.raft.x>245&&w.raft.dir===1);},firstQuota.horror);
    move(140);until(()=>w.raft.x<175&&w.raft.dir===1);move(230);until(()=>w.raft.x>=275);move(348);jump({right:true},'lift');move(460);jump({right:true},'raft2');until(()=>w.raft2.x>=590);move(738);
    move(850);jump({},'stair1');jump({},'stair2');jump({},'floor2');move(840);award('first',null,HORROR_QUESTIONS.first);
    move(636);jump({},'button');until(()=>w.bridge);move(190);until(()=>w.floor===3&&w.wind===null);move(234);
    if(hazards.horror<3){move(430);until(()=>hazards.horror>=3);move(240);}
    for(const x of [365,575]){move(x);react();for(let n=0;n<3;n++){frame({attack:true});idle(.39);}}
    move(866);until(()=>w.floor===4,{up:true});
    // Wait for each spike on retries, using its visible motion.
    for(const [i,x] of [[2,744],[1,672],[0,600]]){move(x+28);until(()=>{const a=w.elapsedMs/700-i*1.6;return Math.sin(a)<-.82&&Math.cos(a)<0;});move(x-32);}
    move(345);award('second',null,HORROR_QUESTIONS.second);
    move(190);until(()=>w.floor===5&&w.wind===null);move(880);
  }
  function boss(){
    const ctx=campaign.beginBoss();assert(ctx);const g=new BossGame(ctx);g.start();point='보스';let nextDecision=0;
    for(let t=0;t<120*180&&g.state==='playing';t++){
      if(g.time>=nextDecision){
        nextDecision=g.time+delay();g.keys.clear();
        const avoiding=g.pattern==='spikes'&&(g.phase==='warn'||g.phase==='attack'&&g.timer>.35),near=g.b.x-64;
        const safe=Array.from({length:42},(_,i)=>40+i*20).filter(x=>g.zones.every(z=>Math.abs(x+15-z)>65));
        const target=avoiding?safe.sort((a,b)=>Math.abs(a-near)-Math.abs(b-near))[0]:near;
        // Release directional keys when reaching the chosen point between decisions.
        waitingForBoss=target;if(g.p.x<target-2)g.keys.add('KeyD');else if(g.p.x>target+2)g.keys.add('KeyA');
        else if(g.phase==='recover'&&g.p.face<0)g.keys.add('KeyD');
        if(g.phase==='warn'&&g.pattern==='wave'&&g.timer<.55)g.jump();
        if(g.phase==='recover'&&g.p.face>0){if(g.light===2)g.fire();g.attack();}
      }
      g.step(1/120);if(g.keys.has('KeyD')&&g.p.x>=waitingForBoss||g.keys.has('KeyA')&&g.p.x<=waitingForBoss)g.keys.clear();
      seconds+=1/120;
    }
    assert(['won','lost'].includes(g.state),'보스 결판 시간 초과');
    const result={...ctx,moduleId:'seunghan-boss',config:CFG,configVersion:CFG.version,outcome:g.state==='won'?'victory':'defeat',bossHP:g.b.hp,playerHP:g.p.hp,activeMs:Math.round(g.time*1000)};
    assert(campaign.acceptBoss(result,{...ctx,b:g.b,p:g.p,state:g.state}));
    if(g.state==='lost'){assert(w.useExit()&&campaign.advance());}else seconds+=2;
  }
  let failure=null;
  try{
    for(const run of [gyaru,terrace,terrace,horror]){
      w=campaign.current;hazards[w.stageId]=0;firstQuota[w.stageId]=1+Math.floor(random()*3);const start=seconds;
      w.hearts.onEvent=e=>{if(e.name==='heart:lost'&&!['quiz','guide'].includes(e.site.cause))hazards[w.stageId]++;};
      w.hearts.onEmpty=(site,restart)=>{log.push({stage:w.stageId,site:site.id});seconds+=w.mode==='puzzle'?2.2:1.6;restart();throw depleted;};
      for(;;){try{run();break;}catch(e){if(e!==depleted)throw e;}}
      assert(w.useExit()&&campaign.advance(),w.stageId+' 출구');times[w.stageId]=seconds-start;
    }
    while(campaign.stage==='boss'&&seconds<1800)boss();
    assert.equal(campaign.stage,'ending','보스 관측 상한');
  }catch(e){failure=String(e.message??e);}
  const stats=campaign.snapshot().hearts;
  return {seed,ending:campaign.stage==='ending',seconds,stage:campaign.stage,point,failure,times,wrongs,targets,hazards,firstQuota,bossFailures:campaign.bossFailures,
    restarts:Object.fromEntries(Object.entries(stats).map(([id,v])=>[id,v.restarts])),restartSites:log};
}
const runs=Array.from({length:20},(_,i)=>simulate(1069+i*7919)),ended=runs.filter(r=>r.ending);
const distribution={},blocks={};
for(const r of runs){for(const [stage,n] of Object.entries(r.restarts)){distribution[stage]??={};distribution[stage][n]=(distribution[stage][n]??0)+1;}
  for(const e of r.restartSites){const key=e.stage+'/'+e.site;blocks[key]=(blocks[key]??0)+1;}
  if(r.failure){const key=r.stage+'/'+r.point;blocks[key]=(blocks[key]??0)+1;}}
const report={calibrationSource,method:'production model simulation with measured guide UI time; no human participants',education,runs,ended:ended.length,total:runs.length,rate:ended.length/runs.length,
  completedSeconds:ended.map(r=>r.seconds),distribution,blocks:Object.entries(blocks).sort((a,b)=>b[1]-a[1])};
await writeFile(out+'/scenarios.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({ended:report.ended,total:report.total,distribution,blocks:report.blocks.slice(0,6),failures:[...new Set(runs.map(r=>r.failure))]}));
