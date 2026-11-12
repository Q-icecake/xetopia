import test from 'node:test';
import assert from 'node:assert/strict';
import {SudokuBridge} from '../src/bridge.ts';
import {createGuideSession,validateGuideResult,GUIDES} from '../../minigames/guide-contract.mjs';
test('guide bridge rejects other attempts, duplicate and late callbacks and preserves cancelled snapshot',()=>{
 let done,context,open=true,finishes=[],returned=0,destroyed=0;
 const world={stageId:'ice',beginPuzzle:()=>open,finishPuzzle:s=>{finishes.push(s);return true;}};
 const bridge=new SudokuBridge(world,null,{},(_,c,d)=>{context=c;done=d;return {destroy(){destroyed++;},getSnapshot(){return {phase:'intro'};}};},()=>returned++,'ice.light_console',(p,c,r)=>validateGuideResult('akari',p,c,r));
 assert.equal(bridge.open(),true);
 let result,snapshot;const session=createGuideSession('akari',context,null,(r,s)=>{result=r;snapshot=s;});session.finish();
 done({...result,attemptId:'different'},snapshot);assert.equal(finishes.length,0);
 done(result,snapshot);done(result,snapshot);assert.deepEqual(finishes,[false]);assert.equal(returned,1);assert.equal(destroyed,1);
 bridge.open();const previous=done;bridge.destroy();previous(result,snapshot);assert.deepEqual(finishes,[false,false]);
});
