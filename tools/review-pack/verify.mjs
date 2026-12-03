import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
import {chromium} from '../../game/browser-tests/node_modules/playwright/index.mjs';
const root=resolve(import.meta.dirname,'../..'),out=resolve(root,'deliverables/minigame-review-20261111'),evidence=resolve(out,'verification');
await mkdir(evidence,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const context=await browser.newContext({viewport:{width:960,height:600},offline:true});
const page=await context.newPage();page.setDefaultTimeout(15000);
const requests=[],errors=[],results=[];
page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
page.on('pageerror',e=>errors.push(e.message));
const names={sudoku:'스도쿠',grid:'전력망',akari:'아카리'};
const goto=page.goto.bind(page);
try{
 for(const[kind,name]of Object.entries(names)){
  await goto(pathToFileURL(resolve(out,`XETOPIA_${name}.html`)).href);
  await page.waitForSelector('dialog[open]');
  if(!(await page.locator('#preview-status').textContent()).startsWith(name))throw Error('Wrong default '+kind);
  await page.screenshot({path:resolve(evidence,kind+'-start.png')});
 }
 results.push({name:'defaults',status:'passed',checks:3});
 page.goto=(url,opts)=>goto(pathToFileURL(resolve(out,`XETOPIA_${names[new URL(url).searchParams.get('puzzle')]}.html`)).href,opts);
 for(const suite of ['course-boards','course-sudoku']){
  const code=await readFile(resolve(root,'game/verification/'+suite+'.playwright.js'),'utf8');
  const fn=runInNewContext('('+code.trim()+')',{URL,console,setTimeout,clearTimeout});
  const result=await fn(page,{baseURL:'http://local.test/',outputDir:evidence});
  results.push({name:suite,...result});console.log(suite+': '+result.status+' '+result.checks.length+' checks');
 }
 const manifest=JSON.parse(await readFile(resolve(out,'source-manifest.json'),'utf8'));
 for(const[p,expected]of Object.entries(manifest.hashes)){
  const actual=createHash('sha256').update(await readFile(resolve(root,'game/checkpoints/cp15-r1',p))).digest('hex');
  if(actual!==expected)throw Error('Source changed: '+p);
 }
 if(requests.length||errors.length)throw Error('Network requests or page errors');
 results.push({name:'source-preservation-and-offline',status:'passed',sourceFiles:Object.keys(manifest.hashes).length,requests,errors});
}catch(e){results.push({name:'failure',status:'failed',error:e.stack});process.exitCode=1;console.error(e);}
finally{await writeFile(resolve(evidence,'report.json'),JSON.stringify({browser:'Edge',protocol:'file:',offline:true,results},null,2)+'\n');await browser.close();}
