import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {splitBeats5,characterAge,framesPerCharacter} from './beats5.ts';
import {mergeTiming6} from './timing6.ts';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const out=path.join(repo,'video/out/v00-draft6',process.argv.includes('--revision1')?'revision1':'');
const relativeOut=path.relative(repo,out).replaceAll('\\','/');
const evidence=path.join(out,'verification-final');
fs.mkdirSync(evidence,{recursive:true});
const read=p=>fs.readFileSync(path.join(repo,p));
const digest=p=>crypto.createHash('sha256').update(read(p)).digest('hex');
const save=(name,value)=>fs.writeFileSync(path.join(evidence,name),JSON.stringify(value,null,2),{flag:'wx'});
const story=JSON.parse(read('story_handoff_cp15/XETOPIA_APPROVED_STORY.json')).scenes[0];
const spec=read('docs/specs/V00_STYLE_DRAFT.md').toString('utf8');
const expected=[...spec.slice(spec.lastIndexOf('### 비트 표')).matchAll(/^\| ([123][abc]) \| [^|]+ \| `([^`]+)` \|/gm)].map(m=>({id:'B'+m[1],text:m[2]}));
assert.equal(expected.length,9);
const textChecks=story.cuts.map((c,i)=>{
  const original=c.subtitle||c.dialogue[0].text,beats=splitBeats5(original,i);
  assert.equal(beats.map(b=>b.text).join(''),original);
  for(const b of beats){
    assert.equal(b.text,expected.find(e=>e.id===b.id).text);
    assert.ok(characterAge(b.end-1,b,b.text.length-1)>=0);
    assert.equal(characterAge(b.start-1,b,0),-1);
  }
  return {cut:c.cutId,original,beats,lossless:true};
});
assert.equal(framesPerCharacter,2.5);
for(let f=0;f<720;f++){
  const beats=textChecks[f<210?0:f<510?1:2].beats;
  assert.ok(beats.filter(b=>f>=b.start).length<=3);
  if([0,210,510].includes(f))assert.equal(beats.filter(b=>f>=b.start).length,1);
}
const mergeBeat=textChecks[1].beats[2],timing=mergeTiming6(mergeBeat,framesPerCharacter);
const letterIndex=mergeBeat.text.indexOf("'X'")+1;
assert.ok(characterAge(timing.merge-1,mergeBeat,letterIndex)<0);
assert.ok(characterAge(timing.merge,mergeBeat,letterIndex)>=0);
assert.equal(timing.merge,435);
assert.ok(timing.merge+10<450,'Single ring ends before the unchanged map cut');
save('text-and-timing.json',{charactersPerSecond:12,popFrames:3,previousLineOpacity:.6,textChecks,timing,effectsStarts:[570,584,598],effectsRestoration:[700,719]});
assert.equal(digest('story_handoff_cp15/XETOPIA_APPROVED_STORY.json'),'19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9');
assert.equal(digest('story_handoff_cp15/XETOPIA_GEMINI_PRODUCTION.txt'),'e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee');
const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',path.join(out,'V00_draft6_preview.mp4')],{encoding:'utf8'}));
save('ffprobe.json',probe);
assert.equal(probe.streams.length,1);
const stream=probe.streams[0];
assert.equal(stream.codec_type,'video');assert.equal(stream.width,960);assert.equal(stream.height,600);assert.equal(stream.r_frame_rate,'30/1');
assert.equal(Number(stream.nb_read_frames),720);assert.equal(Number(probe.format.duration),24);
const names=textChecks.flatMap(c=>c.beats).map(b=>b.id);
const filter=names.map((_,i)=>`[${i}:v]scale=480:300[s${i}]`).join(';')+';'+names.map((_,i)=>`[s${i}]`).join('')+'xstack=inputs=9:layout=0_0|480_0|960_0|0_300|480_300|960_300|0_600|480_600|960_600[v]';
execFileSync('ffmpeg',['-nostdin','-v','error','-n',...names.flatMap(n=>['-i',path.join(out,n+'.png')]),'-filter_complex',filter,'-map','[v]','-frames:v','1',path.join(out,'V00_draft6_contact.png')]);
const same=(a,b)=>{assert.equal(digest(a),digest(b),`${a} equals ${b}`);return {a,b,sha256:digest(a),byteIdentical:true};};
const comparisons=[
  same(`${relativeOut}/V00_draft6_last.png`,'video/out/v00-draft5/V00_draft5_last.png'),
  ...['B1a','B1b','B2a','B2b','B3a'].map(n=>same(`${relativeOut}/${n}.png`,`video/out/v00-draft5/${n}.png`)),
  ...[['legacy5-proof','B1c'],['legacy5-merge','B2c_merge'],['legacy5-broken','B3b'],['legacy5-last','V00_draft5_last']].map(([a,b])=>same(`${relativeOut}/${a}.png`,`video/out/v00-draft5/${b}.png`)),
];
save('frame-checks.json',{comparisons,lastFrame:719,foot:{x:84,y:558},sprite:'x-idle',scale:1,alpha:1,angle:0,landingFrame:470,elasticDurationMs:260});
const assets=['island-atlas-v1.png','gyaru-atlas-v1.png','gyaru-background-v1.png'].map(name=>{
  const source=`game/art/generated/${name}`,copy=`video/public/art/v00/${name}`;
  assert.equal(digest(source),digest(copy));return {source,copy,sha256:digest(source),processing:'기존 복사본 무변경 재사용'};
});save('asset-provenance.json',assets);
const preservation=JSON.parse(execFileSync(process.execPath,[path.join(repo,'video/src/v00/preserve-draft6.mjs')],{encoding:'utf8'}));
assert.equal(preservation.unexpected.length,0);
save('output-hashes.json',fs.readdirSync(out).filter(n=>/\.(png|mp4)$/.test(n)).map(name=>({name,sha256:digest(relativeOut+'/'+name)})));
const summary={status:'PASS',video:{width:stream.width,height:stream.height,fps:stream.r_frame_rate,frames:Number(stream.nb_read_frames),seconds:Number(probe.format.duration),audioStreams:0},textBeats:9,exactText:true,timing,comparisons,preservation};
save('summary.json',summary);console.log(JSON.stringify(summary,null,2));
