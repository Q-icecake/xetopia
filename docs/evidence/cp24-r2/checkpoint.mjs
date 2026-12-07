import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const evidence='docs/evidence/cp24-r2',checkpoint='game/checkpoints/cp24-r2';
const digest=b=>createHash('sha256').update(b).digest('hex');
const entry={id:'cp24-r2',title:'첫 맵 보상 소리 · 스도쿠 모서리 가림 수정',checks:[
  '첫 맵에서 하트가 줄어든 뒤 상자 퀴즈를 풀고, 영상 뒤에 보상음과 하트 소리가 끝까지 들리는지 확인하세요.',
  '두 번째 상자의 스도쿠에서 첫 모서리·고리 칸을 누르기 전, 말풍선 주변의 칸이 모두 보이는지 확인하세요.',
  '두 상자를 마치고 출구 영상을 지나 무인도 음악이 이어지는지 들어 보세요.',
]};
const indexPath='game/checkpoints/index.json',serverPath='game/server.mjs';
const indexHash='3ac566e537da04a4f219914842cafbe0e61e23874292a55a591df149361330ae';
const serverHash='3199eae5e4c23df4438910ea28cf22798fbb810581b59686c27a600cbd10f78f';
const index=await readFile(indexPath,'utf8'),server=await readFile(serverPath,'utf8');
const nl=index.includes('\r\n')?'\r\n':'\n';
const extra=JSON.stringify(entry,null,2).split('\n').map(s=>'    '+s).join(nl)+','+nl;
const marker='  "checkpoints": ['+nl;
if(process.argv[2]==='register'){
  assert.equal(digest(index),indexHash);assert.equal(digest(server),serverHash);
  assert.ok(index.includes(marker)&&!index.includes('"cp24-r2"'));
  const here=server.split(/\r?\n/).filter(l=>l.includes('/checkpoints/cp24-r1/'));
  assert.equal(here.length,1);
  await writeFile(indexPath,index.replace(marker,marker+extra));
  await writeFile(serverPath,server.replace(here[0],here[0].replaceAll('cp24-r1','cp24-r2')));
}
const registered=await readFile(indexPath,'utf8'),address=await readFile(serverPath,'utf8');
assert.equal(digest(registered.replace(extra,'')),indexHash);
assert.equal(digest(address.replaceAll('/checkpoints/cp24-r2/','/checkpoints/cp24-r1/')),serverHash);
const manifest=JSON.parse(await readFile(join(checkpoint,'checkpoint.json'),'utf8'));
let videos=0;
for(const f of manifest.files){
  assert.equal(digest(await readFile(join(evidence,'build',f.path))),f.sha256);
  if(f.path.endsWith('.mp4')){
    const id=f.path.match(/(V\d\d)-/)[1];
    assert.equal(digest(await readFile('game/media/film/s1/'+id+'.mp4')),f.sha256);videos++;
  }
}
const result={files:manifest.files.length,videos,manifestSha256:digest(await readFile(join(checkpoint,'checkpoint.json'))),
  registeredOnce:JSON.parse(registered).checkpoints.filter(e=>e.id===entry.id).length===1,
  previousIndexSha256:indexHash,previousServerSha256:serverHash,isolatedBuildMatches:true};
await writeFile(join(evidence,'checkpoint.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));
