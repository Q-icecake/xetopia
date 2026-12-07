import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import cues from '../media/film/s1/music.json' with {type:'json'};
import {solveGuide} from './guide-driver.mjs';
import {GYARU_RIDDLE} from '../minigames/choice.mjs';
import {observeFirstMap,summarizeFilm} from './film-first-map-observe.mjs';

process.env.XETOPIA_FILM_CHECKPOINT='cp24-r2';
const {localBrowser,evidence}=await import('./film-local.mjs');
const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
async function listening(take,edition){
  assert.ok(take.lastClick>=3&&take.at-take.lastClick>=0&&take.at-take.lastClick<.2);
  assert.ok(take.stop-take.end>=4);
  const start=take.lastClick-3, duration=take.end+4-start;
  const file=join(evidence,'listen','V02-'+edition+'.mp4');
  await mkdir(join(evidence,'listen'),{recursive:true});
  const proc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-i','pipe:0','-map','0:a:0','-vn',
    '-af','atrim=start='+start+':duration='+duration+',asetpts=PTS-STARTPTS','-c:a','aac','-b:a','192k',
    '-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','ignore','pipe']});
  proc.stderr.resume();const ended=once(proc,'close');proc.stdin.end(Buffer.from(take.data,'base64'));
  assert.equal((await ended)[0],0);
  const metadata=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_type,codec_name:format=duration',
    '-of','json',file],{windowsHide:true,encoding:'utf8'}));
  assert.deepEqual(metadata.streams,[{codec_name:'aac',codec_type:'audio'}]);
  const length=Number(metadata.format.duration);
  assert.ok(Math.abs(length-duration)<.10);
  const meter=spawn('ffmpeg',['-hide_banner','-nostats','-i',file,'-af','volumedetect','-f','null','-'],
    {windowsHide:true,stdio:['ignore','ignore','pipe']});
  let log='';meter.stderr.on('data',b=>{log+=b;});
  assert.equal((await once(meter,'close'))[0],0);
  const peakDb=Number(/max_volume: ([-.\d]+) dB/.exec(log)?.[1]);assert.ok(Number.isFinite(peakDb)&&peakDb>-80);
  return {file:'listen/V02-'+edition+'.mp4',sha256:sha(await readFile(file)),duration:length,
    beforeClick:3,afterClose:4,clickToFilm:take.at-take.lastClick,peakDb,codec:'AAC',videoTracks:0};
}

// Reuse the established physical route without copying the driver's private inputs into evidence.
async function firstMapRoute(quiet,hooks){
  const reference=await readFile('game/browser-tests/film-cel-campaign.mjs','utf8');
  const start=reference.indexOf('  const read=path'),end=reference.indexOf('  const execute=runInNewContext',start);
  assert.ok(start>=0&&end>start);
  const preparation=reference.slice(start,end);
  const {sourceLines,crossBack,firstCross}=await runInNewContext('(async()=>{'+preparation+
    '\nreturn {sourceLines,crossBack,firstCross}})()',{readFile,runInNewContext,quiet,check:assert.ok});
  const lines=sourceLines.map(s=>s.replace(/^(\s*)mark\(/,'$1if(routeComplete())return {status:"passed"};mark('));
  const run=runInNewContext('('+lines.join('\n').trim()+')',{URL,setTimeout,clearTimeout,crossBack,firstCross,
    console:{log(){},error(){}},recordFailed(){},quiz:async()=>{},probe:async()=>{},...hooks});
  return run;
}
async function campaign(edition){
  const before=edition==='before',cp=before?'cp24-r1':'cp24-r2',rows=[];
  const incidents={consoleErrors:0,pageErrors:0,externalRequests:0};
  const run=await localBrowser({args:['--autoplay-policy=no-user-gesture-required']});
  let active='boot',mark=0,processing=Promise.resolve(),failure,record,routeDone=false;
  try{
    const page=await run.page();page.setDefaultTimeout(20000);
    const servedRuntime=page.waitForResponse(r=>new URL(r.url()).pathname==='/audio/runtime.mjs',{timeout:20000})
      .then(r=>r.body()).then(sha);
    page.on('pageerror',()=>incidents.pageErrors++);
    page.on('console',m=>{if(m.type()==='error')incidents.consoleErrors++;});
    await page.route(/^https?:\/\//,r=>{
      if(new URL(r.request().url()).origin===run.origin)return r.fallback();
      incidents.externalRequests++;return r.abort();
    });
    if(before)await page.route('**/audio/runtime.mjs',r=>r.fulfill({
      contentType:'text/javascript',path:join(evidence,'baseline','runtime.mjs')}));
    await page.addInitScript(observeFirstMap);
    const inspect=async id=>{
      active=id;
      const modal=page.locator('#opening[open]'),video=page.locator('#opening video');
      await page.waitForFunction(()=>{const v=document.querySelector('#opening video'),p=document.querySelector('[data-film-play]');
        return v?.currentTime>0||p&&!p.hidden;});
      const play=page.locator('[data-film-play]');if(await play.isVisible())await play.click();
      await page.waitForFunction(()=>document.querySelector('#opening video').currentTime>0);
      if(before&&id!=='V02')await video.evaluate(v=>{v.currentTime=v.duration-.18;});
      await modal.waitFor({state:'hidden',timeout:(cues[id].length/30+20)*1000});
      await wait(id==='V02'?4200:id==='V04'?2700:640);
      if(id==='V02')record=await listening(await page.evaluate(()=>window.firstMapObservation.finishRecording()),edition);
      const row=await page.evaluate(summarizeFilm,{id,cue:cues[id]});
      if(before){row.stats.maxProduct=null;row.stats.firstProduct=null;}
      rows.push(row);console.log(edition,id,'observed');
      routeDone=before?id==='V02':id==='V05';
    };
    await page.exposeFunction('firstMapCue',id=>{
      processing=processing.then(()=>inspect(id)).catch(e=>{failure=e;});
    });
    const settled=async()=>{await processing;if(failure)throw failure;};
    const quiet=new Proxy(page,{get(target,key){
      if(key==='screenshot')return async()=>{};
      if(key==='keyboard')return new Proxy(target.keyboard,{get(keys,action){return async(...args)=>{
        await settled();return keys[action](...args);
      };}});
      if(key==='goto')return async url=>{const u=new URL(url);u.searchParams.set('audioTrace','1');
        await target.goto(u.href);await settled();};
      if(key==='evaluate'||key==='waitForFunction')return async(...args)=>{
        await settled();const value=await target[key](...args);await settled();return value;
      };
      const value=target[key];return typeof value==='function'?value.bind(target):value;
    }});
    const quiz=async()=>{
      // A full heart meter legitimately publishes no gain. Exercise a real, recoverable mistake.
      const option=GYARU_RIDDLE.options.find(o=>o.id!==GYARU_RIDDLE.answer);
      const dialog=page.locator('#puzzle-container dialog[open]');
      const hp=await page.evaluate(()=>window.xetopiaInspect().world.player.hp);
      const toy=dialog.locator('[data-toy]').first();if(await toy.isVisible())await toy.click();
      await dialog.locator('label').filter({hasText:option.label}).click();
      await dialog.locator('button[type=submit]').click();
      await page.waitForFunction(prior=>window.xetopiaInspect().world.player.hp<prior,hp);
    };
    const execute=await firstMapRoute(quiet,{quiz,mark:n=>{mark=n;},routeComplete:()=>routeDone,
      solve:async kind=>{await settled();await solveGuide(quiet,kind,{fullIntro:false});await settled();}});
    const result=await execute(quiet,{baseURL:run.origin+'/checkpoints/'+cp+'/',outputDir:evidence});await settled();
    if(result.status!=='passed')console.log('Route state',await page.evaluate(()=>({
      modal:!!document.querySelector('#puzzle-container dialog[open]'),
      nextButton:!!document.querySelector('[data-choice-act=next]'),focused:document.hasFocus(),
      film:document.querySelector('#opening[open]')?.dataset.film??null})));
    assert.ok(result.status==='passed'&&routeDone);
    const mix=rows.every(row=>row.proof.unchanged&&!row.stats.paused&&row.onsetFound&&
      (row.center===null||row.observedCenter!=null&&Math.abs(row.center-row.observedCenter)<=3)&&
      Math.abs(row.releaseSeconds-.5)<1e-6&&row.unity===1&&row.continued&&row.ambientRestored&&row.stats.quietChecked&&!row.stats.seenAmbAtQuiet);
    const expected=['P06','W10','P07','X03'];
    const reward=id=>{
      const row=rows.find(r=>r.id===id);
      return row?.proof.validated&&row.stats.observations>1&&row.stats.maxProduct===0&&row.rewardDuck&&
        row.first300Starts===0&&row.requestOrder.join()===expected.join()&&row.starts.join()===expected.join()&&
        row.played.every((e,i)=>e.starts===1&&e.afterRestore&&e.natural&&e.id===expected[i]&&
          e.msAfterReleaseEndpoint>=0&&e.requestMs!==null&&Math.abs(e.requestMs-e.actualMs)<=30&&
          Math.abs(e.originalMs-e.actualMs)<=30&&e.playedSeconds>=e.duration-.03)&&
        Math.abs(row.played[3].actualMs-row.played[2].actualMs-150)<=30;
    };
    const exit=rows.find(r=>r.id==='V05');
    const passed=before?rows.some(r=>r.id==='V02'&&r.proof.validated)&&!!record:
      mix&&reward('V02')&&reward('V04')&&rows.filter(r=>r.id!=='V02'&&r.id!=='V04').every(r=>!r.played.length)&&
      exit?.proof.enteredNextMap;
    const resultPath=join(evidence,'first-map-'+edition+'.json');
    await writeFile(resultPath,JSON.stringify({cp,browser:run.browser.version(),rows,record,incidents,
      runtimeSha256:await servedRuntime,
      mixedPolicy:mix,passed},null,2)+'\n');
    assert.ok(passed&&!Object.values(incidents).some(Boolean));
  }catch(e){
    const own=String(e.stack).match(/film-first-map(?:-observe)?\.mjs:(\d+):/);
    console.error('First map verification failed',edition,active,'route line',mark,e.name,'check line',own?.[1]??'driver');
    process.exitCode=1;
  }finally{await run.close();}
}
for(const edition of process.argv.length>2?process.argv.slice(2):['before','after']){
  assert.ok(['before','after'].includes(edition));await campaign(edition);
}
