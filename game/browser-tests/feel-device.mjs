import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {chromium} from 'playwright';
const url=new URL(process.env.XETOPIA_URL),out=process.env.XETOPIA_EVIDENCE;
assert.equal(url.hostname,'127.0.0.1');assert(out?.startsWith('docs/evidence/cp19-r1/'));
const previous=url.pathname.includes('cp18-r1');
assert(previous||['/preview/','/checkpoints/cp19-r1/'].includes(url.pathname));
await mkdir(out,{recursive:true});
const reduced=process.env.FEEL_REDUCED==='1';
const browser=await chromium.launch({channel:'msedge'}),context=await browser.newContext({viewport:{width:960,height:600},hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'});
const page=await context.newPage(),errors=[],external=[],sizes=[],times={},travel={};
await context.route('**/*',r=>{const a=new URL(r.request().url());if(/^https?:$/.test(a.protocol)&&a.origin!==url.origin){external.push(a.href);return r.abort();}return r.continue();});
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('pageerror',e=>errors.push(e.message));
const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:16000});
const state=()=>page.evaluate(()=>window.xetopiaInspect());
const shot=id=>page.screenshot({path:out+'/'+id+'.png'});
async function move(x){const right=(await state()).world.player.x<x,key=right?'d':'a';await page.keyboard.down(key);
  try{await wait(({x,right})=>right?window.xetopiaInspect().world.player.x>=x:window.xetopiaInspect().world.player.x<=x,{x,right});}
  finally{await page.keyboard.up(key);}
}
async function jump(dir,support){if(dir)await page.keyboard.down(dir);await page.keyboard.press('Space');
  try{await wait(s=>window.xetopiaInspect().world.support===s,support);}finally{if(dir)await page.keyboard.up(dir);}
}
async function go(stage){await page.goto(url+'?inspectStage='+stage);await wait(s=>window.xetopiaInspect?.().world.stageId===s&&window.xetopiaInspect().world.steps>0,stage);}
async function measureRun(){
  return page.evaluate(()=>new Promise(resolve=>{
    const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
    const w=()=>window.xetopiaInspect().world,canvas=document.querySelector('#canvas-host canvas');
    const sample=()=>{const p=w().player,g=canvas.getContext('2d');return g.getImageData(2*Math.round(p.x)-4,2*Math.round(p.y)-4,76,86).data;};
    const initial=w(),start=performance.now(),before=sample();let response=null,firstFrame=null;
    key('keydown','KeyD');
    function frame(t){const current=w();
      if(current.player.x>initial.player.x&&firstFrame===null)firstFrame=performance.now()-start;
      if(response===null&&current.player.x>initial.player.x){const after=sample();if(after.some((v,i)=>v!==before[i]))response=performance.now()-start;}
      if(t-start<1000){requestAnimationFrame(frame);return;}
      key('keyup','KeyD');resolve({distance:current.player.x-initial.player.x,elapsed:performance.now()-start,simMs:current.elapsedMs-initial.elapsedMs,response,firstFrame,from:initial.player.x,to:current.player.x});
    }
    requestAnimationFrame(frame);
  }));
}
async function layout(kind){
  const row=await page.evaluate(()=>{
    const line=document.querySelector('.bell-line'),range=document.createRange();range.selectNodeContents(line);
    const boxes=[...range.getClientRects()],b=line.getBoundingClientRect();
    const overlap=(a,c)=>a.left<c.right&&a.right>c.left&&a.top<c.bottom&&a.bottom>c.top;
    const hud=[...document.querySelectorAll('.world-hud,.world-objective,.world-beacon span')].filter(n=>n.checkVisibility({visibilityProperty:true})).map(n=>n.getBoundingClientRect());
    const beacon=document.querySelector('.world-beacon span').textContent;
    return {width:innerWidth,height:innerHeight,lines:boxes.length,text:line.textContent,overlap:hud.some(c=>overlap(b,c)),
      inside:b.left>=0&&b.right<=innerWidth+1,button:document.querySelector('#interact').innerText.trim(),beacon};
  });
  sizes.push({kind,...row});assert.equal(row.lines,1);assert(row.inside&&!row.overlap);
  await shot(kind+'-'+row.width);
}
async function stopAt(ms,kind,input='keyboard'){
  await wait(t=>{const w=window.xetopiaInspect().world;return w.bell.phase==='count'&&w.buttonMs>=t;},ms);
  await page.evaluate(()=>{
    const begin=()=>{window.bellPressed=performance.now();};
    window.addEventListener('keydown',begin,{once:true,capture:true});
    document.querySelector('#interact').addEventListener('pointerdown',begin,{once:true,capture:true});
    window.addEventListener('bell:stop',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      window.bellMeasured={delay:performance.now()-window.bellPressed,text:document.querySelector('.bell-line').textContent};
    })),{once:true});window.bellMeasured=null;
  });
  if(input==='touch')await page.locator('#interact').tap();else if(input==='mouse')await page.locator('#interact').click();else await page.keyboard.press('e');
  await wait(()=>window.bellMeasured);const m=await page.evaluate(()=>window.bellMeasured);times[kind]=m;
  assert.match(m.text,kind==='success'?/딱 맞았어/:kind==='late'?/늦게/:/일찍/);
  await layout(kind);
}
let failure;
try{
  await go('ice');
  await page.locator('#canvas-host canvas').focus();
  times.swing=await page.evaluate(()=>new Promise(resolve=>{
    const w=window.xetopiaInspect().world,p=w.player,c=document.querySelector('#canvas-host canvas').getContext('2d');
    const raw=()=>c.getImageData(2*(p.x+40),2*(p.y-12),95,112).data,before=raw(),t=performance.now();
    for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyF',bubbles:true,cancelable:true}));
    function frame(){if(window.xetopiaInspect().world.attackMs&&raw().some((v,i)=>v!==before[i]))resolve(performance.now()-t);else if(performance.now()-t>750)resolve(null);else requestAnimationFrame(frame);}requestAnimationFrame(frame);
  }));
  travel.land=await measureRun();await move(357);await wait(()=>window.xetopiaInspect().world.player.vx===0);
  travel.ice=await measureRun();await shot('ice-run');
  await go('horror');
  const route=await readFile('game/verification/experience-campaign.playwright.js','utf8');
  const a=route.indexOf('    await move(140);'),b=route.indexOf("await wait(()=>window.xetopiaInspect().world.bridge);",a);
  assert(a>0&&b>a);await runInNewContext('(async()=>{'+route.slice(a,b)+'})()',{page,move,wait,jump,state,shot,assert});
  await shot('bell-count');await wait(()=>window.xetopiaInspect().world.buttonMs>=1400);await shot('bell-hidden');
  if(previous){await wait(()=>window.xetopiaInspect().world.buttonMs>=2200);await shot('early-960');await wait(()=>window.xetopiaInspect().world.bridge);await shot('success-960');await page.waitForTimeout(550);await shot('late-960');}
  else{
    const views=process.env.FEEL_COMPARE==='1'?[[960,600],[960,600]]:[[1280,800],[960,600],[390,844],[320,568]];
    for(const [i,[width,height]] of views.entries()){
      await page.setViewportSize({width,height});
      // Retry at all four sizes. The third failure unlocks a real-time demo.
      const target=i===0?3500:2200,kind=i===0?'late':'early'+i;
      await stopAt(target,kind,i===2?'touch':i===1?'mouse':'keyboard');
      if(i===2){await wait(()=>window.xetopiaInspect().world.bell.phase==='demo');await layout('demo');}
    }
    await stopAt(2970,'success','touch');
    assert((await state()).world.bridge);assert.equal((await state()).world.player.hp,4);
    assert.ok(times.swing!==null&&travel.ice.response!==null);
    assert(travel.land.distance>travel.ice.distance*1.35);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}catch(e){failure=String(e.stack??e);await shot('failure').catch(()=>{});process.exitCode=1;}
finally{await writeFile(out+'/report.json',JSON.stringify({url:url.href,previous,reduced,times,travel,sizes,errors,external,failure},null,2));await browser.close();console.log(JSON.stringify({failure,times,travel}));}
