import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const out=path.join(root,'out/v00-draft7');
const browserExecutable='C:/Program Files/Google/Chrome/Application/chrome.exe';
const stills=[[103,'B1a'],[198,'B1b'],[299,'B1c'],[389,'B2a'],[469,'B2b'],[530,'B2c1'],[610,'B2c2'],[698,'B3a'],[789,'B3b'],[881,'B3c'],[52,'B1a_relay'],[152,'B1b_podium'],[343,'B2a_ai_runner'],[429,'B2b_baton_break'],[770,'B3b_pieces_to_chests'],[899,'V00_draft7_last'],[575,'merge-check'],[603,'landing-check'],[344,'gamma-check'],[890,'restore-check']];
fs.mkdirSync(out,{recursive:true});
for(const [,n]of stills)if(fs.existsSync(path.join(out,n+'.png')))throw new Error('Preserve output: '+n);
if(fs.existsSync(path.join(out,'V00_draft7_preview.mp4')))throw new Error('Preserve existing MP4');
let browser;
try{
  if(!fs.existsSync(browserExecutable))throw new Error('Installed Chrome missing; downloads prohibited.');
  // Exactly the existing local-browser launch: no sandbox flags, install or fallback.
  browser=await openBrowser('chrome',{browserExecutable});
  const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),rootDir:root,outDir:path.join(out,'bundle'),publicDir:path.join(root,'public'),enableCaching:false,gitSource:null,askAIEnabled:false,interactivityEnabled:false});
  const common={serveUrl,browserExecutable,puppeteerInstance:browser};
  const composition=await selectComposition({...common,id:'V00-draft7'});
  if(composition.width!==960||composition.height!==600||composition.fps!==30||composition.durationInFrames!==900)throw new Error('Draft7 contract mismatch');
  for(const [frame,name]of stills){await renderStill({...common,composition,frame,output:path.join(out,name+'.png'),imageFormat:'png',overwrite:false});console.log(`STILL ${name} frame=${frame}`);}
  for(const [id,frame,name]of [['V00-draft6',719,'legacy6-last'],['V00-draft6',200,'legacy6-proof'],['V00-draft5',719,'legacy5-last'],['V00-draft',359,'legacy1-last']]){
    const previous=await selectComposition({...common,id});await renderStill({...common,composition:previous,frame,output:path.join(out,name+'.png'),imageFormat:'png',overwrite:false});
  }
  let progress=-1;
  await renderMedia({...common,composition,codec:'h264',pixelFormat:'yuv420p',crf:20,outputLocation:path.join(out,'V00_draft7_preview.mp4'),concurrency:1,muted:true,enforceAudioTrack:false,overwrite:false,onProgress:p=>{const n=Math.floor(p.progress*10);if(n!==progress){progress=n;console.log(`RENDER ${n*10}%`);}}});
  fs.writeFileSync(path.join(out,'render-result.json'),JSON.stringify({id:'V00-draft7',width:960,height:600,fps:30,frames:900,stills},null,2),{flag:'wx'});
}catch(error){fs.writeFileSync(path.join(out,'render-error.log'),error.stack||String(error),{flag:'wx'});console.error(error);process.exitCode=1;}
finally{if(browser)await browser.close({silent:true});}
