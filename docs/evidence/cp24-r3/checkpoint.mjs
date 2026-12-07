import assert from 'node:assert/strict';
import {readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sha = data => createHash('sha256').update(data).digest('hex');
const dir = 'game/checkpoints/cp24-r3', evidence = 'docs/evidence/cp24-r3';
const indexFile = 'game/checkpoints/index.json', serverFile = 'game/server.mjs';
const indexBefore = '9e87e73ca1191431f481ad8213d6fe6c0495ccd505b91a4d32e8fc03208dc32f';
const serverBefore = '9df32cf9a5fb4c9d0ab967c9bff61d3c9fa26b4668668c96c970bf86d4cab118';
const entry = {id:'cp24-r3',title:'시작 전 소리 확인 화면',checks:[
  '게임을 열고 소리 들어 보기에서 영상·음악·효과음을 차례로 들어 보세요.',
  '게임 소리 크기를 맞춘 뒤 시작하기를 눌러 오프닝과 첫 맵의 소리를 확인하세요.',
]};
const index = await readFile(indexFile,'utf8'), server = await readFile(serverFile,'utf8');
const nl = index.includes('\r\n') ? '\r\n' : '\n', marker = '  "checkpoints": ['+nl;
const extra = JSON.stringify(entry,null,2).split('\n').map(s=>'    '+s).join(nl)+','+nl;
if(process.argv[2] === 'register'){
  assert.equal(sha(index),indexBefore);assert.equal(sha(server),serverBefore);
  assert.ok(index.includes(marker)&&!index.includes('"cp24-r3"'));
  const lines = server.split(/\r?\n/).filter(line=>line.includes('/checkpoints/cp24-r2/'));
  assert.equal(lines.length,1);
  await writeFile(indexFile,index.replace(marker,marker+extra));
  await writeFile(serverFile,server.replace(lines[0],lines[0].replaceAll('cp24-r2','cp24-r3')));
}
const indexNow = await readFile(indexFile,'utf8'), serverNow = await readFile(serverFile,'utf8');
assert.equal(sha(indexNow.replace(extra,'')),indexBefore);
assert.equal(sha(serverNow.replaceAll('/checkpoints/cp24-r3/','/checkpoints/cp24-r2/')),serverBefore);
assert.equal(JSON.parse(indexNow).checkpoints.filter(e=>e.id==='cp24-r3').length,1);
const manifest = await readFile(dir+'/checkpoint.json'), files = JSON.parse(manifest).files;
let films = 0, frame = false;
for(const f of files){
  assert.equal(sha(await readFile(evidence+'/build/'+f.path)),f.sha256);
  if(f.path.endsWith('.mp4')){
    const id=f.path.match(/\/(V\d\d)-/)[1];
    assert.equal(sha(await readFile('game/media/film/s1/'+id+'.mp4')),f.sha256);films++;
  }
  if(f.path.includes('soundcheck-bg-')){
    assert.equal(sha(await readFile('game/art/soundcheck/soundcheck-bg.webp')),f.sha256);frame=true;
  }
}
assert.equal(films,25);assert.ok(frame);
const result={id:'cp24-r3',files:files.length,manifestSha256:sha(manifest),identicalFilms:films,
  identicalFrame:frame,allBuildFilesMatch:true,indexAppendedOnce:true,serverChangedLines:1,indexBefore,serverBefore};
await writeFile(evidence+'/checkpoint.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result));
