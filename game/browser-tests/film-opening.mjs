import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const url = process.env.XETOPIA_URL;
const out = process.env.XETOPIA_EVIDENCE;
if (!url || !out) throw Error('Set checkpoint URL and evidence path');
await mkdir(out,{recursive:true});
const browser = await chromium.launch({channel:'msedge'});
const report = {url,browser:browser.version(),cases:[],boxes:[],errors:[],expectedNetworkErrors:[],external:[]};
const key = 'xetopia.film.V00.seen';
const inspect = page => page.evaluate(() => window.xetopiaInspect());
const wait = (page,state,timeout=12000) => page.waitForFunction(
  state => window.xetopiaInspect?.().film.V00.state === state,state,{timeout});
const shot = (page,name) => page.screenshot({path:out+'/'+name+'.png'});
const writePNG = (name,uri) => writeFile(out+'/'+name+'.png',Buffer.from(uri.split(',')[1],'base64'));
let firstExit;

async function scenario(name,options,run) {
  if (process.argv.length>2 && !process.argv.slice(2).includes(name)) return;
  const ctx = await browser.newContext({viewport:options.viewport ?? {width:960,height:600}});
  const page = await ctx.newPage();
  await ctx.route('**/*',route=>{
    const u = new URL(route.request().url());
    if (['http:','https:'].includes(u.protocol) && u.origin!==new URL(url).origin) {
      report.external.push(u.href);
      return route.abort();
    }
    if (u.pathname.endsWith('.mp4') && options.media) return options.media(route);
    return route.continue();
  });
  page.on('pageerror',e => report.errors.push({name,error:String(e)}));
  page.on('console',m=>{
    if (m.type()!=='error') return;
    const item = {name,error:m.text(),url:m.location().url};
    if (name==='missing' && item.url.endsWith('.mp4') && /404/.test(item.error))
      report.expectedNetworkErrors.push(item);
    else report.errors.push(item);
  });
  await page.addInitScript(({seen,blocked,match,key})=>{
    if (seen) sessionStorage.setItem(key,'1');
    if (blocked) {
      const play = HTMLMediaElement.prototype.play;
      let refused = false;
      HTMLMediaElement.prototype.play = function() {
        if (!refused) { refused=true; return Promise.reject(new DOMException('activation','NotAllowedError')); }
        return play.call(this);
      };
    }
    // Observe the exact unlock microtask, before the next Phaser step.
    new MutationObserver(records=>{
      const layer = document.querySelector('#opening');
      if (!layer?.hidden || !records.some(r=>r.target===layer && r.attributeName==='hidden')) return;
      const s=window.xetopiaInspect?.();
      if (!s || !['ended','skipped','failed'].includes(s.film.V00.state)) return;
      window.filmExit = {world:s.world,campaign:s.campaign,film:s.film.V00,focus:document.activeElement.tagName};
      if (match) {
        const source=document.querySelector('#canvas-host canvas'), box=source.getBoundingClientRect();
        const image=document.createElement('canvas');
        image.width=Math.round(box.width); image.height=Math.round(box.height);
        image.getContext('2d').drawImage(source,0,0,image.width,image.height);
        window.filmExitCanvas=image.toDataURL();
      }
    }).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']});
  },{seen:!!options.seen,blocked:!!options.blocked,match:!!options.match,key});
  try {
    const start = Date.now();
    await page.goto(url+(options.query??''),{waitUntil:'domcontentloaded'});
    await run(page,start);
    report.cases.push({name,status:'passed'});
  } catch (e) {
    report.cases.push({name,status:'failed',error:String(e.stack??e)});
    await shot(page,name+'-diagnostic');
  } finally { await ctx.close(); }
}

const sizes = [[1280,800],[960,600],[390,844],[320,568]];
async function resize(page,width,height) {
  await page.setViewportSize({width,height});
  await page.waitForFunction(width=>{
    const v=document.querySelector('video').getBoundingClientRect(),c=document.querySelector('canvas').getBoundingClientRect();
    return Math.abs(c.width-width)<=1 && ['x','y','width','height'].every(k=>Math.abs(v[k]-c[k])<=1);
  },width);
}
async function sameRectangle(page,button) {
  const canvas=await page.locator('#canvas-host canvas').boundingBox();
  const video=await page.locator('#opening video').boundingBox();
  const delta=Math.max(...['x','y','width','height'].map(k=>Math.abs(canvas[k]-video[k])));
  assert.ok(delta<=1,'video/canvas delta '+delta);
  assert.ok(Math.abs(video.width/video.height-1.6)<.01);
  const control = button ? await page.locator('[data-film-'+button+']').boundingBox() : null;
  if (button) {
    assert.ok(control && control.x>=video.x && control.y>=video.y &&
      control.x+control.width<=video.x+video.width && control.y+control.height<=video.y+video.height);
    assert.ok(control.x>=0 && control.y>=0 && control.x+control.width<=page.viewportSize().width &&
      control.y+control.height<=page.viewportSize().height);
  }
  report.boxes.push({viewport:page.viewportSize(),canvas,video,delta,button,control});
  return video;
}
async function checkExit(page,state) {
  await wait(page,state);
  const at = await page.evaluate(()=>window.filmExit);
  assert.ok(at);
  assert.equal(at.focus,'CANVAS');
  assert.equal(await page.locator('#opening').isHidden(),true);
  assert.equal(await page.locator('.world-hud').isVisible(),true);
  const {runId,...campaign} = at.campaign;
  const actual = {world:at.world,campaign};
  assert.equal(at.world.steps,0);
  assert.equal(at.world.solvedCount,0);
  assert.deepEqual(at.world.keys,{key1:false,key2:false});
  assert.deepEqual(at.world.quiz,{riddle:false,math:false});
  assert.equal(at.world.completed,false);
  assert.equal(at.world.player.hp,8);
  assert.equal(at.world.elapsedMs,0);
  assert.equal(campaign.stage,'gyaru');
  assert.deepEqual(campaign.transitions,[]);
  assert.deepEqual(campaign.bossResults,[]);
  if (firstExit) assert.deepEqual(actual,firstExit);
  else firstExit=actual;
  return at;
}
async function compareEnd(page,width) {
  await page.evaluate(async()=>{
    const v=document.querySelector('#opening video');
    v.pause();
    const presented=new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Final V00 frame not presented')),5000);
      function check(_,frame) {
        if(frame.mediaTime >= (2219/30)-.001) {clearTimeout(timer);resolve();}
        else v.requestVideoFrameCallback(check);
      }
      v.requestVideoFrameCallback(check);
    });
    const seeked=new Promise(resolve=>v.addEventListener('seeked',resolve,{once:true}));
    v.currentTime=v.duration-.015;
    await Promise.all([seeked,presented]);
    await new Promise(requestAnimationFrame);
  });
  const box=await sameRectangle(page);
  await page.screenshot({path:out+'/last-display-'+width+'.png',clip:box});
  // Edge marks the paused final presentation timestamp as ended. Resume just
  // before it so the browser presents that same frame and emits a native ended.
  await page.locator('video').evaluate(async v=>{
    const seeked=new Promise(resolve=>v.addEventListener('seeked',resolve,{once:true}));
    v.currentTime=v.duration-.15;
    await seeked;
    await v.play();
  });
  const at=await checkExit(page,'ended');
  await writePNG('first-canvas-'+width,await page.evaluate(()=>window.filmExitCanvas));
  await shot(page,'first-game-'+width);
  assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),key),'1');
  await page.keyboard.down('d');
  try {await page.waitForFunction(x=>window.xetopiaInspect().world.player.x>x+10,at.world.player.x);}
  finally {await page.keyboard.up('d');}
  await page.keyboard.down('a');
  try {await page.waitForFunction(x=>window.xetopiaInspect().world.player.x<=x+1,at.world.player.x);}
  finally {await page.keyboard.up('a');}
}

try {
  for (const width of [960,1280]) await scenario('first-'+width,{match:true,viewport:{width,height:width/1.6}},async page=>{
    await wait(page,'playing');
    const before=await inspect(page);
    assert.equal(before.world.steps,0);
    assert.equal(await page.getByRole('button',{name:'건너뛰기'}).count(),0);
    assert.equal(await page.locator('.world-guidance').isHidden(),true);
    assert.equal(await page.locator('.world-hud').isHidden(),true);
    for (const k of ['Escape','e','Space','a','d','p','f']) await page.keyboard.press(k);
    await page.waitForTimeout(250);
    const after=await inspect(page);
    assert.equal(after.film.V00.state,'playing');
    assert.deepEqual(before.campaign,after.campaign);
    assert.deepEqual(before.world,after.world);
    assert.deepEqual(after.held,[]);
    assert.equal(await page.locator('#pause-panel').isHidden(),true);
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),key),null);
    await shot(page,'first-view-'+width);
    await compareEnd(page,width);
  });
  for (const method of ['button','escape']) await scenario('repeat-'+method,{seen:true},async page=>{
    await wait(page,'playing');
    const skip=page.getByRole('button',{name:'건너뛰기'});
    for (const [width,height] of sizes) {
      await resize(page,width,height);
      await sameRectangle(page,'skip');
      if(method==='button') await shot(page,'repeat-'+width);
    }
    await page.keyboard.press('Tab');
    assert.ok(await skip.evaluate(b=>b===document.activeElement && b.matches(':focus-visible')));
    if (method==='button') await skip.click();
    else await page.keyboard.press('Escape');
    const at=await checkExit(page,'skipped');
    assert.equal(at.film.reason,method);
  });
  for (const [name,media] of [['missing',r=>r.fulfill({status:404,body:''})],
    ['decode',r=>r.fulfill({status:200,contentType:'video/mp4',body:'invalid movie'})]]) {
    await scenario(name,{media},async(page,start)=>{
      const at=await checkExit(page,'failed');
      const elapsed=Date.now()-start;
      assert.ok(elapsed<8000,name+' '+elapsed);
      assert.equal(at.film.reason,'media-error');
      assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),key),null);
      report[name+'Ms']=elapsed;
      await shot(page,'failed-'+name);
    });
  }
  await scenario('no-first-frame',{media:()=>{}},async page=>{
    const at=await checkExit(page,'failed');
    assert.equal(at.film.reason,'first-frame-timeout');
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),key),null);
  });
  await scenario('stalled',{},async page=>{
    await wait(page,'playing');
    await page.locator('video').evaluate(v=>new Promise(resolve=>{
      const progress=()=>{if (v.currentTime>.1) {
        v.removeEventListener('timeupdate',progress); v.pause(); resolve();
      }};
      v.addEventListener('timeupdate',progress);
    }));
    const at=await checkExit(page,'failed');
    assert.equal(at.film.reason,'stalled');
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),key),null);
  });
  await scenario('autoplay',{blocked:true},async page=>{
    const play=page.getByRole('button',{name:'▶ 오프닝 보기'});
    await play.waitFor();
    await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
    assert.equal((await inspect(page)).world.steps,0);
    await shot(page,'autoplay');
    for (const [width,height] of sizes) {
      await resize(page,width,height);
      await sameRectangle(page,'play');
    }
    await play.click();await wait(page,'playing');
    await page.waitForFunction(()=>document.querySelector('video').currentTime>.1);
    assert.equal(await play.isHidden(),true);
  });
  await scenario('segment',{query:'?inspectStage=island'},async page=>{
    await page.waitForFunction(()=>window.xetopiaInspect?.().world.steps>0);
    const i=await inspect(page);
    assert.equal(i.film.V00.state,'idle');
    assert.equal(i.world.stageId,'island');
  });
  await scenario('same-tab-and-fresh-tab',{},async page=>{
    await wait(page,'playing');
    await page.locator('video').evaluate(v=>{v.currentTime=v.duration-.15;});
    await checkExit(page,'ended');
    await page.reload();
    await wait(page,'playing');
    assert.equal((await inspect(page)).film.V00.skipAllowed,true);
    const fresh=await page.context().newPage();
    await fresh.goto(url);
    await wait(fresh,'playing');
    assert.equal((await inspect(fresh)).film.V00.skipAllowed,false);
    assert.equal(await fresh.evaluate(key=>sessionStorage.getItem(key),key),null);
    await fresh.close();
  });
} finally {
  await browser.close();
  await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');
}
console.log(report.cases, {errors:report.errors,expectedNetworkErrors:report.expectedNetworkErrors,external:report.external});
assert.ok(report.cases.every(c=>c.status==='passed'));
assert.deepEqual(report.errors,[]);
assert.deepEqual(report.external,[]);
