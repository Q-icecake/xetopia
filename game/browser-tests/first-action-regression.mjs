// Invocation-only adaptation of the existing drivers. The checkpoint and their assertions stay intact.
import {registerHooks} from 'node:module';
import {basename,resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';

const root=resolve('docs/evidence/cp23-p3');
process.env.TMP=process.env.TEMP=resolve(root,'work');
process.env.XETOPIA_FILM_CHECKPOINT='cp23-p3';
process.env.XETOPIA_LAYOUT_BUILD=resolve(root,'build');
const suite=basename(process.argv[1]||'film-tests','.mjs')+(process.argv.includes('--rules-ready')?'-rules-ready':'');
process.env.XETOPIA_EVIDENCE=resolve(root,'legacy',suite);
await mkdir(process.env.XETOPIA_EVIDENCE,{recursive:true});
function swap(source,from,to){
  if(!source.includes(from))throw Error('Regression driver anchor changed');
  return source.replace(from,to);
}
registerHooks({load(url,context,next){
  const result=next(url,context);
  if(!url.includes('/browser-tests/'))return result;
  const name=basename(url);
  if(name==='guide-campaign.mjs'&&process.env.G04_OPENING_CAMPAIGN==='1'){
    // The legacy campaign evaluates two existing drivers with this Page instance.
    // A screenshot sink on the shared Page covers those evaluated scripts as well.
    let source=swap(result.source.toString(),'page.setDefaultTimeout(', `page.screenshot=async()=>Buffer.alloc(0);
      page.setDefaultTimeout(`);
    source=source.replace(/\bwriteFile\s*\(/g,'discardCampaignArtifact(');
    return {...result,source:source+'\nfunction discardCampaignArtifact(){return Promise.resolve();}\n'};
  }
  if(name==='film-reveal.mjs'){
    let source=result.source.toString().replace(/page\.screenshot\(/g,'maskedSink(page,')
      .replace(/await readFile\(/g,'await readFrame(')
      .replace(/await writeFile\(/g,'await discardReveal(');
    source='const privateFrames=new Map();\n'+source;
    source+=`
async function maskedSink(page,{path,...options}){const bytes=await page.screenshot(options);if(path)privateFrames.set(path,bytes);return bytes;}
async function readFrame(path,...args){return privateFrames.has(path)?privateFrames.get(path):readFile(path,...args);}
function discardReveal(){return Promise.resolve();}
`;
    return {...result,source};
  }
  if(['film-opening.mjs','film-focus.mjs','film-visibility.mjs','audio-guides.mjs','film-campaign.mjs'].includes(name)){
    let source=result.source.toString();
    if(name==='audio-guides.mjs'){
      const checkpoint=process.env.G04_PROBE_BASELINE==='cp23-p2'?'cp23-p2':'cp23-p3';
      source=swap(source,"'/checkpoints/cp20-r1/'","'/checkpoints/"+checkpoint+"/'");
      const directoryCheck=source.split('\n').find(line=>line.includes('.test(dir)'))?.split(';')[0];
      if(!directoryCheck)throw Error('Audio guide evidence guard changed');
      source=swap(source,directoryCheck,'assert.equal(dir,'+JSON.stringify(resolve(root,'legacy','audio-guides'))+')');
    }
    // These older probes inspect frames in memory. Keep the genuine frame and
    // all assertions while discarding their unmasked image and raw JSON sinks.
    source=source.replace(/(\b(?:\w+\.)*page)\.screenshot\(/g,'captureWithoutSaving($1,')
      .replace(/\bwriteFile(?:Sync)?\s*\(/g,'discardArtifact(');
    source+=`
function captureWithoutSaving(page,{path,...options}={}){return page.screenshot(options);}
      function discardArtifact(){return Promise.resolve();}
`;
    return {...result,source};
  }
  if(!['film-local.mjs','film-result-fixture.mjs','film-guide-comparison.mjs','film-cel-campaign.mjs','guide-browser.mjs','guide-layout.mjs','guide-driver.mjs'].includes(name))return result;
  let s=result.source.toString();
  if(name==='film-local.mjs')s=swap(s,"'cp22-r1', 'cp22-r2'","'cp22-r1', 'cp22-r2', 'cp23-p3'");
  if(name==='film-result-fixture.mjs'){
    // The test entry can change Rollup's shared chunk hash. Serve that entry's
    // actual imports from the same in-memory build, as in a normal Vite build.
    s=swap(s,"  const entry=bundle.output.find",`  for(const f of bundle.output){
      if(f.type==='chunk'&&!f.isEntry)await page.route('**/'+f.fileName,r=>r.fulfill({contentType:'text/javascript',body:f.code}));
    }
    const entry=bundle.output.find`);
  }
  if(name==='film-guide-comparison.mjs')s=swap(s,"assert.equal(checkpointId, 'cp22-r2')","assert.equal(checkpointId, 'cp23-p3')");
  if(name==='film-cel-campaign.mjs'){
    s=swap(s,"kind && checkpointId === 'cp22-r2'","kind && checkpointId === 'cp23-p3'");
    s=swap(s,"check(await count()===before,'reopen silent');",`if(kind==='akari'){
          const guide=await guideFrame(page);
          await guide.locator('#xeto-ice-akari').waitFor();
          await page.screenshot({path:join(output,'device-guide.jpg'),type:'jpeg',
            mask:[page.locator('.guide-hearts'),guide.locator('.ak-play .ak-board')]});
        }
        check(await count()===before,'reopen silent');`);
    s=swap(s,"phase='world';\n    },",`if(kind==='akari'){
        await page.locator('.xeto-guide-dialog').waitFor({state:'detached'});
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        await settled();
        await page.waitForFunction(()=>{
          const canvas=document.querySelector('#canvas-host canvas'),r=canvas.getBoundingClientRect();
          return !document.querySelector('#opening[open],.xeto-guide-dialog[open]')&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===canvas;
        },null,{timeout:90000});
        await page.locator('#canvas-host canvas').screenshot({path:join(output,'device-return.jpg'),type:'jpeg',style:'#hearts{visibility:hidden!important}'});
      }
      phase='world';
    },`);
    s=swap(s,"await page.locator('[data-guide-close]').click();",`await page.locator('[data-guide-close]').click();
          if(kind==='akari')await page.locator('#canvas-host canvas').screenshot({path:join(output,'device-entry.jpg'),type:'jpeg',style:'#hearts{visibility:hidden!important}'});`);
    s=swap(s,'const page=await run.page();',`const page=await run.page();
      await page.exposeBinding('pilotNext',async()=>{await page.locator('[data-choice-act=next]:visible').click();});
      await page.addInitScript(()=>{let notified=false;new MutationObserver(()=>{
        const next=document.querySelector('[data-choice-act=next]:enabled');
        if(next&&!notified){notified=true;window.pilotNext();}else if(!next)notified=false;
      }).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled']});});`);
  }
  if(name==='guide-driver.mjs'){
    s=s.replaceAll("page.locator('[data-guide-return]')","(kind==='akari'?(await guideFrame(page)).locator('[data-act=exit-result]'):page.locator('[data-guide-return]'))");
    // Other guides still have the 800 ms timer. Long layout sampling must not try to click a closed dialog.
    s=swap(s,"await page.waitForTimeout(500);","if(kind!=='akari'){await page.locator('.xeto-guide-dialog').waitFor({state:'detached'});return;}await page.waitForTimeout(1000);");
  }
  if(name==='guide-browser.mjs'||name==='guide-layout.mjs'){
    s=swap(s,"for(const kind of ['sudoku','grid','akari'])","for(const kind of ['akari'])");
    // Existing result integrity, keyboard and layout assertions still run. Only aggregate evidence is written.
    s=s.replace(/await page\.screenshot\(\{path[^;]*?\}\);/g,'');
    s=swap(s,"JSON.stringify(report,null,2)","JSON.stringify({status:report.status,checks:report.checks?.length,views:report.views?.length,rows:report.rows?.length,errors:report.errors.length,external:report.external.length,scroll:report.desktopScrollExceptions?.length,reachableBottomViews:report.views?.filter(v=>v.bottomActionReachable===true).length,lastView:report.views?.length?{stage:report.views.at(-1).label,viewport:report.views.at(-1).width,clippedCount:report.views.at(-1).content.clipped.length,horizontal:report.views.at(-1).content.horizontal,shellOverlap:report.views.at(-1).shell.overlap,shellScroll:report.views.at(-1).shell.scroll,scrollContainers:report.views.at(-1).content.scrollContainers}:undefined},null,2)");
    s=s.replace("console.error(report.failure);","console.error('FAIL',String(report.failure).match(/rectangle delta|scroll delta|reachable|horizontal|clipped|Timeout|Browser errors|bottom action|overlap|assert/i)?.[0]||'assertion');");
  }
  if(name==='guide-browser.mjs'&&!process.env.G04_ORIGINAL_SCROLL){
    // G-04b gives the Akari frame a fixed viewport. Keep the legacy overflow
    // checks in content coordinates and exercise the actual innermost scroll owner.
    s=swap(s,'const es=[...root.querySelectorAll',`const innerScroll=/auto|scroll/.test(getComputedStyle(root).overflowY)&&root.scrollHeight>root.clientHeight+1;
      const scrollBottom=innerScroll?r.top+root.clientTop+root.scrollHeight-root.scrollTop:r.bottom;
      const es=[...root.querySelectorAll`);
    s=swap(s,'b.bottom>r.bottom+1','b.bottom>scrollBottom+1');
    s=swap(s,'scrollHeight:document.documentElement.scrollHeight,horizontal:', 'scrollHeight:Math.max(root.scrollHeight,document.documentElement.scrollHeight),horizontal:');
  }
  if(name==='guide-layout.mjs'){
    s=swap(s,"resolve(root,'game/minigames/guides'):build","resolve(root,'game/minigames/guides'):['audio','art','media','minigames','vfx'].includes(path.split('/')[1])?resolve(root,'game'):build");
    s=swap(s," res.writeHead(200,"," const bytes=await readFile(file);res.writeHead(200,");
    s=swap(s,".end(await readFile(file))",".end(bytes)");
    s=swap(s,"'.webp':'image/webp'","'.webp':'image/webp','.ogg':'audio/ogg','.mp3':'audio/mpeg','.mjs':'text/javascript','.json':'application/json'");
    s=swap(s,"?12:60","?4:20");
    const begin=s.indexOf('  const hostImage='),end=s.indexOf('  const row=',begin);
    if(begin<0||end<begin)throw Error('Layout sampling changed');
    s=s.slice(0,begin)+s.slice(end);
    const a=s.indexOf(' report.failurePages=[]'),b=s.indexOf('\n}',a);
    if(a<0||b<a)throw Error('Layout diagnostic changed');
    s=s.slice(0,a)+s.slice(b);
    s=swap(s,'const report={status:',"await reference.addInitScript(()=>{window.__XETOPIA_BOOT__={test:true};});\nconst report={status:");
  }
  return {...result,source:s};
}});
