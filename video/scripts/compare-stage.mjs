import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash, randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {bundle} from '@remotion/bundler';
import {getCompositions, selectComposition, openBrowser, renderStill, renderMedia, makeCancelSignal} from '@remotion/renderer';
import {STAGE_SAMPLES} from '../src/kit/stage/samples.ts';
import {gyaruState, islandState, iceState, horrorState, bossState, stageCamera, STAGE_DIFFERENCES} from '../src/kit/stage/state.ts';

// Run from video/: node scripts/compare-stage.mjs [--run r1] [--compare-only|--audit-only]
// No install, Git command, game import, game server, or external asset fetch is used.
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const REPO=path.dirname(ROOT),OUT=path.join(ROOT,'out/film-v4/STAGES');
const BROWSER='C:/Program Files/Google/Chrome/Application/chrome.exe';
const REFERENCE='video/out/v00-draft6/V00_draft6_last.png';
const REFERENCE_SHA='9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7';
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,value)=>fs.writeFileSync(p,JSON.stringify(value,null,2)+'\n',{flag:'wx'});
const relative=p=>path.relative(REPO,p).replaceAll('\\','/');
const args=process.argv.slice(2),requested=args.includes('--run')?args[args.indexOf('--run')+1]:null;
if(path.resolve(process.cwd())!==ROOT) throw Error('Run this script from video/');
if(requested&&!/^r[1-9]\d*$/.test(requested)) throw Error('Expected --run r<number>');
for(let i=0;i<args.length;i++) {
  if(args[i]==='--run'){i++;continue;}
  if(!['--compare-only','--audit-only'].includes(args[i])) throw Error(`Unknown argument ${args[i]}`);
}
fs.mkdirSync(OUT,{recursive:true});
const runs=fs.readdirSync(OUT).filter(n=>/^r\d+$/.test(n)).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)));
const readOnly=args.includes('--compare-only')||args.includes('--audit-only');
const latest=runs.at(-1);
const run=requested??(readOnly?latest:latest&&!fs.existsSync(path.join(OUT,latest,'render-plan.json'))?latest:`r${Number(latest?.slice(1)??0)+1}`);
if(!run) throw Error('No stage render to inspect');
const DIR=path.join(OUT,run);
fs.mkdirSync(DIR,{recursive:true});

function command(executable,argv,options={}) {
  const result=spawnSync(executable,argv,{cwd:ROOT,encoding:'utf8',windowsHide:true,maxBuffer:16*1024*1024,...options});
  if(result.status!==0)throw Error(`${executable}: ${result.error?.message??result.stderr??result.stdout}`);
  return result.stdout;
}
function contracts() {
  const checks=[];
  const check=(name,fn)=>{fn();checks.push({name,status:'PASS'});};
  check('Camera close-ups remain inside the map and preserve default framing',()=>{
    assert.deepEqual(stageCamera(),{zoom:1,focus:{x:480,y:300}});
    assert.deepEqual(stageCamera({zoom:2,focus:{x:790,y:188}}),{zoom:2,focus:{x:720,y:188}});
    for(const camera of [{zoom:0},{zoom:NaN},{zoom:1,focus:{x:Infinity,y:0}}])assert.throws(()=>stageCamera(camera));
    for(let f=0;f<60;f++)assert.deepEqual(stageCamera({zoom:1+f*.0005}),{zoom:1+f*.0005,focus:{x:480,y:300}});
  });
  check('Gyaru gate stays locked with one solved chest',()=>assert.equal(gyaruState({chests:[true,false]}).gateOpen,false));
  check('Gyaru premature gate rejected',()=>assert.throws(()=>gyaruState({gateOpen:true})));
  check('Gyaru stone stops use existing movement range',()=>assert.deepEqual([0,.5,1].map(exitGroove=>450+gyaruState({exitGroove}).exitGroove*222),[450,561,672]));
  check('Island half-complete is unpowered',()=>assert.equal(islandState({chests:[true,false]}).powered,false));
  check('Island bridge waits until native timer ends',()=>{
    assert.equal(islandState({chests:[true,true],bridgeProgress:.999}).bridgeReady,false);
    assert.equal(islandState({chests:[true,true],bridgeProgress:1}).bridgeReady,true);
  });
  check('Island premature/out-of-range bridges rejected',()=>{
    for(const state of [{bridgeProgress:.1},{bridgeProgress:NaN},{chests:[true,true],bridgeProgress:1.01}])assert.throws(()=>islandState(state));
  });
  check('Unimplemented mainland-window state is explicit',()=>assert.throws(()=>islandState({litWindows:1}),/TODO\(design\)/));
  check('Ice has no independently lit crystals',()=>{
    for(const chests of [[false,false],[true,false],[false,true],[true,true]])
      assert.equal(iceState({chests}).lit,chests.every(Boolean));
    assert.throws(()=>iceState({chests:[true,false],lights:'on'}));
    assert.throws(()=>iceState({lights:['on','off','off']}));
  });
  check('Ice delayed wall is representable, premature opening is not',()=>{
    assert.equal(iceState({chests:[true,true],wallOpen:false}).wallOpen,false);
    assert.throws(()=>iceState({wallOpen:true}));
  });
  check('Horror wind follows native prerequisites',()=>{
    assert.equal(horrorState({chests:[true,false]}).lowerWind,false);
    assert.equal(horrorState({chests:[true,false],bridge:true}).lowerWind,true);
    assert.equal(horrorState({chests:[false,true]}).upperWind,true);
    assert.throws(()=>horrorState({wind:true}));
  });
  check('Horror independent pendulum phase is accepted',()=>assert.deepEqual(horrorState({pendulumPhase:[1,2.3]}).pendulumPhase,[1,2.3]));
  check('Absent-button state cannot silently invent artwork',()=>assert.throws(()=>horrorState({button:'absent'}),/TODO\(design\)/));
  check('Boss warm state is shared by all windows and excludes guardian',()=>{
    assert.deepEqual(bossState({windows:'open'}),{windows:'open',guardian:false});
    assert.throws(()=>bossState({windows:'open',guardian:true}));
    assert.throws(()=>bossState({windows:['open','closed']}));
  });
  check('Every delivered still uses a valid state',()=>{
    const resolvers={gyaru:gyaruState,island:islandState,ice:iceState,horror:horrorState,boss:bossState};
    for(const s of STAGE_SAMPLES)resolvers[s.map](s.state);
  });
  check('State resolvers leave caller data unchanged',()=>{
    const state={chests:[true,false],bridge:true,pendulumPhase:[1,2]};const before=JSON.stringify(state);
    horrorState(state);assert.equal(JSON.stringify(state),before);
  });
  return checks;
}
function acquireLock() {
  if(fs.existsSync(path.join(ROOT,'out/film-v4/render.lock')))throw Error('Existing film render lock; nothing stopped or overwritten');
  const file=path.join(OUT,'render.lock'),nonce=randomUUID();
  write(file,{pid:process.pid,nonce,run,startedAt:new Date().toISOString()});
  return ()=>{if(fs.existsSync(file)&&read(file).nonce===nonce)fs.unlinkSync(file);};
}
function walk(directory) {
  return fs.readdirSync(directory,{withFileTypes:true}).filter(e=>!['.git','.codex-runs','node_modules'].includes(e.name))
    .flatMap(e=>{const p=path.join(directory,e.name);return e.isDirectory()?walk(p):[p];});
}
async function render() {
  if(!fs.existsSync(BROWSER))throw Error('Installed Chrome missing; no browser download is permitted');
  assert.equal(sha(path.join(REPO,REFERENCE)),REFERENCE_SHA,'Approved frame hash');
  const release=acquireLock();let browser;
  const {cancelSignal,cancel}=makeCancelSignal();
  const stop=()=>cancel();process.once('SIGINT',stop);process.once('SIGTERM',stop);
  try {
    write(path.join(DIR,'state-checks.json'),contracts());
    write(path.join(DIR,'render-plan.json'),{run,composition:'STAGE-GALLERY',frames:300,width:960,height:600,fps:30,
      audio:false,concurrency:1,browser:BROWSER,reference:REFERENCE,referenceSha256:REFERENCE_SHA,
      samples:STAGE_SAMPLES,differences:STAGE_DIFFERENCES});
    const inputFiles=[...walk(path.join(ROOT,'src')),...walk(path.join(ROOT,'public')),path.join(ROOT,'scripts/compare-stage.mjs'),
      ...['package.json','package-lock.json','remotion.config.ts','tsconfig.json'].map(p=>path.join(ROOT,p))];
    write(path.join(DIR,'render-inputs.json'),inputFiles.map(p=>({path:relative(p),sha256:sha(p)})));
    const serveUrl=path.join(DIR,'bundle');
    await bundle({entryPoint:path.join(ROOT,'src/index.ts'),rootDir:ROOT,outDir:serveUrl,publicDir:path.join(ROOT,'public'),
      enableCaching:false,gitSource:null,askAIEnabled:false,interactivityEnabled:false});
    console.log(`BUNDLE ${run}; local assets and installed dependencies; Git metadata disabled`);
    browser=await openBrowser('chrome',{browserExecutable:BROWSER});
    const errors=[];
    const common={serveUrl,browserExecutable:BROWSER,puppeteerInstance:browser,cancelSignal,
      onDownload:()=>{throw Error('External asset download forbidden');},
      onBrowserDownload:()=>{throw Error('Browser download forbidden');},
      onBrowserLog:log=>{if(log.type==='error')errors.push(log.text);}};
    const compositions=await getCompositions(common);
    const still=compositions.find(c=>c.id==='STAGE-STILL'),gallery=compositions.find(c=>c.id==='STAGE-GALLERY');
    assert.ok(still&&gallery);assert.equal(gallery.durationInFrames,300);
    assert.equal(gallery.width,960);assert.equal(gallery.height,600);assert.equal(gallery.fps,30);
    write(path.join(DIR,'composition-metadata.json'),[still,gallery].map(({id,width,height,fps,durationInFrames})=>({id,width,height,fps,durationInFrames})));
    const stillHashes=[];
    for(const sample of STAGE_SAMPLES) {
      const inputProps={sample:sample.name};
      const resolved=await selectComposition({...common,id:'STAGE-STILL',inputProps});
      assert.equal(resolved.props.sample,sample.name,'Resolved still props');
      await renderStill({...common,composition:resolved,inputProps,frame:0,
        imageFormat:'png',output:path.join(DIR,`${sample.name}.png`),overwrite:false});
      stillHashes.push({name:sample.name,sha256:sha(path.join(DIR,`${sample.name}.png`))});
      console.log(`STILL ${sample.name}`);
    }
    assert.equal(new Set(stillHashes.map(s=>s.sha256)).size,STAGE_SAMPLES.length,'All requested samples must render distinct pixels');
    write(path.join(DIR,'still-selection-checks.json'),{status:'PASS',count:stillHashes.length,hashes:stillHashes});
    let bucket=-1;
    await renderMedia({...common,composition:gallery,codec:'h264',crf:18,pixelFormat:'yuv420p',muted:true,
      concurrency:1,outputLocation:path.join(DIR,'StageGallery.mp4'),overwrite:false,
      onProgress:p=>{const next=Math.floor(p.progress*5);if(next>bucket){bucket=next;console.log(`GALLERY ${Math.round(p.progress*100)}%`);}}});
    write(path.join(DIR,'browser-errors.json'),errors);
    assert.equal(errors.length,0,'Browser errors');
  } finally {
    if(browser)await browser.close({silent:true});
    release();process.removeListener('SIGINT',stop);process.removeListener('SIGTERM',stop);
  }
}

function compare() {
  const python=String.raw`
import json,sys,subprocess,hashlib
from pathlib import Path
from PIL import Image,ImageChops,ImageEnhance,ImageDraw,ImageFont,ImageStat
root,out,reference=map(Path,sys.argv[1:4])
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',20)
small=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',14)
def save(im,name):
 p=out/name
 if p.exists(): raise RuntimeError('Refusing overwrite: '+str(p))
 im.save(p)
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
plan=json.loads((out/'render-plan.json').read_text())
maps=['gyaru','island','ice','horror','boss']
pairs=[]
for m in maps:
 capture=root/'docs/evidence/cp15/timed-campaign'/f'{m}-entry.png'
 if not capture.exists():
  pairs.append({'map':m,'status':'TODO(design)','reason':'Existing game capture missing'});continue
 game=Image.open(capture).convert('RGB');stage=Image.open(out/f'{m}_base.png').convert('RGB')
 assert game.size==stage.size==(960,600)
 pair=Image.new('RGB',(1920,644),'#151323');pair.paste(game,(0,44));pair.paste(stage,(960,44))
 d=ImageDraw.Draw(pair);d.text((16,10),f'{m.upper()} | CP15 capture (original HUD / actors)',font=font,fill='white')
 d.text((976,10),'STAGE | camera 1 / mood 0 / no X',font=font,fill='white')
 save(pair,f'{m}_comparison.png')
 pairs.append({'map':m,'status':'CREATED','capture':str(capture.relative_to(root)).replace('\\','/'),'captureSha256':digest(capture),'stage':f'{m}_base.png'})
a=Image.open(reference).convert('RGB');b=Image.open(out/'gyaru_reference_x.png').convert('RGB')
assert a.size==b.size==(960,600)
diff=ImageChops.difference(a,b);changed=sum(v!=(0,0,0) for v in diff.getdata());bbox=diff.getbbox()
save(ImageEnhance.Brightness(diff).enhance(8),'gyaru_reference_diff_x8.png')
pair=Image.new('RGB',(1920,644),'#151323');pair.paste(a,(0,44));pair.paste(b,(960,44))
d=ImageDraw.Draw(pair);d.text((16,10),'DRAFT 6 / frame 719',font=font,fill='white');d.text((976,10),'GYARU STAGE + legacy X at start',font=font,fill='white')
save(pair,'gyaru_reference_comparison.png')
contact=Image.new('RGB',(1280,5*228),'#151323');d=ImageDraw.Draw(contact)
for row,m in enumerate(maps):
 samples=[s for s in plan['samples'] if s['map']==m and not s.get('referenceX') and not s.get('camera')]
 for col,s in enumerate(samples):
  im=Image.open(out/(s['name']+'.png')).convert('RGB').resize((320,200),Image.Resampling.LANCZOS)
  contact.paste(im,(col*320,row*228));d.text((col*320+8,row*228+204),s['name'],font=small,fill='white')
save(contact,'stage-contact.png')
# Decode the actual delivery MP4. The gallery contact is extracted from video, not separately rendered.
proc=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-i',str(out/'StageGallery.mp4'),'-vf','scale=240:150','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
n=0;previous=None;mad=[];luma=[];selected={};wanted={i*60+j for i in range(5) for j in (0,30,59)}
while True:
 data=proc.stdout.read(240*150*3)
 if not data: break
 assert len(data)==240*150*3
 im=Image.frombytes('RGB',(240,150),data)
 if n in wanted: selected[n]=im.copy()
 luma.append(ImageStat.Stat(im.convert('L')).mean[0])
 if previous is not None: mad.append(sum(ImageStat.Stat(ImageChops.difference(previous,im)).mean)/3)
 previous=im;n+=1
error=proc.stderr.read().decode();assert proc.wait()==0,error
assert n==300
sheet=Image.new('RGB',(720,5*176),'#151323');d=ImageDraw.Draw(sheet)
for row,m in enumerate(maps):
 for col,j in enumerate((0,30,59)):
  f=row*60+j;sheet.paste(selected[f],(col*240,row*176));d.text((col*240+8,row*176+152),f'{m} / frame {f}',font=small,fill='white')
save(sheet,'gallery-contact.png')
longest=run=0
for delta in mad:
 run=run+1 if delta<.1 else 0;longest=max(longest,run)
jumps=[i for i in range(1,n) if abs(luma[i]-luma[i-1])>20]
result={'reference':{'status':'PASS' if changed==0 else 'DIFFERENCE_REQUIRES_REPORT','changedPixels':changed,'totalPixels':960*600,'boundingBox':bbox,'meanAbsoluteRgbDifference':sum(ImageStat.Stat(diff).mean)/3,'referenceSha256':digest(reference),'stageSha256':digest(out/'gyaru_reference_x.png')},'comparisons':pairs,'gallery':{'decodedFrames':n,'longestLowMotionFrameRun':longest+1,'brightnessJumpsOver20':jumps,'maxJumpsIn30Frames':max((sum(f<=j<f+30 for j in jumps) for f in range(n)),default=0)}}
(out/'comparison-results.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf8')
print(json.dumps(result))
`;
  if(fs.existsSync(path.join(DIR,'comparison-results.json')))throw Error('Comparison already exists; retained without overwrite');
  console.log(command('python',['-c',python,REPO,DIR,path.join(REPO,REFERENCE)]).trim());
  const probe=JSON.parse(command('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',path.join(DIR,'StageGallery.mp4')]));
  const video=probe.streams.find(s=>s.codec_type==='video');
  assert.equal(video.width,960);assert.equal(video.height,600);assert.equal(video.avg_frame_rate,'30/1');
  assert.equal(Number(video.nb_read_frames),300);assert.equal(Number(probe.format.duration),10);
  assert.equal(probe.streams.filter(s=>s.codec_type==='audio').length,0);
  write(path.join(DIR,'media-verification.json'),{status:'PASS',probe});
}
function audit() {
  const before=read(path.join(OUT,'r1/workspace-before.json')),beforeMap=new Map(before.map(e=>[e.path,e.sha256]));
  const current=walk(REPO).filter(p=>!relative(p).startsWith('video/out/film-v4/STAGES/'));
  const now=new Map(current.map(p=>[relative(p),sha(p)]));
  const changed=before.filter(e=>now.get(e.path)!==e.sha256).map(e=>e.path);
  const added=[...now.keys()].filter(p=>!beforeMap.has(p));
  const rootPath='video/src/Root.tsx',root=fs.readFileSync(path.join(REPO,rootPath),'utf8');
  const stripped=root.replace("import {StageCompositions} from './film/gallery/StageGallery';\n",'').replace('  <StageCompositions />\n','');
  const registrationOnly=createHash('sha256').update(stripped).digest('hex')===beforeMap.get(rootPath);
  const allowedNew=p=>p.startsWith('video/src/kit/stage/')||p.startsWith('video/public/art/')||
    p==='video/src/film/gallery/StageGallery.tsx'||p==='video/scripts/compare-stage.mjs'||p==='docs/specs/T02_MAP_STAGES.report.md';
  const unexpectedChanged=changed.filter(p=>p!==rootPath||!registrationOnly),unexpectedAdded=added.filter(p=>!allowedNew(p));
  const protectedLines=fs.readFileSync(path.join(REPO,'.codex-runs/pre-T02-protected.sha'),'utf8').trim().split(/\r?\n/);
  const protectedChanges=protectedLines.map(line=>{const [,sha256,p]=line.match(/^([a-f0-9]{64}) \*(.*)$/);return {path:p,sha256};})
    .filter(e=>now.get(e.path)!==e.sha256).map(e=>e.path);
  const copies=read(path.join(OUT,'r1/art-provenance.json')).map(e=>({...e,sourceUnchanged:sha(path.join(REPO,e.source))===e.sha256,
    copyIdentical:sha(path.join(REPO,e.target))===e.sha256}));
  const result={status:unexpectedChanged.length||unexpectedAdded.length||copies.some(e=>!e.sourceUnchanged||!e.copyIdentical)?'FAIL':'PASS',
    beforeCount:before.length,changed,added,registrationOnly,unexpectedChanged,unexpectedAdded,
    protectedCount:protectedLines.length,protectedChanges,copies};
  const name=fs.existsSync(path.join(DIR,'preservation.json'))?`preservation-${Date.now()}.json`:'preservation.json';
  write(path.join(DIR,name),result);
  console.log(`PRESERVATION ${result.status}: ${before.length} baseline files, ${changed.length} changed, ${added.length} added; registration-only=${registrationOnly}`);
  assert.equal(result.status,'PASS');return result;
}
try {
  if(args.includes('--audit-only'))audit();
  else {if(!args.includes('--compare-only'))await render();compare();console.log(`COMPLETE ${relative(DIR)}`);}
} catch(error) {console.error(error.stack??String(error));process.exitCode=1;}
