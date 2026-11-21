import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

// Playwright normally forces every tab to report focus. Disable that one
// automation override in this process to exercise Edge's native tab events.
export async function launchNativeEdge() {
  registerHooks({load(url,ctx,next) {
    const loaded=next(url,ctx);
    if(!url.endsWith('/playwright-core/lib/coreBundle.js')) return loaded;
    const source=loaded.source?.toString() ?? readFileSync(new URL(url),'utf8');
    const focus='this._client.send("Emulation.setFocusEmulationEnabled", { enabled: true })';
    assert.ok(source.includes(focus),'Inspect installed Playwright focus override');
    return {...loaded,source:source.replace(focus,focus.replace('true','false'))};
  }});
  const {chromium}=await import('playwright');
  return chromium.launch({channel:'msedge',headless:false,args:['--window-position=-30000,-30000']});
}

export async function checkVisibility(browser, url, out) {
  const ctx=await browser.newContext(),page=await ctx.newPage();
  const errors=[],external=[];
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('pageerror',e=>errors.push(String(e)));
  await ctx.route('**/*',r=>{
    if(/^https?:/.test(r.request().url()) && new URL(r.request().url()).origin!==new URL(url).origin) {
      external.push(r.request().url());return r.abort();
    }
    return r.continue();
  });
  await page.goto(url);
  await page.bringToFront();
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.2);
  const read=()=>page.evaluate(()=>({hidden:document.hidden,focus:document.hasFocus(),
    time:document.querySelector('video').currentTime,paused:document.querySelector('video').paused,
    panel:!document.querySelector('#pause-panel').hidden,worldSteps:window.xetopiaInspect().world.steps}));
  const before=await read(),other=await ctx.newPage();
  await other.bringToFront();
  await page.waitForFunction(()=>document.hidden && document.querySelector('video').paused,null,{polling:50});
  const away=await read();
  await other.waitForTimeout(500);
  assert.deepEqual(await read(),away);
  await page.bringToFront();
  await page.waitForFunction(t=>!document.hidden && document.querySelector('video').currentTime>t+.1,away.time);
  const back=await read();
  assert.ok(!before.paused && away.paused && !back.paused);
  for(const s of [before,away,back]) {assert.equal(s.worldSteps,0);assert.equal(s.panel,false);}
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  writeFileSync(out+'/visibility.json',JSON.stringify({url,before,away,back,errors,external},null,2)+'\n');
  console.log('Native Edge tab hid, paused, resumed with no world step or pause panel');
  await ctx.close();
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const url=process.env.XETOPIA_URL, out=process.env.XETOPIA_EVIDENCE;
  if (!url || !out) throw Error('Set checkpoint URL and evidence path');
  const browser=await launchNativeEdge();
  try { await checkVisibility(browser,url,out); }
  finally { await browser.close(); }
}
