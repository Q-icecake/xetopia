import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { chromium } from 'playwright';

const here=dirname(fileURLToPath(import.meta.url)),repo=resolve(here,'../..');
const suite=process.argv[2]??'all';
if(!['all','campaign','regressions','visual','puzzles','experience','scene','qa','motion','course-sudoku','course-lifecycle','course-boards','courses'].includes(suite))throw Error('Unknown test suite');
const baseURL=process.env.XETOPIA_URL??'http://127.0.0.1:5173/checkpoints/cp15-r1/';
const outputDir=resolve(repo,process.env.XETOPIA_EVIDENCE??'docs/evidence/cp15/reproduced');
await mkdir(outputDir,{recursive:true});
const browser=await chromium.launch({channel:process.env.XETOPIA_BROWSER??'chrome',headless:process.env.XETOPIA_HEADLESS!=='0'});
const context=await browser.newContext({viewport:{width:Number(process.env.XETOPIA_WIDTH??960),height:Number(process.env.XETOPIA_HEIGHT??600)},deviceScaleFactor:Number(process.env.XETOPIA_DPR??1)}),page=await context.newPage(),reports=[];
page.setDefaultTimeout(15000);
async function run(name,file){
  const code=await readFile(resolve(here,'../verification',file),'utf8');
  const fn=runInNewContext('('+code.trim()+')',{URL,console,setTimeout,clearTimeout});
  const result=await fn(page,{baseURL,outputDir});
  await writeFile(resolve(outputDir,name+'.json'),JSON.stringify(result,null,2)+'\n');
  reports.push({name,status:result.status,checks:result.checks??result.checkCount,failure:result.failure});
  console.log(JSON.stringify(reports.at(-1)));
  if(result.status!=='passed')throw Error(name+' failed: '+result.failure);
}
const suiteStartedAt=Date.now();
try{
  if(suite==='all'||suite==='qa'||suite==='courses'||suite==='course-boards')await run('course-boards','course-boards.playwright.js');
  if(suite==='all'||suite==='qa'||suite==='courses'||suite==='course-lifecycle')await run('course-lifecycle','course-lifecycle.playwright.js');
  if(suite==='all'||suite==='qa'||suite==='courses'||suite==='course-sudoku')await run('course-sudoku','course-sudoku.playwright.js');
  if(suite==='motion')await run('x-motion','x-motion.playwright.js');
  if(suite==='all'||suite==='campaign'){
    await run('campaign-to-boss','experience-campaign.playwright.js');
    // Continue this exact page and run identity; never load a standalone boss fixture here.
    await run('boss-ending-newgame','experience-boss.playwright.js');
  }
  if(suite==='all'||suite==='qa'||suite==='regressions')await run('regressions','art-regressions.playwright.js');
  if(suite==='all'||suite==='qa'||suite==='visual')await run('visual','art-visual.playwright.js');
  if(suite==='all'||suite==='qa'||suite==='experience')await run('dynamic-experience','experience-ui.playwright.js');
  if(suite==='all'||suite==='qa'||suite==='scene'){
    await run('scene-guidance','scene-ui.playwright.js');
    await run('scene-built','scene-built.playwright.js');
  }
  if(suite==='all'||suite==='qa'||suite==='puzzles'){
    await run('boards-and-choice','art-puzzles.playwright.js');
    // Legacy host proof flow is retained as a historical scenario; current course is checked above.
  }
}catch(error){process.exitCode=1;console.error(error.message);}
finally{await writeFile(resolve(outputDir,'run-summary.json'),JSON.stringify({baseURL,suite,wallMs:Date.now()-suiteStartedAt,reports},null,2)+'\n');await browser.close();}
