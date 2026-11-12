import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {mergeTiming6} from './timing6.ts';
import {splitBeats5,framesPerCharacter} from './beats5.ts';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const review=process.argv.includes('--review');
const out=path.join(root,'out/v00-draft6',review?'review-initial':process.argv.includes('--revision1')?'revision1':'');
const browserExecutable='C:/Program Files/Google/Chrome/Application/chrome.exe';
const story=JSON.parse(fs.readFileSync(path.join(root,'../story_handoff_cp15/XETOPIA_APPROVED_STORY.json'),'utf8')).scenes[0];
const timing=mergeTiming6(splitBeats5(story.cuts[1].subtitle,1)[2],framesPerCharacter);
const stills=[[80,'B1a'],[125,'B1b'],[200,'B1c'],[290,'B2a'],[340,'B2b'],[477,'B2c'],[564,'B3a'],[638,'B3b'],[699,'B3c'],
  [150,'B1c_contrast'],[timing.merge,'B2c_merge'],[473,'B2c_landing'],[638,'B3b_broken'],[719,'V00_draft6_last'],
  [140,'contrast-start'],[160,'contrast-end'],[420,'merge-follow'],[timing.merge-1,'merge-before'],[timing.merge+3,'merge-ring'],[449,'merge-after'],
  [570,'effects-start'],[584,'effects-second'],[598,'effects-third'],[612,'effects-held'],[700,'restore-start'],[710,'restore-mid']];
fs.mkdirSync(out,{recursive:true});
for(const [,name]of stills)if(fs.existsSync(path.join(out,name+'.png')))throw new Error('Preserve output: '+name);
if(fs.existsSync(path.join(out,'V00_draft6_preview.mp4')))throw new Error('Preserve existing MP4');
if(!fs.existsSync(browserExecutable))throw new Error('Installed Chrome missing; downloads prohibited.');
let browser;
try {
  browser=await openBrowser('chrome',{browserExecutable});
  const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),rootDir:root,outDir:path.join(out,'bundle'),publicDir:path.join(root,'public'),enableCaching:false,gitSource:null,askAIEnabled:false,interactivityEnabled:false});
  const common={serveUrl,browserExecutable,puppeteerInstance:browser};
  const composition=await selectComposition({...common,id:'V00-draft6'});
  if(composition.width!==960||composition.height!==600||composition.fps!==30||composition.durationInFrames!==720)throw new Error('Draft6 contract mismatch');
  for(const [frame,name]of stills){
    await renderStill({...common,composition,frame,output:path.join(out,name+'.png'),imageFormat:'png',overwrite:false});
    console.log(`STILL ${name} frame=${frame}`);
  }
  const previous=await selectComposition({...common,id:'V00-draft5'});
  for(const [frame,name]of [[200,'legacy5-proof'],[434,'legacy5-merge'],[638,'legacy5-broken'],[719,'legacy5-last']]){
    await renderStill({...common,composition:previous,frame,output:path.join(out,name+'.png'),imageFormat:'png',overwrite:false});
  }
  if(!review){
    let previousProgress=-1;
    await renderMedia({...common,composition,codec:'h264',pixelFormat:'yuv420p',crf:20,outputLocation:path.join(out,'V00_draft6_preview.mp4'),concurrency:1,muted:true,enforceAudioTrack:false,overwrite:false,
      onProgress:({progress})=>{const p=Math.floor(progress*10);if(p!==previousProgress){previousProgress=p;console.log(`RENDER ${p*10}%`);}}});
  }
  fs.writeFileSync(path.join(out,'render-result.json'),JSON.stringify({id:composition.id,width:960,height:600,fps:30,frames:720,stills,timing,review},null,2),{flag:'wx'});
}catch(error){
  fs.writeFileSync(path.join(out,'render-error.log'),error.stack||String(error),{flag:'wx'});
  console.error(error);process.exitCode=1;
}finally{if(browser)await browser.close({silent:true});}
