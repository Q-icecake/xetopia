import test from 'node:test';
import assert from 'node:assert/strict';
import {createGuideSession,guideReturnTimer,GUIDES,validateGuideResult} from '../../minigames/guide-contract.mjs';
import {enumerateGrid} from '../../minigames/power-grid.mjs';
import practice from '../../minigames/data/power-grid.json' with {type:'json'};
import challenge from '../../minigames/data/power-grid-challenge.json' with {type:'json'};
import {Campaign} from '../src/campaign.ts';

const answers={
  sudoku:{bridge:[{answer:2,work:{'9-total':3,'9-shown':1}},{answer:0,work:{}},{answer:3,work:{}}]},
  grid:{boards:{practice:enumerateGrid(practice).solutions[0],challenge:enumerateGrid(challenge).solutions[0]}},
  akari:{boards:{practice:{bulbs:['0,1','0,3','2,4','3,0','4,1']},challenge:{bulbs:['0,2','0,4','1,0','2,3','2,5','3,1','3,4','5,3']}}},
};
for(const kind of Object.keys(answers)){
  test(kind+' only charges a new checked challenge board, including after restore',()=>{
    const c=new Campaign(),w=c.current;w.mode='puzzle';
    const ctx={stageId:w.stageId,slotId:'test.'+kind,attemptId:'a'},account=c.puzzleHearts(ctx.slotId,'guide');
    let s=createGuideSession(kind,ctx,null,()=>{},()=>0,account.wrong);
    const raw=structuredClone(answers[kind]);
    const send=(phase,checked,n)=>{
      raw.phase=phase;raw.checked={practice:checked,challenge:checked};raw.bridgeChecked=[true,true,checked];
      if(kind==='sudoku')raw.bridge[2].answer=n;
      if(kind==='grid')raw.boards.challenge=['bad-'+n];
      if(kind==='akari')raw.boards.challenge.bulbs=['0,'+n];
      s.update({privateContent:{[GUIDES[kind].key]:raw}});
    };
    send('practice',false,1);send('practice',true,1);assert.equal(w.player.hp,4);
    for(const n of [1,2,4]){
      send('challenge',false,n);const hp=w.player.hp;send('challenge',true,n);assert.equal(w.player.hp,hp-1);
      send('challenge',true,n);send('challenge',false,n);send('challenge',true,n);assert.equal(w.player.hp,hp-1);
    }
    assert.equal(account.read().failures,account.read().hintAfter);const saved=s.snapshot();s.destroy();
    s=createGuideSession(kind,{...ctx,attemptId:'b'},saved,()=>{},()=>0,account.wrong);
    send('challenge',false,1);send('challenge',true,1);assert.equal(w.player.hp,1);
    assert.deepEqual(s.snapshot().widget.privateContent[GUIDES[kind].key],raw);
  });
  test(kind+' returns only from a verified result, automatic at 800 ms or immediately by button',()=>{
    for(const manual of [false,true]){
      const ctx={stageId:'map',slotId:kind,attemptId:'test'},results=[];
      const s=createGuideSession(kind,ctx,null,r=>results.push(r),()=>0);
      let pending=null;const timer=guideReturnTimer(s,(fn,ms)=>{assert.equal(ms,800);pending=fn;return 1;},()=>{pending=null;});
      const update=raw=>{s.update({privateContent:{[GUIDES[kind].key]:raw}});timer.refresh();};
      update({phase:GUIDES[kind].resultPhase,challengeSolved:true});assert.equal(pending,null);
      update({...answers[kind],phase:'challenge'});assert.equal(pending,null);
      update({...answers[kind],phase:GUIDES[kind].resultPhase});assert(pending);assert.equal(results.length,0);
      if(manual){timer.stop();s.finish();assert.equal(pending,null);}else pending();
      assert.equal(s.finish(),false);assert.equal(results.length,1);assert(validateGuideResult(kind,null,ctx,results[0]));
      assert(!validateGuideResult(kind,null,ctx,{...results[0],answerEvidence:{practice:true,challenge:true}}));
    }
  });
}
