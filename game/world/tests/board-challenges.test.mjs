import test from 'node:test';import assert from 'node:assert/strict';
import grid from '../../minigames/data/power-grid-challenge.json' with {type:'json'};
import akari from '../../minigames/data/akari-challenge.json' with {type:'json'};
import practice from '../../minigames/data/akari-main.json' with {type:'json'};
import {evaluateGrid,enumerateGrid} from '../../minigames/power-grid.mjs';
import {evaluateAkari,enumerateAkari} from '../../minigames/akari.mjs';import {solveAkari} from '../../minigames/akari-solver.mjs';
import {gridCourse,akariCourse} from '../../minigames/board-courses.mjs';
import {BoardSession} from '../../minigames/board-session.mjs';import {gridAdapter} from '../../minigames/grid-ui.mjs';import {akariAdapter} from '../../minigames/akari-ui.mjs';
test('new grid validates all4096 sets against independent connectivity; unique budget18 solution for six facilities',()=>{
 assert.equal(grid.nodes.length,7);assert.equal(grid.edges.length,12);let minimum=Infinity,solutions=0;
 for(let mask=0;mask<4096;mask++){
  const edges=grid.edges.filter((_,i)=>mask&(1<<i)),groups=grid.nodes.map(n=>new Set([n.id]));let sets=groups;
  for(const e of edges){const a=sets.find(g=>g.has(e.a)),b=sets.find(g=>g.has(e.b));if(a!==b){sets=sets.filter(g=>g!==a&&g!==b);sets.push(new Set([...a,...b]));}}
  const cost=edges.reduce((n,e)=>n+e.cost,0),connected=sets.length===1;if(connected)minimum=Math.min(minimum,cost);
  const correct=connected&&cost<=grid.budget;solutions+=Number(correct);assert.equal(evaluateGrid(grid,edges.map(e=>e.id)).solved,correct);
 }
 assert.equal(minimum,18);assert.equal(solutions,1);assert.deepEqual(enumerateGrid(grid).solutions,[['AD','BE','CD','DE','DF','PA']]);
});
test('constraint solver agrees with exhaustive practice search and proves unique6x6 challenge with25white cells',()=>{
 assert.deepEqual(solveAkari(practice).solutions,enumerateAkari(practice).solutions);const result=solveAkari(akari);assert.equal(result.solutions.length,1);assert.equal(result.exhausted,true);assert.equal(result.whiteCells,25);assert.equal(result.solutions[0].length,8);
 const answer=result.solutions[0];assert.equal(evaluateAkari(akari,answer).solved,true);
 for(let i=0;i<answer.length;i++)assert.equal(evaluateAkari(akari,answer.filter((_,j)=>i!==j)).solved,false);
 for(let y=0;y<6;y++)for(let x=0;x<6;x++)if(Number.isInteger(akari.board[y][x])){const changed=structuredClone(akari);changed.board[y][x]='#';assert.equal(solveAkari(changed).solutions.length,2,'each remaining clue constrains alternatives');}
});
test('both board courses reject practice awards, mismatched puzzle, stale attempt and unverified real evidence',()=>{
 for(const[course,adapter,solve]of [[gridCourse,gridAdapter,p=>enumerateGrid(p).solutions[0]],[akariCourse,akariAdapter,p=>solveAkari(p).solutions[0].map(c=>c.join(','))]]){
  const c={stageId:'fixture',slotId:course.id,attemptId:'current'},pr=new BoardSession(course.practice,adapter,{...c,attemptId:'previous:practice:1'});pr.replace(solve(course.practice));pr.submit();const practiceResult=pr.close();
  const real=new BoardSession(course.challenge,adapter,{...c,attemptId:'current:challenge:2'});real.replace(solve(course.challenge));real.submit();const challengeResult=real.close();
  const result={...challengeResult,...c,course:{id:course.id,practiceResult,challengeResult}};
  assert.equal(course.validate(null,c,result),true);assert.equal(course.validate(null,c,practiceResult),false);
  assert.equal(course.validate(null,c,{...result,course:{...result.course,challengeResult:{...challengeResult,attemptId:'stale:challenge:2'}}}),false);
  assert.equal(course.validate(null,c,{...result,answerEvidence:{}}),false);
 }
});
