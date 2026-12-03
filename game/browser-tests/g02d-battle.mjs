import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFile} from 'node:fs/promises';
import {bossInput} from './g02d-bot.mjs';

export async function battle(page,{outputDir:out}){
  // One swing and at most one charged shot per opening. No time scaling or state writes.
  const read=()=>page.evaluate(()=>window.xetopiaInspect());
  const log=[],frames={},pending=[],started=Date.now();
  let direction=0,wasRecover=false,usedF=false,usedQ=false,minHP=4,highestMathHits=0;
  const steer=async next=>{
    if(next===direction)return;
    if(direction)await page.keyboard.up(direction>0?'d':'a');
    if(next)await page.keyboard.down(next>0?'d':'a');
    direction=next;
  };
  function strip(name,n=3){
    if(frames[name])return;
    frames[name]=[];
    pending.push((async()=>{
      for(let i=0;i<n;i++){
        if(i)await page.waitForTimeout(75);
        const b=(await read()).boss;
        if(!b)break;
        const {time,phase,pattern,timer,stage,minions,shielded}=b;
        frames[name].push({time,phase,pattern,timer,stage,hp:b.b.hp,playerHP:b.p.hp,minions:minions?.length,shielded});
        await page.screenshot({path:join(out,name+'-'+i+'.png')});
      }
    })());
  }
  const entry=(await read()).boss;assert.equal(entry.b.hp,30);assert.equal(entry.p.hp,4);
  let last='',lastThreshold=1;
  try{
    for(;;){
      assert(Date.now()-started<180000,'battle timeout');
      const s=await read(),b=s.boss;
      if(s.campaign.stage==='ending')break;
      assert(b&&b.state!=='lost','bot lost the fight');
      minHP=Math.min(minHP,b.p.hp);highestMathHits=Math.max(highestMathHits,b.mathHits);
      const stage=b.b.hp>20?1:b.b.hp>10?2:3;
      const state=[stage,b.phase,b.pattern,b.b.hp,b.p.hp,b.minions?.length,b.comboPart].join('/');
      if(state!==last){log.push({time:b.time,hp:b.b.hp,playerHP:b.p.hp,stage,phase:b.phase,pattern:b.pattern,
        minions:b.minions?.length,shielded:b.shielded,light:b.light,comboPart:b.comboPart});last=state;}
      if(stage!==lastThreshold){strip('summon-'+stage);lastThreshold=stage;}
      if(b.phase==='warn')strip('phase-'+stage);
      if(b.pattern==='floor'&&b.phase==='attack')strip('floor-down');
      if(b.comboPart===1&&b.phase==='warn')strip('combo-next');
      if(b.state==='won'){await steer(0);strip('victory',1);await page.waitForTimeout(100);continue;}
      const input=bossInput(b);
      if(b.phase==='recover'&&!wasRecover){usedF=false;usedQ=false;}
      wasRecover=b.phase==='recover';
      await steer(input.walk);
      if(input.jump)await page.keyboard.press('Space');
      if(input.swing&&(b.minions?.length||!usedF)){
        await page.keyboard.press('f');if(!b.minions?.length)usedF=true;
      }
      if(input.shoot&&!usedQ){await page.keyboard.press('q');usedQ=true;}
      await page.waitForTimeout(28);
    }
  }finally{await steer(0);await Promise.all(pending);await writeFile(join(out,'battle-frames.json'),JSON.stringify({log,frames},null,2)+'\n');}
  const end=await read(),wins=end.campaign.bossResults.filter(r=>r.outcome==='victory');
  assert.equal(wins.length,1);const result=wins[0];
  assert.equal(result.bossHP,0);assert(result.playerHP>0);assert.equal(end.campaign.bossFailures,0);
  assert(end.world.curseLifted);assert(highestMathHits>0);
  assert(await page.getByRole('heading',{name:'수식 세계의 균형이 회복되었습니다!'}).isVisible());
  if(entry.stage!==undefined){
    for(const name of ['phase-1','phase-2','phase-3','summon-2','summon-3','floor-down','combo-next'])assert(frames[name]?.length,name);
    for(const stage of [2,3])assert(log.some(b=>b.stage===stage&&b.minions===2&&b.shielded));
  }
  await page.screenshot({path:join(out,'ending.png')});
  const wallMs=Date.now()-started;
  await page.locator('#explore').click();
  await page.waitForFunction(old=>{const c=window.xetopiaInspect?.().campaign;return c&&c.runId!==old&&c.stage==='gyaru';},end.campaign.runId);
  const fresh=(await read()).campaign;
  assert.equal(fresh.bossResults.length,0);assert.equal(fresh.bossFailures,0);
  return {status:'passed',activeMs:result.activeMs,wallMs,newGameStage:fresh.stage,entryHP:entry.p.hp,remainingHP:result.playerHP,
    mathHits:highestMathHits,minHP,stage:end.campaign.stage,solved:[end.campaign.gyaru,end.campaign.island,end.campaign.ice,end.campaign.horror].map(w=>w.solvedCount),
    victoryCount:wins.length,attemptId:result.attemptId};
}
