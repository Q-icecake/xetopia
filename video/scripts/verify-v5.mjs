import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {ROOT, REPO, LAST_SHA, command, hash, plan5, read, sourceManifest, walk, writeNew} from './render-v5.mjs';
import {motionMetrics} from './verify-scene.mjs';

const rgb = color => (color.match(/[\d.]+/g) ?? []).slice(0,3).map(Number);
const luminance = color => rgb(color).map(n => n/255).map(n => n <= .04045 ? n/12.92 : ((n+.055)/1.055)**2.4)
  .reduce((sum,n,i) => sum+n*[.2126,.7152,.0722][i],0);
const contrast = (a,b) => {const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};

function decodedMotion(video, plan) {
  const width=160,height=100,size=width*height;
  const bytes=command('ffmpeg',['-nostdin','-v','error','-i',video,'-vf',`scale=${width}:${height}:flags=area,format=gray`,
    '-an','-f','rawvideo','-pix_fmt','gray','-threads','1','pipe:1'],{encoding:null});
  if(bytes.length!==size*plan.frames)throw Error('Decoded frame count mismatch');
  const stats=[];let previousMean=0;
  for(let f=0;f<plan.frames;f++){
    let sum=0,delta=0,artDelta=0,artPixels=0;
    for(let i=0;i<size;i++){
      const value=bytes[f*size+i];sum+=value;
      if(f){const d=Math.abs(value-bytes[(f-1)*size+i]);delta+=d;if(i<width*78){artDelta+=d;artPixels++;}}
    }
    const mean=sum/size;
    stats.push({frame:f,mean,meanDelta:f?Math.abs(mean-previousMean):0,mad:f?delta/size:null,artMad:f?artDelta/artPixels:null});
    previousMean=mean;
  }
  const jumps=stats.filter(s=>s.meanDelta>20).map(s=>s.frame);
  const maxJumps=Math.max(0,...stats.map(s=>jumps.filter(f=>f>=s.frame && f<s.frame+30).length));
  const perCut=plan.cuts.map(c=>{
    let still=1,maxStill=1,artStill=1,maxArtStill=1;
    for(let f=c.start+1;f<=c.end;f++){
      still=stats[f].mad===0?still+1:1;maxStill=Math.max(maxStill,still);
      artStill=stats[f].artMad===0?artStill+1:1;maxArtStill=Math.max(maxArtStill,artStill);
    }
    return {cutId:c.cutId,maxIdenticalFrames:maxStill,maxIdenticalArtFrames:maxArtStill,
      minimumMeanAbsoluteDelta:Math.min(...stats.slice(c.start+1,c.end+1).map(s=>s.mad)),
      meanAbsoluteDelta:stats.slice(c.start+1,c.end+1).reduce((n,s)=>n+s.mad,0)/(c.frames-1)};
  });
  return {method:'Decode every MP4 frame to 160x100 area-scaled grayscale; identical means zero absolute pixel difference. Art region excludes bottom 22% captions.',
    decodedFrames:plan.frames,perCut,brightnessJumps:jumps,maximumJumpsInAny30Frames:maxJumps,
    maximumMeanLuminance:Math.max(...stats.map(s=>s.mean)),pass:perCut.every(c=>c.maxIdenticalFrames<20 && c.maxIdenticalArtFrames<20)&&maxJumps<3};
}

export async function verify5(worldId, run='r1') {
  const plan=plan5(worldId);
  if(!/^r[1-9]\d*$/.test(run))throw Error('Expected r<number>');
  const out=path.join(ROOT,`out/film-v5/V00/${worldId}/${run}`),video=path.join(out,`V00-${worldId}.mp4`),checks=[];
  const check=(id,pass,details={})=>checks.push({id,status:pass?'PASS':'FAIL',...details});
  const target=path.join(out,'verify.json');if(fs.existsSync(target))throw Error('Existing verification preserved');
  const result=read(path.join(out,'render-result.json')),evidence=read(path.join(out,'frame-evidence.json')),stored=read(path.join(out,'plan.json'));
  const probe=JSON.parse(command('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',video]));
  const stream=probe.streams.find(s=>s.codec_type==='video');
  const media={frames:Number(stream?.nb_read_frames),width:stream?.width,height:stream?.height,fps:stream?.r_frame_rate,
    seconds:Number(probe.format.duration),audioStreams:probe.streams.filter(s=>s.codec_type==='audio').length,bytes:fs.statSync(video).size};
  check('media-2220-silent',media.frames===2220&&media.width===960&&media.height===600&&media.fps==='30/1'&&media.seconds===74&&media.audioStreams===0,{actual:media});
  check('v5-story-and-cut-contract',stored.storySha256===plan.storySha256&&JSON.stringify(stored.cuts)===JSON.stringify(plan.cuts),{storySha256:plan.storySha256,cuts:plan.cuts.map(({cutId,start,end,frames})=>({cutId,start,end,frames}))});
  const reading=plan.cuts.map(c=>{
    let count=0;
    const lines=c.lines.map(line=>{const offset=count;count+=Array.from(line.text).length;const first=Math.ceil(offset*2.5),last=Math.ceil((count-1)*2.5);return {style:line.style,first,last,hold:c.frames-1-last};});
    return {cutId:c.cutId,frames:c.frames,lines,pass:!lines.length || lines[0].first===0&&lines.every(l=>l.hold>=45)};
  });
  check('reading-time',reading.every(r=>r.pass),{framesPerGlyph:2.5,minimumHold:Math.min(...reading.flatMap(r=>r.lines.map(l=>l.hold))),cuts:reading});
  const boundaries=[],textErrors=[],contrasts=[],positions=[];
  for(const cut of plan.cuts){
    for(const local of [0,cut.frames-1]){
      const row=evidence.find(e=>e.frame===cut.start+local);
      if(!row||row.cuts.length!==1||row.cuts[0].cutId!==cut.cutId||row.cuts[0].frame!==local)boundaries.push({cutId:cut.cutId,local,found:row?.cuts});
    }
    const rows=evidence.filter(e=>e.frame>=cut.start&&e.frame<=cut.end);
    for(const row of rows){
      let offset=0;
      if(row.cuts.length!==1||row.cuts[0].cutId!==cut.cutId)boundaries.push({frame:row.frame,found:row.cuts});
      for(const line of cut.lines){
        const chars=Array.from(line.text),expected=chars.slice(0,Math.max(0,Math.floor((row.frame-cut.start)/2.5)+1-offset)).join('');offset+=chars.length;
        const t=row.text.find(t=>t.full===line.text);
        const expectedKind=line.style==='title_card'?'title_card':line.speaker==='narration'?'subtitle':line.speaker;
        if(!t||t.visible!==expected||t.overflow||t.kind!==expectedKind)textErrors.push({frame:row.frame,cutId:cut.cutId,found:!!t,overflow:t?.overflow});
        if(t){const ratio=contrast(t.color,t.background);contrasts.push({frame:row.frame,kind:t.kind,ratio,opaque:!t.background.startsWith('rgba')});}
      }
      if(cut.lines.length===0&&row.text.length)textErrors.push({frame:row.frame,reason:'Unexpected text in silent cut'});
    }
    for(const line of cut.lines){
      const stable=rows.filter(r=>r.frame-cut.start>=4).map(r=>r.text.find(t=>t.full===line.text)?.glyphPositions);
      positions.push({cutId:cut.cutId,pass:stable.length>0&&stable.every(x=>JSON.stringify(x)===JSON.stringify(stable[0]))});
    }
  }
  check('actual-cut-boundaries',boundaries.length===0,{sampledFrames:evidence.length,errors:boundaries});
  check('rendered-reading-layout',textErrors.length===0&&positions.every(p=>p.pass),{errors:textErrors,stableLineBreaks:positions});
  check('subtitle-title-bubble-contrast',contrasts.length>0&&contrasts.every(c=>c.ratio>=4.5&&c.opaque),{minimumRatio:Math.min(...contrasts.map(c=>c.ratio)),samples:contrasts.length,method:'Actual computed foreground/background colors on opaque text panels, WCAG relative luminance.'});
  const sourceFiles=walk(path.join(ROOT,'src/film/v5')).filter(f=>/\.(?:[cm]?[jt]sx?|py)$/.test(f))
    .concat(['src/Root.tsx','scripts/render-v5.mjs','scripts/verify-v5.mjs'].map(f=>path.join(ROOT,f)));
  const leaks=[];
  for(const file of sourceFiles){const content=fs.readFileSync(file,'utf8');for(const cut of plan.cuts)for(const line of cut.lines)if(content.includes(line.text))leaks.push({file:path.relative(ROOT,file),cutId:cut.cutId});}
  check('no-dialogue-literals',!leaks.length,{scannedFiles:sourceFiles.length,leaks});
  const motion=decodedMotion(video,plan);
  check('decoded-motion-and-brightness',motion.pass,motion);
  const fullMotion=[];
  for(const cut of plan.cuts)fullMotion.push(await motionMetrics(video,cut));
  writeNew(path.join(out,'full-resolution-motion.json'),fullMotion);
  check('full-resolution-static-MAD-0.1',fullMotion.every(m=>m.pass),{method:'Existing project motionMetrics, every adjacent decoded 960x600 grayscale frame, threshold MAD <= 0.1; 20 frames = 19 differences.',
    cuts:fullMotion.map(({rows,...metrics})=>metrics)});
  const last=hash(path.join(out,'last.png'));
  check('fresh-last-frame-sha256',last===LAST_SHA,{expected:LAST_SHA,actual:last,method:'Fresh PNG from the V5 composition frame 2219; no historical still substituted.'});
  const decoded=path.join(out,'decoded-last.png');
  command('ffmpeg',['-nostdin','-v','error','-n','-i',video,'-vf','select=eq(n\\,2219)','-frames:v','1','-threads','1',decoded]);
  const deliveryReference=path.join(out,'last-yuv420-reference.png');
  command('ffmpeg',['-nostdin','-v','error','-n','-i',path.join(out,'last.png'),'-vf','format=yuv420p,format=rgb24','-frames:v','1','-threads','1',deliveryReference]);
  const compare=JSON.parse(command('python',[path.join(ROOT,'src/film/v5/inspect-assets.py'),path.join(ROOT,`public/art/film-v5/${worldId}`),path.join(out,'last.png'),decoded,deliveryReference]));
  writeNew(path.join(out,'asset-inspection.json'),compare);
  check('encoded-last-frame-fidelity',compare.lastFrame.deliverySpaceMeanAbsoluteError<3&&compare.lastFrame.lumaMeanAbsoluteError<3,{...compare.lastFrame,
    method:'Compare decoded MP4 to the fresh PNG after the same YUV 4:2:0 chroma roundtrip; require delivery-space RGB MAE < 3 and original-to-decoded luma MAE < 3. Preserve raw RGB error separately.',
    limitation:'H.264 is lossy and YUV 4:2:0 subsamples chroma. The required exact SHA applies to the fresh PNG; no pixels in that PNG are changed.'});
  const art=path.join(ROOT,`public/art/film-v5/${worldId}`),prompts=read(path.join(art,'prompts.json')),provenance=read(path.join(art,'provenance.json'));
  const originals=walk(path.join(art,'originals')).filter(f=>f.endsWith('.png'));
  const assetErrors=provenance.assets.filter(a=>!fs.existsSync(path.join(art,a.file))||hash(path.join(art,a.file))!==a.sha256);
  const transparency=compare.assets.filter(a=>provenance.assets.find(p=>p.file===a.file)?.requestedTransparency);
  check('generation-limit-and-originals',prompts.generations.length<=24&&prompts.generations.every(p=>['generated','rejected','failed'].includes(p.status))&&provenance.assets.length===prompts.generations.filter(p=>p.status!=='failed').length&&originals.length===provenance.assets.length&&!assetErrors.length,
    {generationCalls:prompts.generations.length,limit:24,originalCount:originals.length,assetErrors,promptSha256:hash(path.join(art,'prompts.json')),provenanceSha256:hash(path.join(art,'provenance.json'))});
  check('actual-transparency',transparency.length>0&&transparency.every(a=>a.alphaMin===0&&a.alphaMax>200),{assets:transparency});
  const emotional=plan.cuts.filter(c=>['C06','C10'].includes(c.cutId.slice(-3))).map(c=>{
    const row=evidence.find(e=>e.frame===c.start+Math.floor(c.frames*.9));
    return {cutId:c.cutId,characters:row?.characters.length,height:row?.characters[0]?.height};
  });
  check('emotion-close-ups',emotional.every(c=>c.characters===1&&c.height*.8>=180),{samples:emotional,method:'Actual transformed sprite rectangles; conservative 20% transparent-margin allowance.'});
  const typecheck=spawnSync(process.execPath,[path.join(ROOT,'node_modules/typescript/bin/tsc'),'--noEmit'],{cwd:ROOT,encoding:'utf8',windowsHide:true});
  check('typecheck',typecheck.status===0,{command:'node node_modules/typescript/bin/tsc --noEmit',exitCode:typecheck.status,stdout:typecheck.stdout,stderr:typecheck.stderr});
  check('render-inputs-unchanged',JSON.stringify(sourceManifest())===JSON.stringify(read(path.join(out,'render-inputs.json'))));
  const badArtifacts=result.artifacts.filter(a=>hash(path.join(out,a.file))!==a.sha256);
  check('render-artifact-integrity',result.status==='PASS'&&!result.preview&&!badArtifacts.length,{badArtifacts});
  const required=[`V00-${worldId}.mp4`,'contact.png','beats.png','last.png','plates.png','notes.md'];
  if(media.bytes>30_000_000)required.push(`V00-${worldId}-small.mp4`);
  if(media.bytes>30_000_000){
    const smallFile=path.join(out,`V00-${worldId}-small.mp4`);
    if(fs.existsSync(smallFile)){
      const small=JSON.parse(command('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',smallFile]));
      const s=small.streams.find(s=>s.codec_type==='video');
      check('small-delivery',Number(s?.nb_read_frames)===2220&&s?.width===960&&s?.height===600&&s?.r_frame_rate==='30/1'&&Number(small.format.duration)===74&&!small.streams.some(s=>s.codec_type==='audio'),{bytes:fs.statSync(smallFile).size,frames:Number(s?.nb_read_frames),seconds:Number(small.format.duration)});
    }
  }
  check('required-deliverables',required.every(f=>fs.existsSync(path.join(out,f))),{files:required});
  const baselineFile=path.join(out,'baseline.json');
  if(fs.existsSync(baselineFile)){
    const baseline=read(baselineFile),changed=[];
    for(const file of baseline.protected){if(file.path.replaceAll('\\','/')==='video/src/Root.tsx')continue;
      if(!fs.existsSync(path.join(REPO,file.path))||hash(path.join(REPO,file.path))!==file.actual)changed.push(file.path);}
    const rootNow=fs.readFileSync(path.join(ROOT,'src/Root.tsx'),'utf8').replaceAll('\r\n','\n');
    const stripped=rootNow.replace("import {V5Compositions} from './film/v5/compositions';\n",'').replace('  <V5Compositions />\n','');
    check('protected-inputs-and-registration-only',changed.length===0&&stripped.replaceAll('\r\n','\n')===baseline.rootBefore.replaceAll('\r\n','\n'),{protectedFiles:baseline.protected.length,changed,rootRegistrationOnly:stripped.replaceAll('\r\n','\n')===baseline.rootBefore.replaceAll('\r\n','\n')});
  }
  const report={status:checks.every(c=>c.status==='PASS')?'PASS':'FAIL',worldId,run,completedAt:new Date().toISOString(),checks};
  writeNew(target,report);
  console.log(JSON.stringify({status:report.status,checks:checks.map(c=>({id:c.id,status:c.status}))},null,2));
  return report;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{const [worldId,...flags]=process.argv.slice(2);if(flags.length&&!(flags.length===2&&flags[0]==='--run'))throw Error('Usage: verify-v5.mjs K1..K8 [--run r1]');
    const result=await verify5(worldId,flags[1]);if(result.status!=='PASS')process.exitCode=1;
  }catch(error){console.error(error);process.exitCode=1;}
}
