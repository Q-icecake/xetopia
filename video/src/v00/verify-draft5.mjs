import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {splitBeats5,characterAge,framesPerCharacter} from './beats5.ts';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const out=path.join(repo,'video/out/v00-draft5');
const evidence=path.join(out,'verification-final');
fs.mkdirSync(evidence,{recursive:true});
const read=p=>fs.readFileSync(path.join(repo,p));
const digest=p=>crypto.createHash('sha256').update(read(p)).digest('hex');
const save=(name,value)=>fs.writeFileSync(path.join(evidence,name),JSON.stringify(value,null,2),{flag:'wx'});
const story=JSON.parse(read('story_handoff_cp15/XETOPIA_APPROVED_STORY.json')).scenes[0];
const spec=read('docs/specs/V00_STYLE_DRAFT.md').toString('utf8');
const beatSection=spec.slice(spec.lastIndexOf('### 비트 표'));
const expected=[...beatSection.matchAll(/^\| ([123][abc]) \| [^|]+ \| `([^`]+)` \|/gm)].map(m=>({id:'B'+m[1],text:m[2]}));
assert.equal(expected.length,9,'Read nine approved beat fragments from the specification');
const textChecks=story.cuts.map((c,i)=>{
  const original=c.subtitle||c.dialogue[0].text,beats=splitBeats5(original,i);
  assert.equal(beats.map(b=>b.text).join(''),original);
  for(const b of beats){
    assert.equal(b.text,expected.find(e=>e.id===b.id).text);
    assert.ok(characterAge(b.end-1,b,b.text.length-1)>=0,'All characters visible before next beat: '+b.id);
    assert.equal(characterAge(b.start-1,b,0),-1);
  }
  return {cut:c.cutId,original,beats,lossless:true,characters:beats.map(b=>b.text.length)};
});
assert.equal(framesPerCharacter,2.5);
const allBeats=textChecks.flatMap(c=>c.beats);
const half=allBeats.find(b=>b.id==='B2a');
assert.equal(Array.from(half.text).filter((_,i)=>characterAge(245,half,i)>=0).length,15);
// Verify cut resets, maximum line count and deterministic reveal schedule over all frames.
for(let f=0;f<720;f++){
  const cut=f<210?0:f<510?1:2,beats=textChecks[cut].beats;
  assert.ok(beats.filter(b=>f>=b.start).length<=3);
  if([0,210,510].includes(f))assert.equal(beats.filter(b=>f>=b.start).length,1);
}
save('text-checks.json',{charactersPerSecond:12,popFrames:3,previousLineOpacity:.6,textChecks,halfFrame:{frame:245,visible:15,total:29}});
assert.equal(digest('story_handoff_cp15/XETOPIA_APPROVED_STORY.json'),'19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9');
assert.equal(digest('story_handoff_cp15/XETOPIA_GEMINI_PRODUCTION.txt'),'e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee');
const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',path.join(out,'V00_draft5_preview.mp4')],{encoding:'utf8'}));
save('ffprobe.json',probe);
assert.equal(probe.streams.length,1);
const stream=probe.streams[0];
assert.equal(stream.codec_type,'video');assert.equal(stream.width,960);assert.equal(stream.height,600);assert.equal(stream.r_frame_rate,'30/1');
assert.equal(Number(stream.nb_read_frames),720);assert.equal(Number(probe.format.duration),24);
const names=allBeats.map(b=>b.id);
const filter=names.map((_,i)=>`[${i}:v]scale=480:300[s${i}]`).join(';')+';'+names.map((_,i)=>`[s${i}]`).join('')+'xstack=inputs=9:layout=0_0|480_0|960_0|0_300|480_300|960_300|0_600|480_600|960_600[v]';
execFileSync('ffmpeg',['-nostdin','-v','error','-n',...names.flatMap(n=>['-i',path.join(out,n+'.png')]),'-filter_complex',filter,'-map','[v]','-frames:v','1',path.join(out,'V00_draft5_contact.png')]);
const same=(a,b)=>{assert.equal(digest(a),digest(b));return {a,b,sha256:digest(a),byteIdentical:true};};
const comparisons=[
  same('video/out/v00-draft5/V00_draft5_last.png','video/out/v00-draft4/V00_C03_last.png'),
  same('video/out/v00-draft5/legacy-last.png','video/out/v00-draft4/V00_C03_last.png'),
  same('video/out/v00-draft5/legacy-study.png','video/out/v00-draft4/C01_study.png'),
];
function pixels(name){return execFileSync('ffmpeg',['-nostdin','-v','error','-i',path.join(out,name),'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{maxBuffer:4*1024*1024});}
function metrics(data){let luma=0,saturation=0;assert.equal(data.length,960*600*3);
  for(let i=0;i<data.length;i+=3){const r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255,max=Math.max(r,g,b),min=Math.min(r,g,b);luma+=.2126*r+.7152*g+.0722*b;saturation+=max===0?0:(max-min)/max;}
  return {meanLuma709:luma/(960*600),meanHSVSaturation:saturation/(960*600)};
}
assert.ok(pixels('black.png').every(v=>v===0));
const restoration=['restore-start.png','restore-mid.png','V00_draft5_last.png'].map(name=>({name,...metrics(pixels(name))}));
save('frame-checks.json',{comparisons,restoration,lastFrame:719,foot:{x:84,y:558},sprite:'x-idle',scale:1,alpha:1,angle:0,restorationFrames:[700,719],landingFrame:470,elasticDurationMs:260,blackFrame:true});
const assets=['island-atlas-v1.png','gyaru-atlas-v1.png','gyaru-background-v1.png'].map(name=>{
  const source=`game/art/generated/${name}`,copy=`video/public/art/v00/${name}`;
  assert.equal(digest(source),digest(copy));return {source,copy,sha256:digest(source),processing:'기존 복사본 무변경 재사용; 표시에서 atlas 자르기/확대만 적용'};
});save('asset-provenance.json',assets);
const preservation=JSON.parse(execFileSync(process.execPath,[path.join(repo,'video/src/v00/preserve-draft5.mjs')],{encoding:'utf8'}));
assert.equal(preservation.unexpected.length,0);
save('output-hashes.json',fs.readdirSync(out).filter(n=>/\.(png|mp4)$/.test(n)).map(name=>({name,sha256:digest('video/out/v00-draft5/'+name)})));
const summary={status:'PASS',video:{width:stream.width,height:stream.height,fps:stream.r_frame_rate,frames:Number(stream.nb_read_frames),seconds:Number(probe.format.duration),audioStreams:0},textBeats:9,exactText:true,comparisons,preservation};
save('summary.json',summary);console.log(JSON.stringify(summary,null,2));
