import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const review=process.argv.includes('--review');
const out=path.join(root,'out/v00-draft5',review?'review-initial':'');
const browserExecutable='C:/Program Files/Google/Chrome/Application/chrome.exe';
const stills=[[80,'B1a'],[125,'B1b'],[200,'B1c'],[290,'B2a'],[340,'B2b'],[477,'B2c'],[564,'B3a'],[638,'B3b'],[699,'B3c'],
  [380,'B2b_portal'],[434,'B2c_merge'],[719,'V00_draft5_last'],[245,'typewriter-half'],
  [0,'black'],[300,'sleep-start'],[316,'sleep-settled'],[328,'lamp-off'],[350,'paper-x'],[399,'portal-inside'],[400,'dream-start'],[449,'fall-end'],[450,'map-start'],[470,'landing-touch'],[700,'restore-start'],[710,'restore-mid']];
fs.mkdirSync(out,{recursive:true});
for(const [,name]of stills)if(fs.existsSync(path.join(out,name+'.png')))throw new Error('Preserve output: '+name);
if(fs.existsSync(path.join(out,'V00_draft5_preview.mp4')))throw new Error('Preserve existing MP4');
if(!fs.existsSync(browserExecutable))throw new Error('Installed Chrome missing; downloads prohibited.');
let browser;
try {
  browser=await openBrowser('chrome',{browserExecutable});
  const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),rootDir:root,outDir:path.join(out,'bundle'),publicDir:path.join(root,'public'),enableCaching:false,gitSource:null,askAIEnabled:false,interactivityEnabled:false});
  const common={serveUrl,browserExecutable,puppeteerInstance:browser};
  const composition=await selectComposition({...common,id:'V00-draft5'});
  if(composition.width!==960||composition.height!==600||composition.fps!==30||composition.durationInFrames!==720)throw new Error('Draft5 contract mismatch');
  for(const [frame,name]of stills){
    await renderStill({...common,composition,frame,output:path.join(out,name+'.png'),imageFormat:'png',overwrite:false});
    console.log(`STILL ${name} frame=${frame}`);
  }
  const original=await selectComposition({...common,id:'V00-draft'});
  for(const [frame,name]of [[30,'legacy-study'],[359,'legacy-last']])await renderStill({...common,composition:original,frame,output:path.join(out,name+'.png'),imageFormat:'png',overwrite:false});
  if(!review){
    let previous=-1;
    await renderMedia({...common,composition,codec:'h264',pixelFormat:'yuv420p',crf:20,outputLocation:path.join(out,'V00_draft5_preview.mp4'),concurrency:1,muted:true,enforceAudioTrack:false,overwrite:false,
      onProgress:({progress})=>{const p=Math.floor(progress*10);if(p!==previous){previous=p;console.log(`RENDER ${p*10}%`);}}});
  }
  fs.writeFileSync(path.join(out,'render-result.json'),JSON.stringify({id:composition.id,width:960,height:600,fps:30,frames:720,stills,review},null,2),{flag:'wx'});
}catch(error){
  fs.writeFileSync(path.join(out,'render-error.log'),error.stack||String(error),{flag:'wx'});
  console.error(error);process.exitCode=1;
}finally{if(browser)await browser.close({silent:true});}
