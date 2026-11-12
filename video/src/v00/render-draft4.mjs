import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill, renderMedia} from '@remotion/renderer';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const review = process.argv.includes('--review');
const referencesOnly = process.argv.includes('--references-only');
const out = path.join(root, 'out/v00-draft4', review ? 'review-initial' : '');
const browserExecutable = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const stills = [[94,'V00_C01_mid'],[214,'V00_C02_land'],[252,'V00_C03_bubble'],
  [119,'V00_C01_last'],[239,'V00_C02_last'],[359,'V00_C03_last']];
const checks = [[30,'C01_study'],[70,'C01_ai'],[100,'C01_proof'],[150,'C02_sleep'],[185,'C02_fall'],[120,'C02_sleep_start'],[132,'C02_sleep_settled'],[142,'C02_lamp_off'],[145,'C02_z_start'],[158,'C02_sleep_to_fall'],[0,'C01_black'],[199,'C02_before_map'],[200,'C02_map_start'],[212,'C02_touch'],[6,'C01_subtitle6'],[126,'C02_subtitle6'],[310,'C03_exit'],[344,'C03_clear'],[345,'C03_restore_start'],[352,'C03_restore_mid']];
fs.mkdirSync(out,{recursive:true});
if(!referencesOnly) {
  for (const [, name] of [...stills,...checks]) if (fs.existsSync(path.join(out,`${name}.png`))) throw new Error(`Preserve existing output: ${name}`);
  if (fs.existsSync(path.join(out,'V00_draft4_preview.mp4'))) throw new Error('Preserve existing MP4');
}
if (!fs.existsSync(browserExecutable)) throw new Error('Installed Chrome missing. Downloads are prohibited.');
let browser;
try {
  browser = await openBrowser('chrome', {browserExecutable});
  const serveUrl = referencesOnly ? path.join(out,'bundle') : await bundle({entryPoint:path.join(root,'src/index.ts'),rootDir:root,
    outDir:path.join(out,'bundle'),publicDir:path.join(root,'public'),enableCaching:false,
    gitSource:null,askAIEnabled:false,interactivityEnabled:false});
  const common = {serveUrl,browserExecutable,puppeteerInstance:browser};
  const composition = await selectComposition({...common,id:'V00-draft'});
  if (composition.width!==960 || composition.height!==600 || composition.fps!==30 || composition.durationInFrames!==360)
    throw new Error('V00 preview contract mismatch');
  for (const [frame,name] of referencesOnly ? [] : [...stills,...checks]) {
    await renderStill({...common,composition,frame,output:path.join(out,`${name}.png`),imageFormat:'png',overwrite:false});
    console.log(`STILL ${name} frame=${frame}`);
  }
  for(const reference of ['background','world']) {
    const referenceComposition = await selectComposition({...common,id:'V00-draft',inputProps:{reference}});
    if(referenceComposition.props.reference !== reference) throw new Error('Reference props not resolved');
    await renderStill({...common,composition:referenceComposition,frame:359,inputProps:{reference},
      output:path.join(out,`reference-${reference}-verified.png`),imageFormat:'png',overwrite:false});
    console.log(`REFERENCE ${reference} resolved=${referenceComposition.props.reference}`);
  }
  if(!review && !referencesOnly) {
    let previous=-1;
    await renderMedia({...common,composition,codec:'h264',pixelFormat:'yuv420p',crf:20,
      outputLocation:path.join(out,'V00_draft4_preview.mp4'),concurrency:1,muted:true,
      enforceAudioTrack:false,overwrite:false,onProgress:({progress})=>{
        const tenth=Math.floor(progress*10);if(tenth!==previous){previous=tenth;console.log(`RENDER ${tenth*10}%`);}
      }});
  }
  fs.writeFileSync(path.join(out,referencesOnly ? 'render-reference-result.json' : 'render-result.json'),JSON.stringify({composition:{id:composition.id,width:960,height:600,fps:30,durationInFrames:360},stills,checks,review,referencesOnly},null,2),{flag:'wx'});
} catch(error) {
  const message=error.stack || String(error);
  fs.writeFileSync(path.join(out,'render-error.log'),message,{flag:'wx'});
  console.error(message);process.exitCode=1;
} finally {if(browser)await browser.close({silent:true});}
