import test from 'node:test';
import assert from 'node:assert/strict';
import { GYARU_RIDDLE as p, evaluateChoice, validateChoiceResult } from '../../minigames/choice.mjs';
test('riddle has one accepted option; blank, unknown and wrong answers stay unsolved',()=>{
  assert.equal(p.options.filter(o=>evaluateChoice(p,o.id).solved).length,1);
  for(const id of [null,undefined,'','missing','crown','crab','chestnut'])assert.equal(evaluateChoice(p,id).solved,false);
  assert.equal(evaluateChoice({...p,answer:'missing'},'missing').solved,false);
});
test('riddle host revalidates answer, protocol and every attempt identity',()=>{
  const ctx={stageId:'gyaru',slotId:'gyaru.nonsense',attemptId:'attempt-a'};
  const result={...ctx,contractVersion:'XETO-10M-2.0',moduleId:'choice-quiz',validatorVersion:'choice/1',puzzleId:p.puzzleId,outcome:'solved',answerEvidence:{choice:'king-kong'}};
  assert(validateChoiceResult(p,ctx,result));
  for(const key of ['contractVersion','moduleId','validatorVersion','puzzleId','stageId','slotId','attemptId','outcome'])assert.equal(validateChoiceResult(p,ctx,{...result,[key]:'other'}),false,key);
  assert.equal(validateChoiceResult(p,ctx,{...result,answerEvidence:{choice:'crown'}}),false);
  assert.equal(validateChoiceResult(p,ctx,{...result,answerEvidence:undefined}),false);
  assert(validateChoiceResult(p,ctx,{...result,outcome:'cancelled',answerEvidence:{choice:'crown'}}));
});
