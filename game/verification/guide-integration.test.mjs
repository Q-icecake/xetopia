import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createGuideSession,createGuideDocument,GUIDES,validateGuideResult,verifyGuideAnswer,sudokuGuideExpected} from '../minigames/guide-contract.mjs';
import {enumerateGrid} from '../minigames/power-grid.mjs';
import definition from '../minigames/guides/sudoku-definition.json' with {type:'json'};
import gp from '../minigames/data/power-grid.json' with {type:'json'};
import gc from '../minigames/data/power-grid-challenge.json' with {type:'json'};
const context={stageId:'test',slotId:'device',attemptId:'attempt-1'};
export const correct={
 sudoku:{v:3,phase:'challenge-result',bridge:[{answer:2,work:{'9-total':3,'9-shown':1}},{answer:0,work:{}},{answer:3,work:{}}]},
 grid:{v:1,phase:'result',boards:{practice:enumerateGrid(gp).solutions[0],challenge:enumerateGrid(gc).solutions[0]}},
 akari:{v:1,phase:'result',boards:{practice:{bulbs:['0,1','0,3','2,4','3,0','4,1']},challenge:{bulbs:['0,2','0,4','1,0','2,3','2,5','3,1','3,4','5,3']}}},
};
const widget=(kind,raw)=>({modelContent:{solved:true,challengeSolved:true},privateContent:{[GUIDES[kind].key]:raw}});
test('both approved Sudoku HTML files match their recorded byte counts and SHA-256',async()=>{
 const dir='game/minigames/guides/';
 const provenance=JSON.parse(await readFile(dir+'provenance.json','utf8'));
 for(const name of ['sudoku/guide-fragment.html','sudoku/run-latest.html']){
   const bytes=await readFile(dir+name),source=provenance.files.find(row=>row.copy===name);
   assert.equal(bytes.length,source.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),source.sha256);
 }
});
for(const kind of Object.keys(GUIDES))test(`${kind}: hosted page preserves the standalone shell and fragment bytes`,async()=>{
 const fragment=await readFile(`game/minigames/guides/${kind}/guide-fragment.html`,'utf8');
 const page=await readFile(`game/minigames/guides/${kind}/run-latest.html`,'utf8');
 const css=kind==='sudoku'?await readFile('game/minigames/guide-fixes.css','utf8'):'';
 const hosted=createGuideDocument(page,fragment,css);
 const tag='<style data-sudoku-coach>'+css+'</style>';
 assert.equal(hosted.split('<style data-sudoku-coach>').length-1,kind==='sudoku'?1:0);
 const shell=css?hosted.replace(tag,''):hosted;
 assert.ok(!css||hosted.indexOf(tag)>0&&hosted.indexOf(tag)<hosted.indexOf('</head>'));
 const previous={sudoku:'8eb86953567f6b716fcea84f872193343ef527e6784318032ab15b8072b0a2cf',
   grid:'5874029a417f793b3e71bfa0df48d1687f3b82cd9d467d0fefc04607f9931c9c',
   akari:'5af6cace0321164f50bbfc90262e1ea271aafc74ae63b0664e050da581a3cea7'};
 assert.equal(createHash('sha256').update(shell).digest('hex'),previous[kind]);
 const withoutAdapter=s=>s.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,'').replace(/<script>(?:\/\/ Portable local adapter\.|window.openai=frameElement)[\s\S]*?<\/script>/,'');
 assert.ok(withoutAdapter(shell)===withoutAdapter(page));
 assert.equal(hosted.slice(hosted.indexOf(fragment),hosted.indexOf(fragment)+fragment.length),fragment);
 assert(!hosted.slice(0,hosted.indexOf(fragment)).includes('localStorage'));assert(hosted.includes('window.openai=frameElement.__xetoGuideAPI'));
 assert.throws(()=>createGuideDocument(page,'missing fragment'));
 assert.throws(()=>createGuideDocument(page.replace('// Portable local adapter.','// Changed adapter.'),fragment));
});
for(const kind of Object.keys(GUIDES)){
 test(`${kind}: correct practice and challenge independently unlock once, context/attempt/module tampering rejected`,()=>{
  const results=[],s=createGuideSession(kind,context,null,(...args)=>results.push(args));s.update(widget(kind,correct[kind]));
  assert.equal(s.solved,true);assert.equal(s.resultVisible,true);assert.equal(s.finish(),true);assert.equal(s.finish(),false);
  const result=results[0][0];assert.equal(result.outcome,'solved');assert.equal(results.length,1);assert.equal(validateGuideResult(kind,null,context,result),true);
  for(const key of ['stageId','slotId','attemptId','moduleId','validatorVersion','puzzleId'])assert.equal(validateGuideResult(kind,null,context,{...result,[key]:'forged'}),false,key);
  assert.equal(validateGuideResult(kind,null,{...context,attemptId:'later'},result),false);
 });
 test(`${kind}: empty, wrong, forged solved/result screen, intro/help flags cannot award`,()=>{
  for(const raw of [null,{phase:'result',solved:true,practiceSolved:true,challengeSolved:true,introSeen:true},{...correct[kind],bridge:[],boards:{practice:[],challenge:[]}}]){
   let result;const s=createGuideSession(kind,context,null,r=>result=r);s.update(widget(kind,raw));assert.equal(s.solved,false);s.finish();assert.equal(result.outcome,'cancelled');
  }
  const raw=structuredClone(correct[kind]);if(kind==='sudoku')raw.bridge[2].answer=4;else if(kind==='grid')raw.boards.challenge=['PA'];else raw.boards.challenge.bulbs=['0,2'];
  let result;const s=createGuideSession(kind,context,null,r=>result=r);s.update(widget(kind,raw));assert.equal(s.solved,false);s.finish();assert.equal(result.outcome,'cancelled');
  const forged={...result,outcome:'solved',answerEvidence:{practice:true,challenge:true}};assert.equal(validateGuideResult(kind,null,context,forged),false);
 });
 test(`${kind}: close/resume defensively preserves state; incompatible save and destroy cannot award`,()=>{
  let count=0,now=0;const s=createGuideSession(kind,context,null,()=>count++,()=>now);s.update(widget(kind,correct[kind]));now=200;
  const saved=s.snapshot(),copy=s.snapshot();copy.widget.privateContent[GUIDES[kind].key].phase='intro';assert.notDeepEqual(s.snapshot(),copy);
  s.destroy();assert.equal(s.finish(),false);assert.equal(s.update(widget(kind,{})),false);assert.equal(count,0);
  const resumed=createGuideSession(kind,{...context,attemptId:'attempt-2'},saved,()=>count++);assert.deepEqual(resumed.widget,saved.widget);assert.equal(resumed.solved,true);resumed.finish();assert.equal(count,1);
  const other=createGuideSession(kind,{...context,slotId:'other'},saved,()=>{});assert.equal(other.solved,false);
 });
 test(`${kind}: practice flag without evidence cannot grant challenge; saved evidence is revalidated`,()=>{
  const raw=structuredClone(correct[kind]);if(kind==='sudoku')raw.bridge[0].answer=null;else if(kind==='grid')raw.boards.practice=[];else raw.boards.practice.bulbs=[];
  raw.practiceSolved=true;const s=createGuideSession(kind,context,null,()=>{});s.update(widget(kind,raw));assert.equal(s.solved,false);
  const saved=s.snapshot();saved.practiceEvidence=true;const resumed=createGuideSession(kind,context,saved,()=>{});assert.equal(resumed.solved,false);
 });
}
test('Sudoku active definition independently produces 3 and preserves source hash / original challenge',async()=>{
 assert.equal(sudokuGuideExpected(),3);assert.equal(definition.revealed.length,3);
 const source=await readFile('C:/Users/q_ice/Desktop/XETOPIA_GUIDE_HANDOFF_2026-11-12/'+definition.source);
 assert.equal(createHash('sha256').update(source).digest('hex'),definition.sourceSHA256);
 assert.deepEqual(definition.solution,JSON.parse(source.toString().match(/const grid=(\[.*\]);/)[1]));
 assert.equal(verifyGuideAnswer('sudoku','challenge',{answer:3,work:{'4-hidden':99}}),false);
 assert.equal(verifyGuideAnswer('sudoku','challenge',{answer:'3',work:{}}),false);
});
test('all confirmed build/confirmation copies remain byte identical',async()=>{
 const p=JSON.parse(await readFile('game/minigames/guides/provenance.json'));
 for(const f of p.files){const a=await readFile(p.inputRoot+'/'+f.input),b=await readFile('game/minigames/guides/'+f.copy);assert.deepEqual(a,b);assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256);}
});
