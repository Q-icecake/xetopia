import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync,spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {relayText,mergeFrame7,gammaFrame7} from './relay-script.ts';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..'),out=path.join(repo,'video/out/v00-draft10');
const read=p=>fs.readFileSync(path.join(repo,p),'utf8');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const digest=p=>hash(fs.readFileSync(path.join(repo,p)));
const save=(n,v)=>{const file=path.join(out,n),s=JSON.stringify(v,null,2);if(fs.existsSync(file))assert.equal(fs.readFileSync(file,'utf8'),s,'Evidence already exists: '+n);else fs.writeFileSync(file,s,{flag:'wx'});};
const baseline=JSON.parse(read('video/out/v00-draft10/preservation-before.json'));
const block=read('docs/specs/V00_STYLE_DRAFT.md').split('## draft-7 작업 지시')[1].split('```')[1];
const expected=Object.fromEntries(block.trim().split('\n').map(line=>{const m=line.match(/^(B\w+)\s+(.+?)\s*$/);return [m[1],m[1]==='B2c1'?m[2].split('␠')[0]+' ':m[2].replace(/\s+\(말풍선\)$/,'')];}));
assert.deepEqual(relayText,expected);
const groups=[['B1a'],['B1b'],['B1c'],['B2a'],['B2b'],['B2c1','B2c2'],['B3a'],['B3b'],['B3c']];
const originalLines=groups.map(ids=>ids.map(id=>expected[id]).join(''));
assert.deepEqual(groups.map(ids=>ids.map(id=>relayText[id]).join('')),originalLines);
const timingSource=read('video/src/v00/timing8.ts');
const boundaries=JSON.parse(timingSource.match(/boundaries8 = (\[[^\]]+\])/)[1]);
const timing=Object.entries(relayText).map(([id,text],i)=>({id,start:boundaries[i],endExclusive:boundaries[i+1],lastGlyphFrame:boundaries[i]+Math.ceil((Array.from(text).length-1)*2.5)}));
for(const b of timing)assert.ok(b.lastGlyphFrame<b.endExclusive,`${b.id}: all characters fit`);
const fadeStart=Number(timingSource.match(/bubbleFade8=(\d+)/)[1]),last=timing.at(-1).lastGlyphFrame;
assert.ok(fadeStart-last>=30,'B3c holds for at least 30 frames');assert.equal(mergeFrame7,575);assert.equal(gammaFrame7,344);
for(const p of ['video/src/v00/relay-script.ts','story_handoff_cp15/XETOPIA_APPROVED_STORY.json','story_handoff_cp15/XETOPIA_GEMINI_PRODUCTION.txt','docs/planning/XETOPIA_STORY_RELAY_DRAFT1.md'])assert.equal(digest(p),baseline[p].sha256,p);
const rootBefore=read('video/src/Root.tsx').replace("import {V00Draft10} from './v00/V00Draft10';\n",'').replace('  <Composition id="V00-draft10" component={V00Draft10} durationInFrames={960} fps={30} width={960} height={600} />\n','');
assert.equal(hash(rootBefore),baseline['video/src/Root.tsx'].sha256,'Only draft10 registration and required import');
assert.equal(hash(read('video/package.json').replace('    "render:v00-draft10": "node src/v00/render-draft10.mjs",\n','')),baseline['video/package.json'].sha256,'Only one render script added');
for(const [p,v]of Object.entries(baseline))if(p.startsWith('video/src/v00/')&&/[89]/.test(p.split('/').pop()))assert.equal(digest(p),v.sha256,p);
save('text-timing-verification10.json',{status:'PASS',originalLines,timing,mergeFrame:575,gammaFrame:344,framesPerCharacter:2.5,lastGlyphFrame:last,bubbleFadeStart:fadeStart,fullyTypedHoldFrames:fadeStart-last,relayScriptSha256:digest('video/src/v00/relay-script.ts')});
console.log(`PASS text: 9 original lines; gamma=344; merge=575; last glyph=${last}; fade=${fadeStart}; hold=${fadeStart-last}`);
await import('./verify-runners10.mjs');
if(process.argv.includes('--static'))process.exit(0);
const video=path.join(out,'V00_draft10_preview.mp4');
const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',video],{encoding:'utf8'}));
save('ffprobe10.json',probe);assert.equal(probe.streams.length,1);const v=probe.streams[0];
assert.equal(v.codec_type,'video');assert.equal(v.width,960);assert.equal(v.height,600);assert.equal(v.r_frame_rate,'30/1');assert.equal(Number(v.nb_read_frames),960);assert.equal(Number(probe.format.duration),32);
const comparisons=['V00_draft10_last','legacy6-last10'].map(name=>{const sha256=digest('video/out/v00-draft10/'+name+'.png');assert.equal(sha256,digest('video/out/v00-draft6/V00_draft6_last.png'));return {name,frame:name==='V00_draft10_last'?959:719,sha256,byteIdentical:true};});save('frame-checks10.json',comparisons);
const result=JSON.parse(fs.readFileSync(path.join(out,'render-result10.json'),'utf8'));
function contact(entries,name,columns){
 const target=path.join(out,name);if(fs.existsSync(target))throw Error('Preserve contact: '+name);
 const width=480,height=300,filter=entries.map((_,i)=>`[${i}:v]scale=${width}:${height}[s${i}]`).join(';')+';'+entries.map((_,i)=>`[s${i}]`).join('')+`xstack=inputs=${entries.length}:layout=`+entries.map((_,i)=>`${i%columns*width}_${Math.floor(i/columns)*height}`).join('|')+'[v] ';
 execFileSync('ffmpeg',['-nostdin','-v','error','-n',...entries.flatMap(([,name])=>['-i',path.join(out,name+'.png')]),'-filter_complex',filter,'-map','[v]','-frames:v','1',target]);
}
contact(Array.from({length:14},(_,i)=>[100+i*5,'runners10-'+(100+i*5)]),'B1b_runners_100_165.png',4);
contact(result.beats,'V00_draft10_contact.png',2);contact(result.story,'V00_draft10_story.png',3);
contact(Array.from({length:14},(_,i)=>[Math.min(215,190+i*2),'transition10-'+Math.min(215,190+i*2)]),'transition_190_215.png',4);
const samples=[0,52,72,99,190,194,200,215,216,240,294,300,330,355,380,400,470,540,600,630,700,716,739,764,799,810,900,930,959].map(frame=>({frame,sha256:digest(`video/out/v00-draft10/sample10-${frame}.png`),baseline:digest(`video/out/v00-draft10/baseline9-${frame}.png`)}));
for(const x of samples)assert.equal(x.sha256,x.baseline,`Outside edit window: ${x.frame}`);
save('unchanged-samples10.json',{status:'PASS',method:'Same renderer PNG byte SHA-256 equality, draft9 and draft10',samples});
const fixFrames=[170,201,764,170,330];
// Rows: empty podium, transition, real chest, banner crop, sweat crop. Left draft8; right draft10.
const fixEntries=fixFrames.flatMap((frame,i)=>[['baseline8-'+frame,i],['fix10-'+frame,i]]);
const cropFilters=fixEntries.map(([name,i],n)=>`[${n}:v]`+(i===3?'crop=430:210:230:40,':i===4?'crop=600:240:170:20,':'')+`scale=480:300[s${n}]`).join(';');
const layout=fixEntries.map((_,i)=>`${i%2*480}_${Math.floor(i/2)*300}`).join('|');
execFileSync('ffmpeg',['-nostdin','-v','error','-n',...fixEntries.flatMap(([name])=>['-i',path.join(out,name+'.png')]),'-filter_complex',cropFilters+';'+fixEntries.map((_,i)=>`[s${i}]`).join('')+`xstack=inputs=10:layout=${layout}[v] `,'-map','[v]','-frames:v','1',path.join(out,'fix_compare.png')]);

// Decode every full-resolution frame. Full-frame luma MAD is stricter than sampled thumbnails.
const frameBytes=960*600,rows=[];let pending=Buffer.alloc(0),previous=null,previousMean=0;
await new Promise((resolve,reject)=>{
 const ff=spawn('ffmpeg',['-nostdin','-v','error','-i',video,'-map','0:v:0','-pix_fmt','gray','-f','rawvideo','pipe:1'],{windowsHide:true});let stderr='';
 ff.stderr.on('data',b=>stderr+=b.toString());ff.on('error',reject);
 ff.stdout.on('data',chunk=>{pending=Buffer.concat([pending,chunk]);while(pending.length>=frameBytes){const frame=Buffer.from(pending.subarray(0,frameBytes));pending=pending.subarray(frameBytes);let sum=0,diff=0;for(let i=0;i<frameBytes;i++){sum+=frame[i];if(previous)diff+=Math.abs(frame[i]-previous[i]);}const mean=sum/frameBytes;rows.push({frame:rows.length,meanLuma:mean,meanAbsoluteDifference:previous?diff/frameBytes:null,brightnessRise:previous?mean-previousMean:0});previous=frame;previousMean=mean;}});
 ff.on('close',code=>code?reject(Error(stderr||'ffmpeg '+code)):resolve());
});
assert.equal(rows.length,960);assert.equal(pending.length,0);
const stillThreshold=.1,windows=[];let run=0,maxRun=0;
for(let i=1;i<=929;i++){run=rows[i].meanAbsoluteDifference<=stillThreshold?run+1:0;maxRun=Math.max(maxRun,run);if(run===19)windows.push({start:i-19,end:i});}
const byBeat=timing.map(b=>{const a=rows.filter(r=>r.frame>=Math.max(1,b.start)&&r.frame<Math.min(930,b.endExclusive));return {id:b.id,from:b.start,to:Math.min(929,b.endExclusive-1),minimumMAD:Math.min(...a.map(r=>r.meanAbsoluteDifference)),averageMAD:a.reduce((s,r)=>s+r.meanAbsoluteDifference,0)/a.length};});
save('motion-check.json',{status:windows.length?'FAIL':'PASS',method:'Every adjacent decoded frame, full 960x600 8-bit grayscale mean absolute pixel difference; 20 frames = 19 differences',range:[0,929],stillThreshold,maximumConsecutiveNearStaticFrames:maxRun+1,static20FrameWindows:windows,byBeat,frames:rows.slice(0,930).map(({frame,meanAbsoluteDifference})=>({frame,meanAbsoluteDifference}))});
const brightThreshold=20,events=rows.filter(r=>r.brightnessRise>brightThreshold).map(r=>r.frame),rolling=rows.map(r=>({frame:r.frame,count:events.filter(f=>f>r.frame-30&&f<=r.frame).length})),maxFlashes=Math.max(...rolling.map(r=>r.count));
save('flash-check.json',{status:maxFlashes<3?'PASS':'FAIL',method:'Full 960x600 decoded grayscale mean brightness; large positive step >20 of 255; every rolling 30-frame window',thresholdLumaRise:brightThreshold,events,maxInAnySecond:maxFlashes,peakRise:Math.max(...rows.map(r=>r.brightnessRise)),peakMeanLuma:Math.max(...rows.map(r=>r.meanLuma)),frames:rows.map(({frame,meanLuma,brightnessRise})=>({frame,meanLuma,brightnessRise}))});
assert.equal(windows.length,0,'No 20-frame static run');assert.ok(maxFlashes<3,'Fewer than 3 large brightness rises per rolling second');
save('output-hashes10.json',fs.readdirSync(out).filter(n=>/\.(png|mp4)$/.test(n)).map(name=>({name,sha256:digest('video/out/v00-draft10/'+name)})));
console.log(`PASS video: 960x600 / 30fps / 960 frames / 32.000s / no audio; final PNG identical; motion max static=${maxRun+1}; flash max/second=${maxFlashes}`);
