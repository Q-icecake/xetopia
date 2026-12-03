import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readdir,readFile,writeFile} from 'node:fs/promises';

const out='docs/evidence/cp21-r2';
const current='game/checkpoints/cp21-r2';
const json=async path=>JSON.parse(await readFile(path,'utf8'));
const hash=data=>createHash('sha256').update(data).digest('hex');
const {sha256:before,head}=await json(out+'/baseline.json');
const previous='game/checkpoints/cp21-r1/checkpoint.json';
const index='game/checkpoints/index.json',dev='game/dev/index.html',server='game/server.mjs',css='game/minigames/quiz-theme.css';
const changed=[index,dev,server,css];
for(const [path,digest] of Object.entries(before)){
  if(!changed.includes(path))assert.equal(hash(await readFile(path)),digest,path);
}
async function files(dir){
  const result=[];
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const path=dir+'/'+entry.name;
    if(entry.isDirectory()) result.push(...await files(path));
    else if(entry.isFile())result.push(path);
  }
  return result.sort();
}
for(const dir of ['game/world/dist','game/checkpoints']){
  const oldFiles=(await files(dir)).filter(p=>!p.startsWith(current+'/'));
  assert.deepEqual(oldFiles,Object.keys(before).filter(p=>p.startsWith(dir+'/')).sort());
}
async function recover(path,reverse){
  const text=await readFile(path,'utf8');
  assert.equal(hash(reverse(text)),before[path],path+' original bytes');
}
await recover(index,text=>text.replace(/    \{\r?\n      "id": "cp21-r2",[\s\S]*?    \},\r?\n/,''));
await recover(dev,text=>text.replace(/^.*\.\.\/checkpoints\/cp21-r2\/.*\r?\n/m,''));
await recover(server,text=>text.replaceAll('/checkpoints/cp21-r2/','/checkpoints/cp21-r1/'));
const oldValues={base:'1e1030',light:'f6ecff',bubble:'f6ecff',accent:'ffb45c',primary:'ffb45c'};
await recover(css,text=>text.replace(/dialog\.story-quiz\[data-stage=horror\]\s*\{[^}]+\}/,block=>{
  for(const [key,value] of Object.entries(oldValues))block=block.replace(new RegExp('--quiz-'+key+':#[0-9a-f]+;'),'--quiz-'+key+':#'+value+';');
  return block.replace('horror-backdrop-a.webp','horror-backdrop.webp');
}));
const manifest=await json(current+'/checkpoint.json');
const build=out+'/build';
const cleanBuild=out+'/final-build';
const expected=manifest.files.map(row=>row.path).sort();
assert.deepEqual((await files(build)).map(p=>p.slice(build.length+1)),expected);
assert.deepEqual((await files(current)).filter(p=>!p.endsWith('/checkpoint.json')).map(p=>p.slice(current.length+1)),expected);
for(const row of manifest.files)for(const dir of [current,build]){
  const data=await readFile(dir+'/'+row.path);
  assert.equal(data.length,row.bytes);assert.equal(hash(data),row.sha256,row.path);
}
const cleanPaths=(await files(cleanBuild)).map(p=>p.slice(cleanBuild.length+1));
for(const path of cleanPaths)assert.equal(hash(await readFile(build+'/'+path)),hash(await readFile(cleanBuild+'/'+path)));
const retained=expected.filter(p=>!cleanPaths.includes(p));
assert.deepEqual(retained,['assets/game-5y-OTJ0m.js','assets/game-BeRBuWVY.css']);
for(const path of cleanPaths.filter(p=>/\.(?:html|css|js)$/.test(p))){
  const text=await readFile(cleanBuild+'/'+path,'utf8');
  for(const old of retained)assert(!text.includes(old.split('/').at(-1)),path+' references draft');
}
assert.equal(hash(await readFile(current+'/checkpoint.json')),hash(await readFile(out+'/packaging/checkpoints/cp21-r2/checkpoint.json')));
assert.deepEqual(manifest.externalAudio,(await json(previous)).externalAudio);
for(const row of manifest.externalAudio)assert.equal(hash(await readFile('game'+row.path)),row.sha256);
const originalFiles=Object.keys(before);
const summary={head,originalFiles:originalFiles.length,expectedSourceEdits:changed,
  changes:await Promise.all(changed.map(async path=>({path,before:before[path],after:hash(await readFile(path))}))),
  protectedChanges:[],oldCheckpoints:originalFiles.filter(p=>p.endsWith('/checkpoint.json')).length,
  distFiles:originalFiles.filter(p=>p.startsWith('game/world/dist/')).length,previousManifest:before[previous],
  checkpointManifest:hash(await readFile(current+'/checkpoint.json')),buildMatched:expected.length,activeBuildFiles:cleanPaths.length,
  retainedUnreferencedFirstBuildFiles:retained,externalAudio:manifest.externalAudio.length,
  masterPreflightUnchanged:before['docs/control/out/check-G-02e.json']};
await writeFile(out+'/preservation.json',JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary));
