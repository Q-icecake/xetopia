import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const out='docs/evidence/cp21-r2/browser';
const origin='http://127.0.0.1:5173';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge'});
const selectedStages=process.argv.slice(2);
const stages=selectedStages.length?selectedStages:['horror','gyaru','island','ice','marbles'];

// Use the shipping keyboard listeners and the read-only inspection API, including
// the narrow return jump at x=733 from the previous campaign driver.
async function approach(stage){
  const world=()=>window.xetopiaInspect().world;
  const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
  const down=code=>key('keydown',code),up=code=>key('keyup',code);
  const press=code=>{down(code);up(code);};
  const until=(predicate,label)=>new Promise((resolve,reject)=>{
    const start=performance.now();
    function poll(){
      const state=world();
      if(predicate(state)){resolve();return;}
      if(performance.now()-start>11000){reject(Error(label+' '+JSON.stringify({player:state.player,support:state.support})));return;}
      requestAnimationFrame(poll);
    }
    poll();
  });
  const move=async x=>{
    const right=world().player.x<x, code=right?'KeyD':'KeyA';
    down(code);
    try{await until(w=>right?w.player.x>=x:w.player.x<=x,'walk '+x);}finally{up(code);}
  };
  const jump=async (support,direction)=>{
    if(direction)down(direction);
    try{press('Space');await until(w=>w.support===support,'jump '+support);}finally{if(direction)up(direction);}
  };
  if(stage==='gyaru'){
    await move(600);await jump('floor1b','KeyD');await move(848);
    down('KeyA');
    try{
      await until(w=>w.player.x<=733,'return lip');press('Space');
      await until(w=>w.support==='floor1a'&&w.player.x<640,'return landing');
    }finally{up('KeyA');}
    await move(500);await jump('stair');await jump('floor2','KeyA');await move(286);await move(90);
    await until(w=>w.lift.state==='top'&&w.support==='lift','lift');await move(386);
  }else if(stage==='horror'||stage==='marbles'){
    await move(140);await until(w=>w.raft.x<175&&w.raft.dir===1,'first raft');
    await move(230);await until(w=>w.raft.x>=275,'raft landing');await move(348);
    await jump('lift','KeyD');await move(460);await jump('raft2','KeyD');
    await until(w=>w.raft2.x>=590,'second raft');await move(738);await move(850);
    await jump('stair1');await jump('stair2');await jump('floor2');await move(840);
  }else{
    if(stage==='island'){
      await move(330);await until(w=>w.log.x<=345&&w.log.dir===1,'log arrival');
      await move(365);await until(w=>w.log.x>=500,'log crossing');
    }
    await move(710);await move(850);
    for(const foot of [506,464,422]){
      press('Space');await until(w=>w.player.grounded&&Math.abs(w.player.y+40-foot)<1,'terrace '+foot);
    }
    press('Space');await move(818);
    await until(w=>w.player.grounded&&w.floor===2,'terrace top');await move(336);
  }
  if(stage==='marbles'){
    press('KeyE');
    const quiz=()=>document.querySelector('dialog.story-quiz[open]');
    await until(()=>!!quiz(),'first chest');
    quiz().querySelector('input[value=one]').click();
    quiz().querySelector('button[type=submit]').click();
    await until(()=>!quiz()&&world().mode==='world','first answer');
    await move(636);await jump('button');
    await until(w=>w.buttonMs>=2930,'bell beat');press('KeyE');
    await until(w=>w.bridge,'bridge');await move(190);
    await until(w=>w.floor===3&&w.wind===null,'wind');await move(234);
    for(const x of [374,590]){
      await move(x);
      for(let i=0;i<3;i++){
        press('KeyF');await new Promise(r=>setTimeout(r,510));
      }
    }
    await move(866);down('KeyW');
    try{await until(w=>w.floor===4,'ladder');}finally{up('KeyW');}
    await move(345);
    if(!world().keys.key2||world().nearby!=='second')throw Error('second key or chest missing');
    return;
  }
  const w=world();
  if(!w.keys.key1||w.nearby!==(stage==='gyaru'?'riddle':'first'))throw Error('chest or key missing at '+w.player.x);
}

async function capture(checkpoint,stage){
  const marbles=stage==='marbles',horror=stage==='horror'||marbles;
  const url=origin+'/checkpoints/'+checkpoint+'/'+(stage==='gyaru'?'':'?inspectStage='+(horror?'horror':stage));
  const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try {
    await page.addInitScript(()=>{
      sessionStorage.setItem('xetopia.film.V00.seen','1');
      window.addEventListener('keydown',function stamp(e){
        if(e.code!=='KeyE')return;
        const start=performance.now();
        const observer=new MutationObserver(()=>{
          if(!document.querySelector('dialog.story-quiz[open]'))return;
          window.quizOpenMs=performance.now()-start;
          observer.disconnect();
        });
        observer.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
      },true);
    });
    const quiz=page.locator('dialog.story-quiz[open]');
    // Other maps use a fixed clock for identical model steps and screenshot timing.
    if(!horror){
      await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
      await page.clock.pauseAt(new Date('2026-01-01T00:00:02Z'));
    }
    await page.goto(url);
    // Complete asynchronous asset loads before sending movement.
    if(!horror)await page.clock.runFor(320);
    if(stage==='gyaru')await page.locator('[data-film-skip]').evaluate(el=>el.click());
    await page.locator('#canvas-host canvas').focus();
    if(horror)await page.waitForFunction(()=>window.xetopiaInspect().world.steps>0);
    else await page.clock.runFor(160);
    const route=page.evaluate(approach,stage);
    if(!horror){
      let finished=false;
      route.then(()=>{finished=true;},()=>{finished=true;});
      for(let i=0;!finished&&i<100;i++)await page.clock.runFor(320);
    }
    await route;
    if(stage==='horror'&&checkpoint==='cp21-r2')await page.screenshot({path:out+'/horror-world.png'});
    await page.keyboard.press('e');
    if(!horror)await page.clock.runFor(960);
    await quiz.waitFor();
    const metadata={url,stage,openMs:await page.evaluate(()=>window.quizOpenMs),realTime:horror,
      question:await quiz.locator('.choice-question').innerText(),viewport:page.viewportSize(),samples:[]};
    if(horror)assert(metadata.openMs>0&&metadata.openMs<=1500);
    const captureState=async state=>{
      const variants=marbles?['a']:horror&&checkpoint==='cp21-r2'?['a','b']:[horror?'r1':checkpoint];
      for(const variant of variants){
        const source=await quiz.evaluate(async(el,variant)=>{
          if(variant==='a')el.style.removeProperty('--quiz-backdrop');
          if(variant==='b')el.style.setProperty('--quiz-backdrop','url("/minigames/assets/quiz/horror-backdrop-b.webp")');
          // Resolve the browser-computed CSS image, including the actual Vite asset base.
          const value=getComputedStyle(el).backgroundImage;
          const url=value.match(/url\("([^"]+)"\)/)[1];
          const image=new Image();
          image.src=url;await image.decode();await document.fonts.ready;
          return {url:image.src,width:image.naturalWidth,height:image.naturalHeight};
        },variant);
        assert.equal(source.width,1280);
        if(horror)await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        else await page.clock.runFor(32);
        const filename=stage+'-'+variant+'-'+state+'.png';
        await page.screenshot({path:out+'/'+filename,animations:'disabled'});
        metadata.samples.push({state,variant,filename,decoded:source});
      }
      if(horror&&checkpoint==='cp21-r2')await quiz.evaluate(el=>el.style.removeProperty('--quiz-backdrop'));
    };
    assert.equal(await quiz.locator('input:checked').count(),0);
    await captureState('open');
    if(marbles){
      const dots=quiz.locator('.marble');
      assert.equal(await dots.count(),5);
      await dots.first().click();
      assert.equal(await quiz.locator('.marble.counted').count(),1);
      await captureState('counted');
      assert.deepEqual(errors,[]);
      await writeFile(out+'/marbles-cp21-r2.json',JSON.stringify(metadata,null,2)+'\n');
      console.log(checkpoint,stage,metadata.openMs,'ms');return;
    }
    const option=horror?quiz.locator('input[value=three]'):quiz.locator('input[type=radio]').first();
    if(horror)await option.click();
    else await option.evaluate(el=>el.click());
    assert.equal(await quiz.locator('input:checked').count(),1);
    metadata.selection=await quiz.locator('input:checked').inputValue();
    await captureState('selected');
    if(horror){
      await quiz.locator('button[type=submit]').click();
      await quiz.locator('.choice-wrong').waitFor();
      metadata.wrongMessage=await quiz.locator('.choice-bubble').first().innerText();
      assert.match(metadata.wrongMessage,/하트/);
      await captureState('wrong');
    }
    metadata.quizRect=await quiz.boundingBox();
    metadata.hp=await page.evaluate(()=>window.xetopiaInspect().world.player.hp);
    assert.deepEqual(errors,[]);
    await writeFile(out+'/'+stage+'-'+checkpoint+'.json',JSON.stringify(metadata,null,2)+'\n');
    console.log(checkpoint,stage,metadata.openMs,metadata.samples.length,'captures');
  }finally{await page.close();}
}
try {
  for (const stage of stages)for (const checkpoint of stage==='marbles'?['cp21-r2']:['cp21-r1','cp21-r2'])await capture(checkpoint,stage);
}finally{await browser.close();}
