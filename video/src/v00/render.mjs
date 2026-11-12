import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill, renderMedia} from '@remotion/renderer';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.join(root, 'out/v00-draft');
const browserExecutable = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const stills = [[60,'V00_C01_mid'],[46+120,'V00_C02_land'],[80+240,'V00_C03_bubble'],
  [119,'V00_C01_last'],[239,'V00_C02_last'],[359,'V00_C03_last']];
const targets = [...stills.map(([,name])=>`${name}.png`),'V00_draft1_preview.mp4'];
for (const target of targets) if (fs.existsSync(path.join(out,target))) throw new Error(`Preserve existing output: ${target}`);
if (!fs.existsSync(browserExecutable)) throw new Error('Installed Chrome missing. Downloads are prohibited.');
let browser;
try {
  // Explicit local browser; no install, browser download, Git discovery or disk bundle cache.
  browser = await openBrowser('chrome', {browserExecutable});
  const serveUrl = await bundle({entryPoint:path.join(root,'src/index.ts'),rootDir:root,
    outDir:path.join(out,'bundle'),publicDir:path.join(root,'public'),enableCaching:false,
    gitSource:null,askAIEnabled:false,interactivityEnabled:false});
  const common = {serveUrl,browserExecutable,puppeteerInstance:browser};
  const composition = await selectComposition({...common,id:'V00-draft'});
  if (composition.width!==960 || composition.height!==600 || composition.fps!==30 || composition.durationInFrames!==360)
    throw new Error('V00 preview contract mismatch');
  for (const [frame,name] of stills) {
    await renderStill({...common,composition,frame,output:path.join(out,`${name}.png`),imageFormat:'png',overwrite:false});
    console.log(`STILL ${name} frame=${frame}`);
  }
  let previous=-1;
  await renderMedia({...common,composition,codec:'h264',pixelFormat:'yuv420p',crf:20,
    outputLocation:path.join(out,'V00_draft1_preview.mp4'),concurrency:1,muted:true,
    enforceAudioTrack:false,overwrite:false,onProgress:({progress})=>{
      const tenth=Math.floor(progress*10);if(tenth!==previous){previous=tenth;console.log(`RENDER ${tenth*10}%`);}
    }});
  fs.writeFileSync(path.join(out,'render-result.json'),JSON.stringify({composition:{id:composition.id,width:960,height:600,fps:30,durationInFrames:360},stills},null,2),{flag:'wx'});
} catch(error) {
  const message=error.stack || String(error);
  fs.writeFileSync(path.join(out,'render-error.log'),message,{flag:'wx'});
  console.error(message);process.exitCode=1;
} finally {if(browser)await browser.close({silent:true});}
