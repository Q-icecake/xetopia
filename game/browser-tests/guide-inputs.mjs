// Read-only handoff input -> byte-identical local copies and host-owned definition.
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const input='C:/Users/q_ice/Desktop/XETOPIA_GUIDE_HANDOFF_2026-11-12';
const out=resolve('game/minigames/guides');
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=[];
for(const [kind,round] of [['sudoku','round-9'],['akari','akari-round-5'],['grid','grid-round-4']]){
 await mkdir(resolve(out,kind),{recursive:true});
 for(const path of [`builds/${round}/guide-fragment.html`,`builds/${round}/run-latest.html`,`work/${round}/CONFIRMED.txt`]){
  const bytes=await readFile(resolve(input,path)),copy=`${kind}/${path.split('/').at(-1)}`;
  await copyFile(resolve(input,path),resolve(out,copy));
  files.push({input:path,copy,bytes:bytes.length,sha256:hash(bytes),copyMatches:bytes.equals(await readFile(resolve(out,copy)))});
 }
}
const sourcePath='work/round-9/guide.js',source=await readFile(resolve(input,sourcePath),'utf8');
const solution=JSON.parse(source.match(/const grid=(\[.*\]);/)[1]);
const course=JSON.parse(source.match(/\/\*COURSE-DATA\*\/(.*?)\/\*END-COURSE-DATA\*\//)[1]);
const definition={puzzleId:'sudoku-guide-hidden-4-9/1',source:sourcePath,sourceSHA256:hash(await readFile(resolve(input,sourcePath))),solution,revealed:course.bridgeRevealed,practice:[{digits:[9],scope:'hidden',requiredWork:['9-total','9-shown']},{digits:[2],scope:'hidden',requiredWork:[]}],challenge:{digits:[4,9],scope:'hidden',requiredWork:[]},note:'round-9 uses the training grid and BRIDGE[2], not the unused COURSE.challenge definition.'};
await writeFile(resolve(out,'sudoku-definition.json'),JSON.stringify(definition,null,2)+'\n');
const data=[];
for(const [kind,round] of [['akari','akari-round-5'],['grid','grid-round-4']]){
 const path=`work/${round}/${kind}-data.json`,bytes=await readFile(resolve(input,path));
 await copyFile(resolve(input,path),resolve(out,kind,`${kind}-data.json`));
 const sourceData=JSON.parse(bytes);
 const comparisons=[];
 for(const phase of ['practice','challenge']){
  const file=kind==='akari'?(phase==='practice'?'akari-main':'akari-challenge'):(phase==='practice'?'power-grid':'power-grid-challenge');
  const gamePath=`game/minigames/data/${file}.json`,gameBytes=await readFile(gamePath),gameData=JSON.parse(gameBytes);
  const fields=kind==='akari'?['puzzleId','board']:['puzzleId','nodes','edges','budget','allNodesRequired'];
  const equal=fields.every(k=>JSON.stringify(sourceData[phase][k])===JSON.stringify(gameData[k]));
  if(!equal)throw Error('Guide/game data mismatch: '+gamePath);
  const submittedSHA256=hash(await readFile(resolve(input,sourceData[phase].source)));
  if(submittedSHA256!==sourceData[phase].sourceSHA256)throw Error('Submitted source hash mismatch');
  if(sourceData[phase].gameSourceSHA256&&sourceData[phase].gameSourceSHA256!==hash(gameBytes))throw Error('Game source hash mismatch');
  comparisons.push({phase,gamePath,gameSHA256:hash(gameBytes),fields,equal,source:sourceData[phase].source,sourceSHA256:sourceData[phase].sourceSHA256,submittedHashMatches:true,gameSourceHashMatches:sourceData[phase].gameSourceSHA256?true:null});
 }
 data.push({input:path,sha256:hash(bytes),comparisons});
}
const manifest={inputRoot:input,files,data,sudokuDefinition:definition.sourceSHA256};
await writeFile(resolve(out,'provenance.json'),JSON.stringify(manifest,null,2)+'\n');
await writeFile('docs/evidence/cp16/input-guide-hashes.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({copies:files.length,identical:files.every(x=>x.copyMatches),dataMatches:data.flatMap(x=>x.comparisons).length,sudokuSourceSHA256:definition.sourceSHA256}));
