// Local format/size conversion using the already installed browser. No downloads.
import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(import.meta.dirname,'../..'),out=resolve(root,'game/minigames/assets/quiz');
const hash=b=>createHash('sha256').update(b).digest('hex');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:process.env.XETOPIA_BROWSER||'msedge',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1280,height:800}}),assets=[];
 for(const stage of ['gyaru','island','ice','horror']) {
  const source=`game/art/generated/${stage}-background-v${stage==='horror'?2:1}.png`;
  await page.goto(pathToFileURL(resolve(root,source)).href);
  const result=await page.evaluate(async()=>{
   const img=document.querySelector('img');await img.decode();const canvas=document.createElement('canvas');
   canvas.width=1280;canvas.height=Math.round(img.naturalHeight*1280/img.naturalWidth);
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
   return {sourceWidth:img.naturalWidth,sourceHeight:img.naturalHeight,width:canvas.width,height:canvas.height,data:canvas.toDataURL('image/webp',.73)};
  });
  const bytes=Buffer.from(result.data.split(',')[1],'base64');delete result.data;
  const destination=`game/minigames/assets/quiz/${stage}-backdrop.webp`;
  await writeFile(resolve(root,destination),bytes);
  assets.push({stage,source,sourceSha256:hash(await readFile(resolve(root,source))),destination,sha256:hash(bytes),bytes:bytes.length,...result});
 }
 await writeFile(resolve(out,'provenance.json'),JSON.stringify({method:'Chromium Canvas2D resize + image/webp quality 0.73',channel:process.env.XETOPIA_BROWSER||'msedge',browser:browser.version(),script:'game/browser-tests/quiz-theme-assets.mjs',assets},null,2)+'\n');
 const handoff='C:/Users/q_ice/Desktop/XETOPIA_GUIDE_HANDOFF_2026-11-12';
 for(const [stage,round] of [['gyaru','round-9'],['ice','akari-round-5'],['island','grid-round-4']]) {
  await page.goto(pathToFileURL(`${handoff}/builds/${round}/run-latest.html`).href);await page.waitForTimeout(300);
  await page.screenshot({path:resolve(root,`docs/evidence/t14-quiz-theme/reference-${stage}.png`),fullPage:true});
 }
 console.log(JSON.stringify({assets:assets.map(a=>({stage:a.stage,width:a.width,height:a.height,bytes:a.bytes})),references:3}));
} finally {await browser.close();}
