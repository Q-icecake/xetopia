import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash, randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderMedia, renderStill} from '@remotion/renderer';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../');
export const REPO = path.dirname(ROOT);
export const BROWSER = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export const LAST_SHA = '9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7';
export const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
export const writeNew = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', {flag: 'wx'});
export const walk = directory => fs.readdirSync(directory, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name))
  .flatMap(item => item.isDirectory() ? walk(path.join(directory, item.name)) : [path.join(directory, item.name)]);
export function command(executable, args, options = {}) {
  const result = spawnSync(executable, args, {cwd: ROOT, encoding: 'utf8', windowsHide: true, maxBuffer: 96 * 1024 * 1024, ...options});
  if (result.status !== 0) throw Error(`${executable}: ${result.error?.message ?? result.stderr ?? result.stdout}`);
  return result.stdout;
}
export function plan5(worldId) {
  if (!/^(?:K[1-8]|DC)$/.test(worldId ?? '')) throw Error('Expected K1..K8 or DC');
  const storyFile = path.join(ROOT, 'src/story/story-v5.json'), sourceFile = path.join(REPO, 'docs/planning/XETOPIA_STORY_V5.json');
  if (hash(storyFile) !== hash(sourceFile)) throw Error('V5 source/copy mismatch');
  const story = read(storyFile), scene = story.scenes.find(s => s.sceneId === 'V00');
  let cursor = 0;
  const cuts = scene.cuts.map(cut => {const start = cursor;cursor += cut.frames;return {...cut, start, end: cursor - 1};});
  if (story.fps !== 30 || cuts.length !== 16 || cursor !== 2220 || scene.frames !== cursor) throw Error('V5 V00 duration contract mismatch');
  return {worldId, compositionId: `V5-V00-${worldId}`, frames: cursor, fps: 30, width: 960, height: 600,
    storySha256: hash(storyFile), cuts};
}
export const sourceManifest = () => ['src', 'public', 'scripts'].flatMap(dir => walk(path.join(ROOT, dir)))
  .filter(p => !p.endsWith('render.lock')).concat(['package.json','package-lock.json','tsconfig.json','remotion.config.ts'].map(p => path.join(ROOT,p)))
  .sort().map(p => ({path: path.relative(ROOT,p).replaceAll('\\','/'), sha256: hash(p)}));

function lock(worldId, run) {
  // T13 was explicitly stopped; preserve its orphaned shared lock byte-for-byte.
  const legacy = path.join(ROOT, 'src/film/v5/render.lock');
  if (fs.existsSync(legacy)) {
    const owner = read(legacy);
    if (owner.pid !== 26720 || owner.nonce !== 'c8f5a504-5742-4ba7-b592-e888a7613139') throw Error('Unrecognized shared render lock');
    try {process.kill(owner.pid, 0); throw Error('Legacy render owner is still active');}
    catch(error) {if(error.code !== 'ESRCH') throw error;}
  }
  const historical = path.join(ROOT, 'out/film-v5/V00/DC/r1/t14-render.lock');
  const revised = worldId === 'DC' && ['r2','r3'].includes(run);
  if(revised && fs.existsSync(historical)) throw Error('A T14 render lock exists; preserve it and refuse overlap');
  if(run==='r3' && fs.existsSync(path.join(ROOT,'out/film-v5/V00/DC/r2/t15-render.lock')))throw Error('A T15 render lock exists; refuse overlap');
  const target = revised ? path.join(ROOT, `out/film-v5/V00/DC/${run}/${run==='r3'?'t16':'t15'}-render.lock`) : historical, nonce = randomUUID();
  // One shared atomic lock for every V5 world. Never terminate or steal another render.
  fs.writeFileSync(target, JSON.stringify({pid: process.pid, nonce}), {flag: 'wx'});
  return () => {if (read(target).nonce === nonce) fs.unlinkSync(target);};
}

export async function render5(worldId, {preview = false, pilot = false, run = 'r1'} = {}) {
  if(pilot)preview=true;
  const plan = plan5(worldId);
  if (!/^r[1-9]\d*$/.test(run)) throw Error('Expected r<number>');
  if (!fs.existsSync(BROWSER)) throw Error('Installed Chrome required; browser download forbidden');
  const parent = path.join(ROOT, `out/film-v5/V00/${worldId}/${run}`);
  fs.mkdirSync(parent, {recursive: true});
  let output = parent;
  if (preview) {
    const qa = path.join(parent,'qa');fs.mkdirSync(qa,{recursive:true});
    let i=1;while(fs.existsSync(path.join(qa,`preview-${i}`)))i++;
    output=path.join(qa,`preview-${i}`);fs.mkdirSync(output);
  } else if (fs.existsSync(path.join(output, `V00-${worldId}.mp4`)) || fs.existsSync(path.join(output,'render-result.json'))) {
    throw Error('Existing delivery preserved; choose a new --run r<number>');
  }
  const release = lock(worldId,run);let browser;
  try {
    const inputs = sourceManifest();
    writeNew(path.join(output,'render-inputs.json'),inputs);
    writeNew(path.join(output,'plan.json'), {...plan, run, preview, concurrency: 1, browser: BROWSER, imageFormat: 'png', crf: 10, pixelFormat: 'yuv420p', colorSpace: 'bt601'});
    const serveUrl = path.join(output,'bundle');
    await bundle({entryPoint:path.join(ROOT,'src/index.ts'),rootDir:ROOT,outDir:serveUrl,publicDir:path.join(ROOT,'public'),
      enableCaching:false,gitSource:null,askAIEnabled:false,interactivityEnabled:false});
    browser=await openBrowser('chrome',{browserExecutable:BROWSER});
    const common={serveUrl,browserExecutable:BROWSER,puppeteerInstance:browser,
      onDownload:()=>{throw Error('External asset download forbidden');},onBrowserDownload:()=>{throw Error('Browser download forbidden');}};
    const compositions=await getCompositions(common),composition=compositions.find(c=>c.id===plan.compositionId);
    if(!composition || composition.durationInFrames!==2220 || composition.width!==960 || composition.height!==600 || composition.fps!==30)throw Error('Registered composition mismatch');
    writeNew(path.join(output,'compositions.json'),compositions.map(({id,width,height,fps,durationInFrames})=>({id,width,height,fps,durationInFrames})));
    fs.mkdirSync(path.join(output,'stills'));
    const evidence=[],contact=[],beats=[],sampled=new Map();
    const capture=async(frame,name)=>{
      if(sampled.has(frame))return sampled.get(frame);
      let measurement;
      await renderStill({...common,composition,frame,output:path.join(output,name),imageFormat:'png',overwrite:false,
        envVariables:{V5_CAPTURE:'1'},onBrowserLog:log=>{
          if(log.text.startsWith('V5_FRAME ')){const row=JSON.parse(log.text.slice(9));if(row.frame===frame)measurement=row;}
          else if(log.type==='error')throw Error(log.text);
        }});
      if(!measurement)throw Error(`No actual DOM evidence at ${frame}`);
      evidence.push({...measurement,file:name,sha256:hash(path.join(output,name))});sampled.set(frame,name);return name;
    };
    for(const cut of plan.cuts){
      const frame=cut.start+Math.floor(cut.frames*.7),name=await capture(frame,`stills/${cut.cutId}-70.png`);
      contact.push({file:name,label:`${cut.cutId} | ${frame} | 70%`});
      if(['C03','C06','C07','C08','C10','C11'].includes(cut.cutId.slice(-3))){
        const beat=cut.start+Math.floor(cut.frames*.9),file=await capture(beat,`stills/${cut.cutId}-90.png`);
        beats.push({file,label:`${cut.cutId} | ${beat} | 90%`});
      }
      if(worldId==='DC' && ['r2','r3'].includes(run) && cut.cutId.endsWith('C07')) {
        for(const local of [4,8,12,17,18,20,23,28,36,116,117,120,128,129,130,131,138,143,160])
          await capture(cut.start+local,`stills/${cut.cutId}-action-${local}.png`);
      }
      if(worldId==='DC' && run==='r3'){
        const colorFrames={C04:[0,50,95,99,100,105,120,135,149],C05:[0],C07:[100],C08:[0],C09:[0],C10:[60,70,71,76,81,86,91,96,101,110,119],C12:[0,20]};
        for(const local of colorFrames[cut.cutId.slice(-3)]??[])
          await capture(cut.start+local,`stills/${cut.cutId}-color-${local}.png`);
      }
      if(!preview){
        const chars=cut.lines.reduce((n,line)=>n+Array.from(line.text).length,0);
        for(const local of [...new Set([0,4,Math.max(0,Math.ceil((chars-1)*2.5)),cut.frames-1])])
          await capture(cut.start+local,`stills/${cut.cutId}-${local}.png`);
        const actionFrames={C05:[40,47,63,115,122,138],C07:[60,120],C08:[24,36,48,65],C10:[25,26,69,71,85]};
        for(const local of (worldId==='DC' && cut.cutId.endsWith('C07') ? [...new Set([...(actionFrames.C07??[]),...Array.from({length:17},(_,i)=>i*10),164])] : actionFrames[cut.cutId.slice(-3)]??[]))
          await capture(cut.start+local,`stills/${cut.cutId}-action-${local}.png`);
      }
      console.log(`CAPTURE ${worldId} ${cut.cutId}`);
    }
    // A fresh composition capture, never a copied historical PNG.
    if(sampled.has(2219))fs.copyFileSync(path.join(output,sampled.get(2219)),path.join(output,'last.png'),fs.constants.COPYFILE_EXCL);
    else await capture(2219,'last.png');
    writeNew(path.join(output,'frame-evidence.json'),evidence);
    const actions=evidence.filter(e=>e.file.includes('-action-')).map(e=>({file:e.file,label:`${e.cuts[0].cutId} | local ${e.cuts[0].frame}`}));
    writeNew(path.join(output,'sheets.json'),{contact,beats,actions});
    command('python',[path.join(ROOT,'src/film/v5/sheets.py'),output,path.join(ROOT,`public/art/film-v5/${worldId}`)]);
    if(!preview || pilot){
      let last=-1;
      const quiet=plan.cuts.find(c=>c.cutId==='V00_C09');
      await renderMedia({...common,composition,codec:'h264',crf:10,imageFormat:'png',pixelFormat:'yuv420p',colorSpace:'bt601',muted:true,enforceAudioTrack:false,concurrency:1,
        frameRange:pilot?[quiet.start,quiet.end]:undefined,
        outputLocation:path.join(output,`V00-${worldId}.mp4`),overwrite:false,onProgress:p=>{const n=Math.floor(p.progress*100);if(n!==last){last=n;console.log(`RENDER ${worldId} ${n}%`);}}});
      const video=path.join(output,`V00-${worldId}.mp4`);
      if(fs.statSync(video).size>30_000_000 || worldId==='DC' && run==='r2')command('ffmpeg',['-nostdin','-v','error','-n','-i',video,'-map','0:v:0','-an','-c:v','libx264','-crf','27','-preset','medium','-threads','1','-movflags','+faststart',path.join(output,`V00-${worldId}-small.mp4`)]);
    }
    if(JSON.stringify(inputs)!==JSON.stringify(sourceManifest()))throw Error('Render inputs changed during capture');
    const artifacts=fs.readdirSync(output).filter(n=>/\.(png|mp4)$/.test(n)).map(file=>({file,sha256:hash(path.join(output,file))}));
    writeNew(path.join(output,'render-result.json'),{status:'PASS',preview,pilot,frames:pilot?75:plan.frames,worldId,artifacts,lastSha256:hash(path.join(output,'last.png')),finishedAt:new Date().toISOString()});
    console.log(`${preview?'PREVIEW':'RENDER'} COMPLETE ${output}`);
    return output;
  } finally {try{if(browser)await browser.close({silent:true});}finally{release();}}
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [worldId,...flags]=process.argv.slice(2);let preview=false,pilot=false,run='r1';
  try{
    for(let i=0;i<flags.length;i++){if(flags[i]==='--preview')preview=true;else if(flags[i]==='--pilot')pilot=true;else if(flags[i]==='--run' && flags[i+1])run=flags[++i];else throw Error('Usage: render-v5.mjs K1..K8 [--preview|--pilot] [--run r1]');}
    await render5(worldId,{preview,pilot,run});
  }catch(error){console.error(error);process.exitCode=1;}
}
