import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {chromium} from 'playwright';
import {observe,save} from './audio-observe.mjs';
const url=new URL(process.env.XETOPIA_URL);
assert.equal(url.hostname,'127.0.0.1');assert.equal(url.pathname,'/checkpoints/cp20-r1/');
url.search='inspectStage=horror&audioTrace=1';
const out='docs/evidence/cp20-r1/bell';await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge'});
const page=await browser.newPage({viewport:{width:960,height:600},hasTouch:true});
try{
  await observe(page);await page.goto(url.href);
  const wait=(fn,arg,timeout=18000)=>page.waitForFunction(fn,arg,{timeout});
  const state=()=>page.evaluate(()=>window.xetopiaInspect());
  await wait(()=>window.xetopiaInspect?.().world.steps>0);
  await page.locator('#canvas-host canvas').click();
  const move=async x=>{
    const right=(await state()).world.player.x<x,key=right?'d':'a';await page.keyboard.down(key);
    try{await wait(({x,right})=>right?window.xetopiaInspect().world.player.x>=x:window.xetopiaInspect().world.player.x<=x,{x,right});}
    finally{await page.keyboard.up(key);}
  };
  const jump=async(dir,support)=>{
    if(dir)await page.keyboard.down(dir);await page.keyboard.press('Space');
    try{await wait(s=>window.xetopiaInspect().world.support===s,support);}finally{if(dir)await page.keyboard.up(dir);}
  };
  const src=await readFile('game/verification/experience-campaign.playwright.js','utf8');
  const a=src.indexOf('    await move(140);'),b=src.indexOf('await wait(()=>window.xetopiaInspect().world.bridge);',a);
  assert(a>=0&&b>a);
  await runInNewContext('(async()=>{'+src.slice(a,b)+'})()',{page,wait,state,move,jump,assert,shot:async()=>{}});
  const windows=[];
  for(let attempt=0;attempt<4;attempt++){
    await wait(()=>window.xetopiaInspect().world.bell.phase==='count');
    const target=[26000,1900,2200,2950][attempt];
    await wait(t=>window.xetopiaInspect().world.buttonMs>=t,target,33000);
    if(attempt===2)await page.locator('#interact').tap();else await page.keyboard.press('e');
    const w=(await state()).world;
    windows.push({misses:w.bell.misses,stoppedAt:w.bell.stoppedAt,open:w.bridge});
    if(attempt===2)await wait(()=>window.xetopiaInspect().world.bell.phase==='demo');
  }
  assert(windows.at(-1).open);
  const proof=await save(page,out),until=proof.events.filter(e=>e.name==='bell:stop');
  const first=proof.events.find(e=>e.name==='bell:tick').at;
  assert.equal(until.length,4);
  const beatTimes=proof.events.filter(e=>e.name==='bell:tick').map(e=>e.countMs);
  assert.equal(beatTimes.length,12);
  assert(beatTimes.every(t=>t<=1000.001));
  const during=proof.trace.filter(e=>e.kind==='start'&&e.at>=first&&e.at<=until.at(-1).at);
  assert.equal(during.filter(e=>e.eventId==='A03').length,0);
  const unprompted=[];
  for(const end of until){
    const beat=proof.events.filter(e=>e.name==='bell:tick'&&e.at<end.at).at(-1);
    unprompted.push(...during.filter(e=>e.at>beat.at+17&&e.at<end.at&&['bell:tick','P01','A03'].includes(e.eventId)));
  }
  assert.deepEqual(unprompted,[]);
  await writeFile(out+'/result.json',JSON.stringify({windows,beatTimes,randomBells:0,unprompted,demoHints:during.filter(e=>e.eventId==='P02').length},null,2));
  console.log(JSON.stringify(windows));
}finally{await browser.close();}
