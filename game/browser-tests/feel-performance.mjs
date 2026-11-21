import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {build} from '../world/node_modules/vite/dist/node/index.js';
const root=resolve('docs/evidence/cp19-r1/performance'),out=root+'/site';
await build({root,base:'./',configFile:false,publicDir:false,logLevel:'warn',cacheDir:root+'/cache',
  build:{outDir:out,emptyOutDir:false,target:'esnext'}});
const server=spawn(process.execPath,['docs/evidence/cp19-r1/preview.mjs',out],{windowsHide:true,stdio:['ignore','pipe','pipe']});
let browser;
try{
  const [line]=await once(server.stdout,'data'),url=line.toString().trim();
  browser=await chromium.launch({channel:'msedge'});const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
  const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{const a=new URL(r.request().url());if(/^https?:$/.test(a.protocol)&&a.origin!==new URL(url).origin){external.push(a.href);return r.abort();}return r.continue();});
  await page.goto(url);await page.waitForFunction(()=>window.ready);
  const control=await page.evaluate(()=>window.measure(false)),stress=await page.evaluate(()=>window.measure(true));
  function stats(rows){
    const intervals=rows.map(r=>r.interval).sort((a,b)=>a-b),draws=rows.map(r=>r.draw).sort((a,b)=>a-b);
    return {frames:rows.length,medianMs:intervals[Math.floor(rows.length/2)],p95Ms:intervals[Math.floor(rows.length*.95)],
      maxMs:intervals.at(-1),drawP95:draws[Math.floor(rows.length*.95)],drawMax:draws.at(-1),
      missed60Hz:intervals.reduce((n,t)=>n+Math.max(0,Math.round(t/(1000/60))-1),0)};
  }
  const report={method:'Isolated 1280x800 replay of shipped renderer, 2000x1120 backing. Five paired Q and heart-loss contacts. Natural campaign result is measured separately.',
    browser:browser.version(),control:stats(control),combined:stats(stress),overlap:stats(stress.filter(r=>r.overlap)),samples:{control,stress},errors,external};
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await writeFile(root+'/results.json',JSON.stringify(report,null,1));
  console.log(JSON.stringify(report.overlap));
}finally{await browser?.close();server.kill();}
