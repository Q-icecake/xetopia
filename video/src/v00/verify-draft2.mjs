import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {comicLines} from '../shared/text-layout.ts';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const out=path.join(repo,'video/out/v00-draft2');
const evidence=path.join(out,'verification-final');
fs.mkdirSync(evidence,{recursive:true});
const read=p=>fs.readFileSync(path.join(repo,p));
const digest=p=>crypto.createHash('sha256').update(read(p)).digest('hex');
const save=(name,value)=>fs.writeFileSync(path.join(evidence,name),JSON.stringify(value,null,2),{flag:'wx'});
const base=JSON.parse(fs.readFileSync(path.join(out,'preservation-before.json'),'utf8'));
const before={...base.files,...JSON.parse(fs.readFileSync(path.join(out,'preservation-originals-before.json'),'utf8'))};
const edits=['video/src/shared/Comic.tsx','video/src/v00/Gyaru.tsx','video/src/v00/V00Draft.tsx'];
const additions=['video/src/shared/text-layout.ts','video/src/v00/render-draft2.mjs','video/src/v00/verify-draft2.mjs'];
const changed=[],expectedChanges=[];
for(const [p,old] of Object.entries(before)) {
  if(!fs.existsSync(path.join(repo,p))){changed.push({path:p,reason:'missing'});continue;}
  const stat=fs.statSync(path.join(repo,p));
  if(digest(p)!==old.sha256||stat.mtimeMs!==old.mtimeMs||stat.size!==old.size) {
    (edits.includes(p)?expectedChanges:changed).push({path:p,sha256:digest(p)});
  }
}
const roots=['game','story_handoff_cp15','1차수집','보충자료','xetopia_sudoku_starter','video/src','video/public','video/out/v00-draft'];
function walk(p){for(const d of fs.readdirSync(path.join(repo,p),{withFileTypes:true})){
  if(d.name==='node_modules'||d.name==='.git')continue;
  const q=`${p}/${d.name}`;if(d.isDirectory())walk(q);else if(d.isFile()&&!before[q]&&!additions.includes(q))changed.push({path:q,reason:'unexpected addition'});
}}
for(const p of roots)if(fs.existsSync(path.join(repo,p)))walk(p);
const originals=Object.keys(before).filter(p=>roots.slice(0,5).some(root=>p.startsWith(`${root}/`)));
const draft1=Object.keys(before).filter(p=>p.startsWith('video/out/v00-draft/'));
const preservation={checkedFiles:Object.keys(before).length,protectedOriginalFiles:originals.length,draft1Files:draft1.length,
  expectedChanges,unexpectedChanges:changed,approvedJSON:digest('story_handoff_cp15/XETOPIA_APPROVED_STORY.json'),approvedTXT:digest('story_handoff_cp15/XETOPIA_GEMINI_PRODUCTION.txt')};
save('preservation-result.json',preservation);
assert.equal(changed.length,0,'Preservation failed');
assert.equal(preservation.approvedJSON,'19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9');
assert.equal(preservation.approvedTXT,'e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee');

const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',path.join(out,'V00_draft2_preview.mp4')],{encoding:'utf8'}));
save('ffprobe.json',probe);
const stream=probe.streams[0];
assert.equal(probe.streams.length,1);assert.equal(stream.codec_type,'video');
assert.equal(stream.width,960);assert.equal(stream.height,600);assert.equal(stream.r_frame_rate,'30/1');
assert.equal(Number(stream.nb_read_frames),360);assert.equal(Number(probe.format.duration),12);

const names=['V00_C01_mid','V00_C02_land','V00_C03_bubble','V00_C01_last','V00_C02_last','V00_C03_last'];
const filter=names.map((_,i)=>`[${i}:v]scale=480:300[s${i}]`).join(';')+
  ';[s0][s1][s2][s3][s4][s5]xstack=inputs=6:layout=0_0|480_0|960_0|0_300|480_300|960_300[v]';
if(!fs.existsSync(path.join(out,'V00_draft2_contact.png'))) execFileSync('ffmpeg',['-nostdin','-v','error','-n',...names.flatMap(n=>['-i',path.join(out,`${n}.png`)]),
  '-filter_complex',filter,'-map','[v]','-frames:v','1',path.join(out,'V00_draft2_contact.png')]);

function pixels(name){return execFileSync('ffmpeg',['-nostdin','-v','error','-i',path.join(out,name),'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{maxBuffer:4*1024*1024});}
function metrics(data){
  assert.equal(data.length,960*600*3);let luma=0,saturation=0;
  for(let i=0;i<data.length;i+=3){const r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255;
    luma+=.2126*r+.7152*g+.0722*b;const max=Math.max(r,g,b),min=Math.min(r,g,b);saturation+=max===0?0:(max-min)/max;}
  return {meanLuma709:luma/(960*600),meanHSVSaturation:saturation/(960*600)};
}
const final=metrics(pixels('V00_C03_last.png')),world=metrics(pixels('reference-world-verified.png')),background=metrics(pixels('reference-background-verified.png'));
assert.notEqual(digest('video/out/v00-draft2/reference-background-verified.png'),digest('video/out/v00-draft2/V00_C03_last.png'),'Background reference must exclude sprites');
const restoration=['C03_restore_start.png','C03_restore_mid.png','V00_C03_last.png'].map(name=>({name,...metrics(pixels(name))}));
assert.ok(restoration[0].meanLuma709<restoration[1].meanLuma709&&restoration[1].meanLuma709<restoration[2].meanLuma709);
assert.ok(Math.abs(final.meanLuma709-world.meanLuma709)<1e-10);
assert.ok(Math.abs(final.meanHSVSaturation-world.meanHSVSaturation)<1e-10);
const comparison={frame:359,playerLogical:{x:70,y:518,width:28,height:40},sprite:{left:64.5,top:518,width:39,height:40,footX:84,footY:558},
  finalCamera:{zoom:1,focusX:480,focusY:300,translationX:0,translationY:0},pose:{frame:'x-idle',angle:0,scaleX:1,scaleY:1,alpha:1},
  metricDefinition:'RGB 0..1 평균 Rec.709 가중 밝기 및 HSV 채도. PNG RGB 전체 960x600, 선형광 변환 없음.',final,unfilteredWorld:world,originalBackground:background,
  deltaFromWorld:{luma:final.meanLuma709-world.meanLuma709,saturation:final.meanHSVSaturation-world.meanHSVSaturation},
  deltaFromBackground:{luma:final.meanLuma709-background.meanLuma709,saturation:final.meanHSVSaturation-background.meanHSVSaturation},restoration,
  limitation:'실행 중 Phaser/HUD와 픽셀 동일성을 주장하지 않음. 배경 원본을 같은 구도로 그린 프레임 및 시안의 영화 효과 없는 월드와 비교. 월드 기준에는 게임 고유 배경 틴트 0x241036/0.18과 잠긴 게이트 0xbd94cc가 포함됨. 동적 FX/HUD는 제외.'};
save('M01-X-color-comparison.json',comparison);

const story=JSON.parse(read('story_handoff_cp15/XETOPIA_APPROVED_STORY.json')).scenes[0];
const textChecks=story.cuts.map(c=>{const text=c.subtitle||c.dialogue[0].text,lines=comicLines(text);
  assert.equal(lines.join(''),text);assert.ok(lines.length<=3);
  return {cut:c.cutId,lines,charactersPerLine:lines.map(l=>l.trim().length),exactTextPreserved:true};});
save('text-checks.json',textChecks);
const assets=['island-atlas-v1.png','gyaru-atlas-v1.png','gyaru-background-v1.png'].map(name=>{
  const source=`game/art/generated/${name}`,copy=`video/public/art/v00/${name}`;
  assert.equal(digest(source),digest(copy));return {source,copy,sha256:digest(source),processing:'기존 복사본 재사용. 원본/복사본 바이트 무변경. 표시 레이어에서 atlas 자르기/확대, 게임 기본색 및 컷별 연출만 적용.'};
});save('asset-provenance.json',assets);
save('output-hashes.json',[...names.map(n=>`${n}.png`),'V00_draft2_contact.png','V00_draft2_preview.mp4'].map(name=>({name,sha256:digest(`video/out/v00-draft2/${name}`)})));
console.log(JSON.stringify({status:'PASS',preservation,video:{width:stream.width,height:stream.height,fps:stream.r_frame_rate,frames:stream.nb_read_frames,duration:probe.format.duration,audioStreams:0},comparison,textChecks},null,2));
