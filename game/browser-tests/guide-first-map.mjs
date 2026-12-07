import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {CORNER_CELLS,RING_CELLS} from '../logic/rules.mjs';

process.env.XETOPIA_FILM_CHECKPOINT='cp24-r2';
const {localBrowser,evidence}=await import('./film-local.mjs');
const {roots,keys,guideFrame,solveGuide}=await import('./guide-driver.mjs');
const sizes=[[1920,1080],[1366,768],[1280,720],[1024,768],[800,600],[844,390],[1180,820]];
const rootId=roots.sudoku, stateKey=keys.sudoku;
const areaCells=[...CORNER_CELLS,...RING_CELLS].map(([r,c])=>r*9+c);
const folder=join(evidence,'guide');
const source=await readFile('game/minigames/guides/sudoku/guide-fragment.html','utf8');
const phases=source.match(/const phases=\[([^\]]+)\]/)[1].match(/[a-z][a-z0-9-]*/g);

// Keep actual first-visit snapshots inside the preview page. The approved guide validates
// progression when reopening a phase. A read-only adapter lets the result remain on screen.
function rememberVisits(key){
  if(top!==window)return;
  const states=new Map();
  Object.defineProperty(HTMLIFrameElement.prototype,'__xetoGuideAPI',{configurable:true,set(api){
    const remember=widget=>{const phase=widget?.privateContent?.[key]?.phase;
      if(phase&&!states.has(phase))states.set(phase,structuredClone(widget));};
    remember(api.widgetState);
    const save=api.setWidgetState.bind(api);
    api.setWidgetState=widget=>{remember(widget);return save(widget);};
    Object.defineProperty(this,'__xetoGuideAPI',{value:api,writable:true,configurable:true});
  }});
  window.i07Review=(frame,phase)=>{
    const widget=states.get(phase);
    if(!widget)throw Error('Phase did not occur in the guide');
    frame.__xetoGuideAPI={get widgetState(){return structuredClone(widget);},setWidgetState(){return Promise.resolve();}};
    frame.srcdoc=frame.srcdoc;
  };
}
async function showPhase(page,phase){
  await page.locator('iframe.xeto-guide-frame').evaluate((frame,phase)=>window.i07Review(frame,phase),phase);
  const f=await guideFrame(page);
  await f.locator('#'+rootId+'[data-phase="'+phase+'"]').waitFor();
  return f;
}
async function size(page,frame,width,height){
  await page.setViewportSize({width,height});
  await frame.evaluate(async()=>{
    scrollTo(0,0); await document.fonts.ready;
    await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
  });
}
function geometry({phase,key,extreme}){
  const root=document.getElementById('xeto-gyaru-reasoning'),coach=root.querySelector('.gg-coach');
  const board=coach.closest('.gg-board'),target=board.querySelector('.gg-next');
  const area=[...board.querySelectorAll('.gg-'+phase)];
  const state=window.openai.widgetState.privateContent[key];
  if(root.dataset.phase!==phase||!['corner','ring'].includes(phase))throw Error('Guide phase changed');
  if(state[phase]?.length||board.querySelector('.gg-counted.gg-'+phase))throw Error('Guide already marked');
  if(!target||area.length!==16)throw Error('Guide target or counting area missing');
  const animation=coach.getAnimations().find(a=>a.animationName==='gg-coach-tap');
  if(animation){animation.pause();animation.currentTime=animation.effect.getTiming().duration*extreme;}
  const rect=e=>e.getBoundingClientRect(),body=rect(coach);
  // CSSOM exposes the computed pseudo style. A nonpainting twin gives its rotated border box.
  const style=getComputedStyle(coach,'::before'),probe=document.createElement('i');
  for(const prop of ['position','box-sizing','left','right','top','bottom','width','height','border',
    'padding','margin','rotate','translate','transform','transform-origin']){
    probe.style.setProperty(prop,style.getPropertyValue(prop));
  }
  probe.style.visibility='hidden';coach.append(probe);
  const tail=rect(probe);probe.remove();
  const overlap=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*
    Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
  const shared={left:Math.max(body.left,tail.left),right:Math.min(body.right,tail.right),
    top:Math.max(body.top,tail.top),bottom:Math.min(body.bottom,tail.bottom)};
  const hit=e=>overlap(body,rect(e))+overlap(tail,rect(e))-overlap(shared,rect(e));
  const fixed=!!document.querySelector('style[data-sudoku-coach]');
  const tip=fixed&&phase==='corner'?[tail.left,(tail.top+tail.bottom)/2]:
    [(tail.left+tail.right)/2,fixed?tail.bottom:tail.top];
  const t=rect(target),gap=Math.hypot(Math.max(0,t.left-tip[0],tip[0]-t.right),Math.max(0,t.top-tip[1],tip[1]-t.bottom));
  return {cells:area.length,overlapPx2:Math.max(...area.map(hit)),targetPx2:hit(target),tipGap:gap,
    inside:[body,tail].every(b=>b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight),
    controlsPx2:Math.max(0,...[...root.querySelectorAll('h1,h2,h3,.gg-prompt,.gg-subtitle,.gg-region-label,.gg-dock,button:not(.gg-cell)')].map(hit))};
}
function auditPhase(indices){
  const root=document.getElementById('xeto-gyaru-reasoning');
  const marked=[...root.querySelectorAll('.gg-board')].flatMap(board=>{
    const cells=[...board.children].filter(c=>c.matches('.gg-cell'));
    return indices.map(i=>cells[i]).filter(Boolean);
  });
  const overlaps=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
  const covered=new Set(),borders=new Set();
  for(const box of root.querySelectorAll('.gg-help,.gg-help-body,.gg-dock,.gg-counter-step,.gg-increment,.gg-region-label,.gg-thought-rail,.gg-board-hint,.gg-unit-box b,.gg-prompt,.gg-group-marker b')){
    if(!box.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
    const a=box.getBoundingClientRect(),name=box.className||box.parentElement.className.split(' ')[0];
    for(const cell of marked){
      const b=cell.getBoundingClientRect();
      if(!overlaps(a,b))continue;
      borders.add(name);
      const range=document.createRange();range.selectNodeContents(cell);
      if([...range.getClientRects()].some(g=>overlaps(a,g)))covered.add(name);
    }
  }
  const badges=[...root.querySelectorAll('.gg-unit-box b')];
  let badgePairs=0,outsideFrame=0;
  for(const [i,badge] of badges.entries()){
    const b=badge.getBoundingClientRect(),f=badge.closest('.gg-frame').getBoundingClientRect();
    if(b.left<f.left||b.right>f.right||b.top<f.top||b.bottom>f.bottom)outsideFrame++;
    if(badges.slice(i+1).some(e=>overlaps(b,e.getBoundingClientRect())))badgePairs++;
  }
  return {covered:[...covered],borders:[...borders],badgePairs,outsideFrame};
}

const run=await localBrowser();
const rows=[],audit=[],documents=[],incidents={consoleErrors:0,pageErrors:0,externalRequests:0};
const originalDocs=JSON.parse(await readFile(join(evidence,'baseline','srcdoc.json'),'utf8'));
let step='start';
try{
  await mkdir(folder,{recursive:true});
  for(const [edition,id] of [['before','cp24-r1'],['after','cp24-r2']]){
    const page=await run.page();
    await page.addInitScript(rememberVisits,stateKey);
    page.on('pageerror',()=>incidents.pageErrors++);
    page.on('console',m=>{if(m.type()==='error')incidents.consoleErrors++;});
    await page.route(/^https?:\/\//,r=>{
      if(new URL(r.request().url()).origin===run.origin)return r.fallback();
      incidents.externalRequests++;return r.abort();
    });
    await page.goto(run.origin+'/checkpoints/'+id+'/puzzles.html?puzzle=sudoku&audioTrace=1');
    await (await guideFrame(page)).locator('#'+rootId).waitFor();
    step=edition+' actual guide traversal';
    await solveGuide(page,'sudoku',{fullIntro:false});
    await page.locator('#preview-reset').click();
    await (await guideFrame(page)).locator('#'+rootId).waitFor();
    const previous=['corner','ring','unit-a','unit-a-result','unit-b','unit-b-result','units-review'];
    for(const phase of edition==='after'?phases:previous){
      step=edition+' '+phase;
      const f=await showPhase(page,phase);
      for(const [width,height] of sizes){
        step=edition+' '+phase+' '+width+'x'+height;
        await size(page,f,width,height);
        if(phase==='corner'||phase==='ring'){
          const samples=[];
          for(const extreme of [0,.45])samples.push(await f.evaluate(geometry,{phase,key:stateKey,extreme}));
          const row={edition,width,height,phase,samples};
          rows.push(row);
          await page.screenshot({path:join(folder,edition+'-'+phase+'-'+width+'x'+height+'.png')});
        }else{
          const result=await f.evaluate(auditPhase,areaCells);
          audit.push({edition,phase,width,height,help:'closed',...result});
          const help=f.locator('[data-act=help]').first();
          if(await help.isVisible()){
            await help.click();
            const prev=f.locator('[data-act=help-prev]'),next=f.locator('[data-act=help-next]');
            while(await prev.isVisible()&&await prev.isEnabled())await prev.click();
            for(let level=1;;level++){
              audit.push({edition,phase,width,height,help:'open '+level,...await f.evaluate(auditPhase,areaCells)});
              if(!await next.isVisible()||await next.isDisabled())break;
              assert.ok(level<8);await next.click();
            }
            await help.click();
          }
        }
      }
    }
    for(const kind of ['sudoku','grid','akari']){
      await page.goto(run.origin+'/checkpoints/'+id+'/puzzles.html?puzzle='+kind+'&audioTrace=1');
      const frame=page.locator('iframe.xeto-guide-frame');await frame.waitFor();
      const check=await frame.evaluate(async f=>{
        const html=f.srcdoc,style=/<style data-sudoku-coach>[\s\S]*?<\/style>/g;
        const bytes=new TextEncoder().encode(html.replace(style,''));
        return {hostStyleCount:[...html.matchAll(style)].length,
          shellSha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')};
      });
      documents.push({kind,edition,...check});assert.equal(check.shellSha256,originalDocs[kind]);
      assert.equal(check.hostStyleCount,edition==='after'&&kind==='sudoku'?1:0);
    }
    await page.close();
  }
  const pass=rows.filter(r=>r.edition==='after').every(r=>r.samples.every(s=>s.cells===16&&!s.overlapPx2&&
    !s.targetPx2&&s.tipGap<=12&&s.inside&&!s.controlsPx2))&&audit.filter(s=>s.edition==='after')
    .every(s=>!s.covered.length&&!s.borders.length&&!s.badgePairs&&!s.outsideFrame);
  await writeFile(join(folder,'geometry.json'),JSON.stringify({browser:run.browser.version(),rows,audit,documents,incidents,pass},null,2)+'\n');
  console.log('Guide checks',rows.length,'phase audits',audit.length,'pass',pass,'incidents',incidents);
  assert.ok(pass&&!Object.values(incidents).some(Boolean));
}catch(e){
  const safe=String(e.message).match(/Guide phase changed|Guide already marked|Guide target or counting area missing|Phase did not occur in the guide|Execution context was destroyed|Target page, context or browser has been closed|Cannot read properties of (?:null|undefined)|Timeout \d+ms exceeded/);
  console.error('Guide verification failed at',step,e.name,safe?.[0]??'assertion',
    String(e.stack).match(/guide-first-map\.mjs:(\d+):/)?.[1]);process.exitCode=1;
}
finally{await run.close();}
