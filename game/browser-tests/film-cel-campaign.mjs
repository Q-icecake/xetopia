// The CP21 keyboard route and existing guide driver run against the served game.
// Its screenshot and diagnostic sinks are disabled. Only checked world surfaces leave the page.
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {checkpointId,evidence,localBrowser} from './film-local.mjs';
import {solveGuide,guideFrame} from './guide-driver.mjs';
import {bossInput} from './g02d-bot.mjs';

const output=join(evidence,process.env.XETOPIA_FILM_AUDIT==='1'?'audio-audit':'campaign');
await mkdir(output,{recursive:true});
const soundEdition=checkpointId==='cp24-r1';
const run=await localBrowser(soundEdition?{args:['--autoplay-policy=no-user-gesture-required']}:undefined);
const page=await run.page();
if(soundEdition)page.setDefaultTimeout(120000);
const soundSession=soundEdition?await (await import('./film-sound-session.mjs')).installSoundSession(page,evidence,run.origin):null;
const comparisons=new Set(['V00','V04','V05','V09','V10','V14','V15','V20','V21']);
const required=new Set(['V00','V05','V10','V15','V20','V21']);
const expected=['V00','V01','V02','V03','V22','V04','V05','V06','V07','V08','V23','V09','V10',
  'V11','V12','V13','V24','V14','V15','V16','V17','V18','V19','V20','V21'];
const films=[],negatives=[],errors=[];
let processing=Promise.resolve(), phase='boot',routeLine=0,filmError, newGame=false;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const check=(ok,code)=>{if(!ok)throw Error('I03 '+code);};
const count=()=>page.evaluate(()=>window.i03FilmCount);
const safeError=e=>String(e?.message??e).match(/^I03 [a-z0-9 -]+$/i)?.[0]??
  (String(e).includes('Timeout')?'timeout':'driver assertion');

async function verifyFilm(id){
  if(soundSession){
    const row=await soundSession.inspect(id,newGame);
    if(row)films.push(row);
    return;
  }
  const modal=page.locator('#opening[open]');
  const video=modal.locator('video');
  const initial=await page.evaluate(()=>{
    const s=window.xetopiaInspect(),d=document.querySelector('#opening'),v=d.querySelector('video');
    const a=d.getBoundingClientRect(),b=document.querySelector('#canvas-host canvas').getBoundingClientRect();
    return {state:s.film[d.dataset.film],sameRect:['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<1),
      audible:!v.muted&&v.volume>0,time:s.world.elapsedMs,steps:s.world.steps};
  });
  check(initial.sameRect&&initial.audible,'canvas and audio');
  check(initial.state.skipAllowed===!required.has(id),'skip policy');
  if(newGame){check(id==='V00'&&!initial.state.seenBefore,'new run required');return;}
  await page.waitForFunction(()=>{
    const d=document.querySelector('#opening'),v=d.querySelector('video');
    return !d.querySelector('[data-film-play]').hidden || v.currentTime>0;
  });
  if(await modal.locator('[data-film-play]').isVisible())await modal.locator('[data-film-play]').click();
  await page.waitForFunction(()=>document.querySelector('#opening video').currentTime>0);
  const before=await page.evaluate(async()=>{
    const s=window.xetopiaInspect(),a=(await import('/audio/runtime.mjs')).getAudioRuntime().inspect();
    return {time:s.world.elapsedMs,steps:s.world.steps,held:s.held.length,pause:a.pauseReasons.includes('film'),
      ctx:a.contextState,unlocked:a.unlocked,stage:s.campaign.stage,mode:s.world.mode};
  });
  await page.keyboard.press('d');await page.keyboard.press('p');
  if(required.has(id))await page.keyboard.press('Escape');
  const frozen=await page.evaluate(({time,steps})=>{
    const s=window.xetopiaInspect();return s.world.elapsedMs===time&&s.world.steps===steps&&s.held.length===0&&
      document.querySelector('#pause-panel').hidden&&!!document.querySelector('#opening[open]');
  },initial);
  check(frozen&&before.pause&&(!before.unlocked||before.ctx==='suspended'),'input time audio freeze');
  const decoded=await video.evaluate(v=>({sound:v.webkitAudioDecodedByteCount>0,frames:v.getVideoPlaybackQuality().totalVideoFrames}));
  check(decoded.sound&&decoded.frames>0,'decoded audio and picture');
  const kind={V22:'sudoku',V23:'grid',V24:'akari'}[id];
  const clockCheck = kind && checkpointId === 'cp22-r2';
  const elapsed = () => page.evaluate(k => window.xetopiaInspect()[k].snapshot.timing.challengeMs, kind);
  let guideTimingDeltaMs, resumedMs, resumedWallMs;
  if(kind){
    const start=await elapsed();await delay(180);guideTimingDeltaMs=Math.round(await elapsed()-start);
    if(clockCheck)check(guideTimingDeltaMs >= 0 && guideTimingDeltaMs <= 20,'guide clock hold');
  }
  let sameMusicSource;
  if(id==='V01'){
    const beforeSound=await page.evaluate(()=>{
      const loops=window.i03Sources.filter(s=>s.loop&&!s.i03Ended);
      const ctx=loops.at(-1)?.context;
      if(!ctx)return;
      window.i03HeldSource=loops.at(-1);
      window.i03ResumedAudio=new Promise(resolve=>{
        const observe=()=>{
          if(ctx.state!=='running')return;
          ctx.removeEventListener('statechange',observe);resolve(loops.some(s=>!s.i03Ended));
        };
        ctx.addEventListener('statechange',observe);observe();
      });
      return ctx.currentTime;
    });
    check(typeof beforeSound==='number','background source available');
    await delay(120);
    check(await page.evaluate(t=>window.i03HeldSource.context.currentTime===t,beforeSound),'audio sample clock held');
  }
  if(id==='V20')check(await page.evaluate(()=>window.xetopiaInspect().boss===null),'boss waits for film');
  if(id==='V21')check(await page.evaluate(()=>window.xetopiaInspect().campaign.bossResults.at(-1)?.bossHP===0),'verified boss zero');
  if(comparisons.has(id)){
    await video.evaluate(v=>{v.currentTime=Math.max(0,v.duration-.18);});
  }else if(films.length%2)await modal.locator('[data-film-skip]').click();
  else await page.keyboard.press('Escape');
  await modal.waitFor({state:'hidden'});
  if(clockCheck){
    const start = await elapsed(), wallStart = performance.now();
    await delay(180);
    resumedMs = Math.round(await elapsed() - start);
    resumedWallMs = Math.round(performance.now() - wallStart);
    check(resumedMs >= 150 && Math.abs(resumedMs - resumedWallMs) <= 35,'guide clock resume');
  }
  if(comparisons.has(id)){
    await page.waitForFunction(()=>!document.querySelector('.film-dissolve'));
    const safe=await page.evaluate(()=>!document.querySelector('#puzzle-container dialog[open], #opening[open]'));
    check(safe,'world capture only');
    if(checkpointId === 'cp22-r1')await page.locator('#viewport').screenshot({path:join(output,id+'-game.png')});
  }
  await page.waitForFunction(async()=>{
    const a=(await import('/audio/runtime.mjs')).getAudioRuntime().inspect();
    return !a.pauseReasons.includes('film')&&(!a.unlocked||a.pauseReasons.length>0||a.contextState==='running');
  });
  if(id==='V01'){
    sameMusicSource=await page.evaluate(()=>Promise.race([window.i03ResumedAudio,new Promise(r=>setTimeout(()=>r(false),2500))]));
    if(!sameMusicSource)console.error('audio resume',await page.evaluate(async()=>{
      const a=(await import('/audio/runtime.mjs')).getAudioRuntime().inspect();
      return {context:a.contextState,pauseReasons:a.pauseReasons,ended:!!window.i03HeldSource.i03Ended};
    }));
    check(sameMusicSource,'same music source resumed');
  }
  const outcome=await page.evaluate(id=>window.xetopiaInspect().film[id].state,id);
  check(await page.evaluate(()=>window.i03Unchanged),'no reward change during film');
  films.push({id,outcome,canvasAligned:true,mediaDecoded:true,worldFrozen:true,audioHoldReleased:true,
    resultsUnchanged:true,sameMusicSource,guideTimingDeltaMs,resumedMs,resumedWallMs});
  console.log('film',id,outcome);
}
await page.exposeFunction('i03Cue',id=>{
  processing=processing.then(()=>verifyFilm(id)).catch(e=>{filmError=e;});
});
await page.addInitScript(()=>{
  window.i03FilmCount=0;
  window.i03Sources=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
    window.i03Sources.push(this);this.addEventListener('ended',()=>{this.i03Ended=true;},{once:true});
    return start.apply(this,args);
  };
  const proof=()=>{
    const s=window.xetopiaInspect?.();if(!s)return '';
    return JSON.stringify([s.campaign.stage,s.campaign.bossResults,s.campaign.bossAttempt,
      s.world.keys,s.world.quiz,s.world.completed,s.world.solvedCount,s.boss,
      ...[s.riddle,s.sudoku,s.grid,s.akari,s.iceFirst,s.islandFirst,...Object.values(s.horrorQuizzes)].map(b=>b.results)]);
  };
  let before;
  const original=HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal=function(){
    const result=original.call(this);
    if(this.id==='opening'){before=proof();window.i03FilmCount++;void window.i03Cue(this.dataset.film);}
    return result;
  };
  const close=HTMLDialogElement.prototype.close;
  HTMLDialogElement.prototype.close=function(...args){
    if(this.id==='opening')window.i03Unchanged=proof()===before;
    return close.apply(this,args);
  };
});
page.on('pageerror',()=>errors.push('pageerror'));

async function settled(){
  await processing;if(filmError)throw filmError;
}
// The physical route may see an awarded result while the film is on screen.
// Wait before issuing its next player action, including movement evaluated inside the page.
const quiet=new Proxy(page,{get(target,k){
  if(k==='screenshot')return async()=>{};
  if(k==='keyboard')return new Proxy(target.keyboard,{get(keyboard,action){
    return async(...args)=>{await settled();return keyboard[action](...args);};
  }});
  if(k==='evaluate'||k==='waitForFunction')return async(...args)=>{
    await settled();const value=await target[k](...args);await settled();return value;
  };
  if(k==='goto')return async(...args)=>{const result=await target.goto(...args);await settled();return result;};
  const value=target[k];return typeof value==='function'?value.bind(target):value;
}});

async function route(){
  const read=path=>readFile(path,'utf8');
  const hearts=await read('game/browser-tests/hearts-campaign.mjs');
  const feel=await read('game/browser-tests/feel-campaign.mjs');
  function between(s,a,b,replacement){const i=s.indexOf(a),j=s.indexOf(b,i+a.length);check(i>=0&&j>i,'route anchor');return s.slice(0,i)+replacement+s.slice(j);}
  const adaptation=hearts.slice(hearts.indexOf('  let source=await readFile'),hearts.indexOf('  const route=runInNewContext'));
  const source=await runInNewContext('(async()=>{'+adaptation+';return source})()', {readFile,between,old:false});
  const adapt=runInNewContext('('+feel.slice(feel.indexOf('function adaptRoute'),feel.indexOf('registerHooks({load'))+')',{previous:false});
  const crossBack=runInNewContext('('+hearts.slice(hearts.indexOf('async function crossBack'),hearts.indexOf('async function layout'))+')',{page:quiet});
  // Keep old route diagnostics (including any selector text) entirely in memory.
  const firstCross=async()=>{
    await quiet.locator('#canvas-host canvas').focus();
    await quiet.evaluate(()=>new Promise((resolve,reject)=>{
      const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
      const start=performance.now();let jumped=false;
      key('keydown','KeyD');
      function frame(){
        const w=window.xetopiaInspect().world;
        if(performance.now()-start>8500){key('keyup','KeyD');reject(Error('I03 lava crossing'));return;}
        if(!jumped&&w.player.x>=600){key('keydown','Space');key('keyup','Space');jumped=true;}
        if(jumped&&w.support==='floor1b'&&w.player.x>=848){key('keyup','KeyD');resolve();return;}
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }));
  };
  const sourceLines=adapt(source).replace("await move(600);await jump('d','floor1b');await move(848);","await firstCross();").split('\n').map((line,i)=>
    /^    (await |assert\()/.test(line) ? '    mark('+i+');'+line : line);
  const execute=runInNewContext('('+sourceLines.join('\n').trim()+')',{
    URL,console:{log(){},error(){}},setTimeout,clearTimeout,crossBack,firstCross,mark:n=>{routeLine=n;},
    recordFailed(r,list){if(!r.url().includes('.mp4')&&r.failure()?.errorText!=='net::ERR_ABORTED')list.push('resource');},
    quiz:async()=>{},probe:async()=>{},solve:async kind=>{
      phase='guide '+kind;
      const restart=Symbol('repeat practice');
      let countAtRestart;
      const options={fullIntro:false,
        capture:async(_frame,label)=>{
          await settled();
          if(label==='practice'){
            const help=(await guideFrame(page)).locator('button[data-act="help"]:visible').first();
            if(await help.count()){
              const before=await count();await help.click();await settled();
              check(await count()===before,'hint silent');await help.click();negatives.push(kind+' hint');
            }
          }
          if(label==='challenge-wrong')negatives.push(kind+' wrong');
          if(label==='result'){
            if(countAtRestart!==undefined){
              check(await count()===countAtRestart,'repeat practice silent');
              negatives.push(kind+' repeated verified practice');return;
            }
            const button=(await guideFrame(page)).locator('button[data-act="restart"]:visible').first();
            if(await button.count()){
              countAtRestart=await count();await button.click();throw restart;
            }
          }
        },
        resume:async(_kind,label)=>{
          if(label!=='intro')return;
          await settled();const before=await count();
          await page.locator('[data-guide-close]').click();
          await page.locator('#canvas-host canvas').focus();await page.keyboard.press('e');
          await page.locator('.xeto-guide-frame').waitFor();await settled();
          check(await count()===before,'reopen silent');negatives.push(kind+' reopen');
        },checkLocked:async()=>{check(!await page.locator('#opening[open]').count(),'no cue on hint or wrong');}
      };
      const guidePage=soundEdition?(await import('./film-sound-session.mjs')).currentGuidePage(quiet,kind):quiet;
      try{
        try{await solveGuide(guidePage,kind,options);}
        catch(error){if(error!==restart)throw error;await solveGuide(guidePage,kind,options);}
      }catch(error){
        if(soundEdition){
          const locations=[...String(error.stack).matchAll(/(?:guide-driver|film-cel-campaign)\.mjs:(\d+):/g)].map(m=>m[1]);
          await writeFile(join(output,'guide-diagnostic.json'),JSON.stringify({kind,locations,error:error.name},null,2));
        }
        throw error;
      }
      phase='world';
    },
  });
  const result=await execute(quiet,{baseURL:run.url,outputDir:output});
  if(result.status!=='passed'){
    const diagnostics=await page.evaluate(()=>{
      const s=window.xetopiaInspect();return {mode:s.world.mode,stage:s.campaign.stage,focused:document.hasFocus(),
        film:document.querySelector('#opening[open]')?.dataset.film??null,modal:!!document.querySelector('#puzzle-container dialog[open]')};
    });
    console.error('route observation',diagnostics,safeError(result.failure));
  }
  check(result.status==='passed','physical route '+routeLine);
}
async function battle(){
  phase='boss defeat';
  await page.locator('#canvas-host canvas').evaluate(c=>c.blur());
  await page.waitForFunction(()=>window.xetopiaInspect().campaign.bossFailures>0,null,{timeout:90000});
  const before=await count();
  await page.locator('#canvas-host canvas').focus();await page.keyboard.press('e');
  await page.waitForFunction(()=>!!window.xetopiaInspect().boss);
  check(await count()===before,'retry silent');negatives.push('boss defeat and retry');
  phase='boss victory';
  let walking=0,usedF=false,usedQ=false,lastRecover=false;
  const start=Date.now();
  while(Date.now()-start<180000){
    const state=await page.evaluate(()=>{const s=window.xetopiaInspect();return {boss:s.boss,ending:s.campaign.stage==='ending'};});
    if(state.ending){await settled();return;}
    const b=state.boss;check(b&&b.state!=='lost','boss retry lost');
    const {walk,jump,swing,shoot}=bossInput(b);
    if(walk!==walking){
      if(walking)await page.keyboard.up(walking<0?'a':'d');
      if(walk)await page.keyboard.down(walk<0?'a':'d');
      walking=walk;
    }
    if(b.phase==='recover'&&!lastRecover){usedF=false;usedQ=false;}
    lastRecover=b.phase==='recover';
    if(jump)await page.keyboard.press('Space');
    if(swing&&(b.minions?.length||!usedF)){await page.keyboard.press('f');if(!b.minions?.length)usedF=true;}
    if(shoot&&!usedQ){await page.keyboard.press('q');usedQ=true;}
    await delay(28);
  }
  throw Error('I03 battle timeout');
}
try{
  await route();await settled();await battle();
  if(soundSession){
    check(soundSession.rows.length===25&&soundSession.rows.every(r=>r.passed),'film sound measurements');
    check(Object.values(soundSession.incidents).every(n=>n===0),'film sound browser incidents');
  }
  check(films.map(f=>f.id).join()===expected.join(),'25 triggers in order');
  newGame=true;phase='new game';await page.locator('#explore').click();
  await page.waitForFunction(()=>!!document.querySelector('#opening[open]'));await settled();
  check(await page.locator('[data-film-skip]').isHidden(),'new game first view');
  check(errors.length===0,'normal page errors');
  await writeFile(join(output,'report.json'),JSON.stringify({status:'passed',checkpoint:run.checkpoint,
    browser:run.browser.version(),films,negatives,newGameRequired:true,pageErrors:errors.length},null,2)+'\n');
  console.log('PASS 25 triggers');
}catch(error){
  if(soundSession){
    const code=safeError(filmError??error);
    await writeFile(join(output,'route-failure.json'),JSON.stringify({phase,routeLine,lastFilm:films.at(-1)?.id,code},null,2));
  }
  console.error('FAILED',phase,'route line',routeLine,'last film',films.at(-1)?.id??'none',safeError(filmError??error));
  process.exitCode=1;
}finally{await run.close();}
