import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {VideoProof,ORANGE_CELLS,BLUE_CELLS,COMMON,ORANGE_UNITS,BLUE_UNITS,ERASE_GROUPS,transferGrid} from '../logic/video-proof.mjs';
import {LearningFlow,LEARNING_GRID,COUNT_KEYS} from '../logic/learning.mjs';
import {CORNER_CELLS,RING_CELLS,countDigits,validateSolvedGrid} from '../logic/rules.mjs';
const sorted=xs=>xs.map(c=>c.join(',')).sort();
const build=f=>{for(const id of Object.keys(ORANGE_UNITS))f.act('proof-a',id);f.act('advance');for(const id of Object.keys(BLUE_UNITS))f.act('proof-b',id);f.act('advance');f.act('proof-digit',2);f.act('advance');};
test('video regions are disjoint units, 36/36/20 cells, and subtraction is exactly ring/corners on 1000 grids',()=>{
 assert.equal(new Set(sorted(ORANGE_CELLS)).size,36);assert.equal(new Set(sorted(BLUE_CELLS)).size,36);assert.equal(COMMON.length,20);
 assert.deepEqual(sorted(ORANGE_CELLS.filter(c=>!sorted(COMMON).includes(c.join(',')))),sorted(RING_CELLS));
 assert.deepEqual(sorted(BLUE_CELLS.filter(c=>!sorted(COMMON).includes(c.join(',')))),sorted(CORNER_CELLS));
 const data=JSON.parse(readFileSync(new URL('./grids.1000.json',import.meta.url)));for(const grid of data.grids??data){assert.deepEqual(Object.values(countDigits(grid,ORANGE_CELLS)),Array(9).fill(4));assert.deepEqual(Object.values(countDigits(grid,BLUE_CELLS)),Array(9).fill(4));}
});
test('one-sided removal breaks equality, paired same-coordinate removal restores it, groups leave 16 cells',()=>{
 const f=new VideoProof(LEARNING_GRID);build(f);const k=f.firstCell;
 assert.equal(f.act('proof-first-b',k).changed,false);f.act('proof-first-a',k);assert.equal(f.counts('a')[2],3);assert.equal(f.counts('b')[2],4);
 f.act('proof-first-b',k);assert.deepEqual(f.counts('a'),f.counts('b'));f.act('advance');
 for(const id of Object.keys(ERASE_GROUPS)){f.act('proof-remove',id);assert.deepEqual(f.counts('a'),f.counts('b'));assert.equal(f.act('proof-remove',id).changed,false);}
 assert.equal(f.weights('a').flat().reduce((a,b)=>a+b),16);assert.equal(f.weights('b').flat().reduce((a,b)=>a+b),16);
});
test('mandatory first proof, transfer, sum vs multiset and positions survive every saved stage without awarding answers',()=>{
 const f=new LearningFlow(null,false,true),same=()=>assert.deepEqual(new LearningFlow(f.snapshot(),false,true).snapshot(),f.snapshot());
 assert.equal(f.act('skip').changed,false);for(const n of [3,6,9]){f.act('select');f.act('digit',n);f.act('advance');same();}COUNT_KEYS.forEach(k=>f.act('mark',k));f.act('advance');f.act('predict',1);f.act('advance');
 assert.equal(f.view,'proof');assert.equal(f.act('proof-back').changed,false);same();
 for(const id of Object.keys(ORANGE_UNITS)){f.act('proof-a',id);same();}f.act('advance');for(const id of Object.keys(BLUE_UNITS)){f.act('proof-b',id);same();}f.act('advance');f.act('proof-digit',2);f.act('advance');
 const key=new VideoProof(LEARNING_GRID).firstCell;f.act('proof-first-a',key);same();f.act('proof-first-b',key);f.act('advance');
 for(const id of Object.keys(ERASE_GROUPS)){f.act('proof-remove',id);same();}f.act('advance');
 const transfer=transferGrid(LEARNING_GRID);assert.equal(validateSolvedGrid(transfer).ok,true);assert.notDeepEqual(transfer,LEARNING_GRID);f.act('proof-transfer',countDigits(transfer,RING_CELLS)[3]);f.act('advance');same();
 assert.equal(f.act('proof-sum','wrong').ok,false);f.act('proof-sum','counts');f.act('advance');f.act('proof-meaning','counts');f.act('advance');same();assert.equal(f.view,'main');assert.equal(f.data.lessonComplete,true);
 f.act('replay');assert.equal(f.act('skip').changed,true);assert.equal(f.view,'main');
});
