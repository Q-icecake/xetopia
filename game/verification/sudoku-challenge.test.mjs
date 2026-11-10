import test from 'node:test';import assert from 'node:assert/strict';
import {SUDOKU_CHALLENGE as p,validateChallengePuzzle,evaluateSudokuChallenge,sudokuChallengeAdapter} from '../minigames/sudoku-challenge.mjs';
import {SudokuSession} from '../logic/session.mjs';import {BoardSession} from '../minigames/board-session.mjs';import {sudokuCourse} from '../minigames/sudoku-course.mjs';
test('independent challenge computes total, hidden zero and combined count above four, with one solution among 225 answer vectors',()=>{
 const v=validateChallengePuzzle(p);assert.deepEqual(v.expected,{'total-nine':2,'remaining-two':0,'remaining-one-three':5});let solutions=0;
 for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)for(let c=0;c<=8;c++)if(evaluateSudokuChallenge(p,[`total-nine:${a}`,`remaining-two:${b}`,`remaining-one-three:${c}`]).solved)solutions++;
 assert.equal(solutions,1);assert.equal(evaluateSudokuChallenge(p,['total-nine:2','remaining-one-three:5']).solved,false);
 for(const invalid of [null,['total-nine:2','total-nine:2'],['remaining-two:0.0'],['remaining-two:5'],['unknown:0']])assert.equal(evaluateSudokuChallenge(p,invalid).ok,false);
 assert.equal(validateChallengePuzzle({...p,revealed:[[0,0]]}).ok,false);
});
test('device validator rejects practice-only, stale challenge, wrong device and wrong real answer',()=>{
 const c={stageId:'gyaru',slotId:'gyaru.math',attemptId:'real'},pc={...c,attemptId:'old:practice:1'},cc={...c,attemptId:'real:challenge:2'};
 const practice=new SudokuSession(sudokuCourse.practice,pc);practice.interact('skip');for(const[d,n]of Object.entries(sudokuCourse.practice.expectedCounts))practice.choose(d,n);practice.submit();const pr=practice.complete();
 const real=new BoardSession(p,sudokuChallengeAdapter,cc);real.replace(['total-nine:2','remaining-two:0','remaining-one-three:5']);real.submit();const cr=real.close();
 const result={...cr,...c,course:{id:sudokuCourse.id,practiceResult:pr,challengeResult:cr}};
 assert.equal(sudokuCourse.validate(null,c,result),true);assert.equal(sudokuCourse.validate(null,c,pr),false);
 for(const patch of [{slotId:'other'},{puzzleId:pr.puzzleId},{answerEvidence:{counts:{}}},{course:{...result.course,practiceResult:null}},{course:{...result.course,challengeResult:{...cr,attemptId:'old:challenge:2'}}}])assert.equal(sudokuCourse.validate(null,c,{...result,...patch}),false);
});
