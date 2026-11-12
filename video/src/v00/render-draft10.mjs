import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const base=path.join(root,'out/v00-draft10');
const review=process.argv.find(v=>v.startsWith('--review='))?.split('=')[1];
if(review&&!/^\d+$/.test(review))throw Error('Numeric local review revision required');
const out=review?path.join(base,'review10-'+review):base;
const browserExecutable='C:/Program Files/Google/Chrome/Application/chrome.exe';
const beats=[[72,'B1a'],[169,'B1b'],[276,'B1c'],[330,'B2a'],[440,'B2b'],[523,'B2c1'],[575,'B2c2'],[660,'B3a'],[759,'B3b'],[917,'B3c']];
const story=[[52,'B1a_handoff'],[81,'B1a_track'],[151,'B1b_podium'],[201,'B1c_matchcut'],[275,'B1c_timelapse'],[330,'B2a_overtake'],[355,'B2a_proof'],[431,'B2b_break'],[524,'B2c1_vortex'],[566,'B2c2_fall'],[655,'B3a_inset'],[716,'B3b_path'],[758,'B3b_chest1'],[793,'B3b_chest2'],[925,'B3c_hold']];
const extra=[[170,'B1b_empty_podium'],[764,'B3b_chest1_real'],[799,'B3b_chest2_real'],...Array.from({length:14},(_,i)=>[Math.min(215,190+i*2),'transition10-'+Math.min(215,190+i*2)])];
const compare=[0,52,72,99,190,194,200,215,216,240,294,300,330,355,380,400,470,540,600,630,700,716,739,764,799,810,900,930,959];
const fixes=[170,201,764,799,330];
const runners=Array.from({length:14},(_,i)=>[100+i*5,'runners10-'+(100+i*5)]);
const stills=review?[...runners,[99,'before'],[166,'continuation'],[189,'retired'],[190,'unchanged'],[355,'proof'],[793,'chest2'],[603,'landing'],[959,'last'],...extra]:[...beats,...story,...extra,...runners,...compare.map(f=>[f,'sample10-'+f]),...fixes.map(f=>[f,'fix10-'+f]),[959,'V00_draft10_last'],[344,'gamma-check10'],[603,'landing-check10'],[930,'restore-check10']];
fs.mkdirSync(out,{recursive:true});
for(const [,name]of stills)if(fs.existsSync(path.join(out,name+'.png')))throw Error('Preserve existing output: '+name);
if(fs.existsSync(path.join(out,'V00_draft10_preview.mp4')))throw Error('Preserve existing preview');
let browser;const begin=Date.now();
try{
 if(!fs.existsSync(browserExecutable))throw Error('Installed Chrome missing; downloads forbidden');
 browser=await openBrowser('chrome',{browserExecutable});
 // Existing local renderer only. No install, download, git lookup or sandbox overrides.
 const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),rootDir:root,outDir:path.join(out,'bundle10'),publicDir:path.join(root,'public'),enableCaching:false,gitSource:null,askAIEnabled:false,interactivityEnabled:false});
 const common={serveUrl,browserExecutable,puppeteerInstance:browser};
 const composition=await selectComposition({...common,id:'V00-draft10'});
 if(composition.width!==960||composition.height!==600||composition.fps!==30||composition.durationInFrames!==960)throw Error('Draft-10 composition contract mismatch');
 for(const [frame,name]of stills){await renderStill({...common,composition,frame,output:path.join(out,name+'.png'),imageFormat:'png',overwrite:false});console.log(`STILL ${name} frame=${frame}`);}
 if(!review){
  const draft9=await selectComposition({...common,id:'V00-draft9'});
  const draft8=await selectComposition({...common,id:'V00-draft8'});
  for(const frame of compare)await renderStill({...common,composition:draft9,frame,output:path.join(out,'baseline9-'+frame+'.png'),imageFormat:'png',overwrite:false});
  for(const frame of fixes)await renderStill({...common,composition:draft8,frame,output:path.join(out,'baseline8-'+frame+'.png'),imageFormat:'png',overwrite:false});
  const old=await selectComposition({...common,id:'V00-draft6'});
  await renderStill({...common,composition:old,frame:719,output:path.join(out,'legacy6-last10.png'),imageFormat:'png',overwrite:false});
  const mediaStart=Date.now();let previous=-1;
  await renderMedia({...common,composition,codec:'h264',pixelFormat:'yuv420p',crf:18,outputLocation:path.join(out,'V00_draft10_preview.mp4'),concurrency:1,muted:true,enforceAudioTrack:false,overwrite:false,onProgress:p=>{const n=Math.floor(p.progress*20);if(n!==previous){previous=n;console.log(`RENDER ${n*5}% elapsed=${((Date.now()-mediaStart)/1000).toFixed(1)}s`);}}});
  fs.writeFileSync(path.join(out,'render-result10.json'),JSON.stringify({status:'PASS',id:'V00-draft10',width:960,height:600,fps:30,frames:960,mediaSeconds:(Date.now()-mediaStart)/1000,totalSeconds:(Date.now()-begin)/1000,browserExecutable,beats,story,stills},null,2),{flag:'wx'});
 }
 console.log(`COMPLETE ${((Date.now()-begin)/1000).toFixed(1)}s`);
}catch(error){fs.writeFileSync(path.join(out,'render-error10.log'),error.stack||String(error),{flag:'wx'});console.error(error);process.exitCode=1;}
finally{if(browser)await browser.close({silent:true});}
