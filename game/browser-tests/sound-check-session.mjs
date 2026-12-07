import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {access, mkdir, writeFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {chromium} from 'playwright';
import {observeSoundCheck} from './sound-check-observe.mjs';

export const evidence = resolve('docs/evidence/cp24-r3');
export async function localSession() {
  const work = join(evidence, 'work');
  await mkdir(work, {recursive:true});
  process.env.TEMP = work; process.env.TMP = work;
  const server = spawn(process.execPath, ['game/server.mjs'], {windowsHide:true,
    env:{...process.env, PORT:'0'}, stdio:['ignore','pipe','ignore']});
  let browser;
  try {
    const origin = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
    browser = await chromium.launch({channel:'msedge',ignoreDefaultArgs:['--mute-audio']});
    const prefix = '/checkpoints/cp24-r3/';
    const sealed = await access('game/checkpoints/cp24-r3/checkpoint.json').then(()=>true,()=>false);
    const context = await browser.newContext({viewport:{width:960,height:600},serviceWorkers:'block'});
    const counters = {consoleErrors:0, pageErrors:0, externalRequests:0};
    await context.route('**/*', async route => {
      const u = new URL(route.request().url());
      if (u.origin !== origin) { counters.externalRequests++; await route.abort(); return; }
      if (!sealed && u.pathname.startsWith(prefix)) {
        const path = u.pathname.slice(prefix.length) || 'index.html';
        if (!/^(index\.html|assets\/[\w.-]+)$/.test(path)) { await route.abort(); return; }
        if (path.endsWith('.mp4')) {
          const id = path.match(/\/(V\d\d)-/)[1];
          await route.continue({url:origin+'/media/film/s1/'+id+'.mp4'}); return;
        }
        await route.fulfill({path:join(evidence,'build',path)}); return;
      }
      await route.continue();
    });
    await context.addInitScript(observeSoundCheck);
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('console', m => { if (m.type() === 'error') counters.consoleErrors++; });
    page.on('pageerror', () => counters.pageErrors++);
    return {browser, page, context, origin, sealed, counters, url:origin+prefix+'?audioTrace=1',
      async close() { try { await browser.close(); } finally { server.kill(); } }};
  } catch (error) { await browser?.close(); server.kill(); throw error; }
}

export async function recordScreen(context, page) {
  const cdp = await context.newCDPSession(page), frames = [];
  cdp.on('Page.screencastFrame', event => {
    frames.push({at:event.metadata.timestamp*1000, jpeg:Buffer.from(event.data,'base64')});
    void cdp.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});
  });
  await cdp.send('Page.startScreencast', {format:'jpeg',quality:85,maxWidth:960,maxHeight:600,everyNthFrame:1});
  await page.evaluate(() => window.soundObservation.arm());
  return async () => {
    const audio = await page.evaluate(() => window.soundObservation.endRecording());
    await cdp.send('Page.stopScreencast'); await cdp.detach();
    const dir = join(evidence,'listen'); await mkdir(dir,{recursive:true});
    const opus = join(evidence,'work','soundcheck-live.webm');
    await writeFile(opus,Buffer.from(audio.data,'base64'));
    const seconds = (audio.end-audio.start)/1000, fps = 25;
    const encoder = spawn('ffmpeg',['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),
      '-vcodec','mjpeg','-i','pipe:0','-i',opus,'-map','0:v','-map','1:a','-t',seconds.toFixed(3),
      '-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k',
      '-movflags','+faststart',join(dir,'soundcheck.mp4')], {windowsHide:true,stdio:['pipe','ignore','ignore']});
    const done = once(encoder,'close');
    if (!frames.length) { encoder.stdin.end(); await done; throw Error('Empty screen recording'); }
    let index = 0;
    for (let i=0; i<Math.ceil(seconds*fps); i++) {
      while (index+1<frames.length && frames[index+1].at<=audio.start+i*1000/fps) index++;
      if (!encoder.stdin.write(frames[index].jpeg)) await once(encoder.stdin,'drain');
    }
    encoder.stdin.end();
    if ((await done)[0] !== 0) throw Error('Local mux failed');
    return {seconds, fps, capturedFrames:frames.length, method:'Edge CDP screen with native master and HTMLMediaElement audio'};
  };
}
