import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {HEART_LABELS} from '../world/src/hearts.ts';
const url=process.env.XETOPIA_URL,out='docs/evidence/cp18-r1/lines';
assert(url?.endsWith('/cp18-r1/'));await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge'});
const page=await browser.newPage({viewport:{width:320,height:568}}),external=[],errors=[];
await page.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(url).origin){external.push(u.href);return r.abort();}return r.continue();});
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const result={};
try{
  await page.addInitScript(()=>sessionStorage.setItem('xetopia.film.V00.seen','1'));
  await page.goto(url);await page.locator('[data-film-skip]').click();await page.waitForTimeout(550);
  const labels=Object.values(HEART_LABELS).filter(s=>s!=='정답!');
  // Typography-only specimens use the shipped styles in a second document.
  // No game instance receives a synthetic collision or a forged answer.
  const style=await page.evaluate(()=>[...document.querySelectorAll('link[rel=stylesheet],style')].map(el=>{
    if(el.tagName==='STYLE')return el.outerHTML;
    return '<link rel="stylesheet" href="'+el.href+'">';
  }).join('\n'));
  const hud=await page.locator('.world-hud').evaluate(el=>el.outerHTML);
  const pips='<span class="heart-pips"><i class="heart-cell">♥</i><i class="heart-cell heart-lost empty">♡</i><i class="heart-cell empty">♡</i><i class="heart-cell empty">♡</i></span>';
  const specimens=[];
  for(const label of labels){
    specimens.push(['이유',label+' −1']);
    const particle=(label.charCodeAt(label.length-1)-0xac00)%28===0||label.endsWith('물')?'로':'으로';
    specimens.push(['재시작',label+particle+' 하트를 모두 잃었어 — 맵 처음부터!']);
    specimens.push(['다시 찾기','지난번엔 '+label+'에서 하트를 가장 많이 잃었어']);
  }
  specimens.push(['이유','정답! +1'],['가이드','실전: 틀리면 하트 −1'],['가이드','실전 오답 −1'],['가이드','막히면 도움 버튼을 눌러 봐'],
    ['퀴즈','아직 맞지 않아. 하트 하나를 잃었어.'],['퀴즈','이미 틀린 답이야.']);
  const fixture=await browser.newPage({viewport:{width:320,height:568}});
  await fixture.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin){external.push(u.href);return r.abort();}return r.continue();});
  await fixture.route('**/hearts-layout-specimens',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:
    '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+style+
    '<body class="story" data-stage="horror"><main id="viewport">'+hud+'<div id="heart-restart" data-phase="dark"><strong></strong></div><output id="heart-recap"></output></main>'+
    '<div id="puzzle-container"><dialog class="story-quiz" data-stage="horror"><label class="choice-wrong"></label><div class="choice-feedback"><p class="choice-bubble" role="status"></p></div></dialog>'+
    '<dialog class="xeto-guide-dialog"><header class="xeto-guide-bar"><span>전력망</span><div class="guide-hearts">'+pips+'<span data-note></span><b>↓</b></div><button>닫기</button></header></dialog></div></body></html>'}));
  await fixture.goto(new URL('/hearts-layout-specimens',url).href);
  result.lines=await fixture.evaluate(specimens=>specimens.map(([kind,text])=>{
    const selector={'이유':'#heart-reason','재시작':'#heart-restart strong','다시 찾기':'#heart-recap','가이드':'[data-note]','퀴즈':'.choice-bubble'}[kind];
    document.querySelectorAll('dialog').forEach(d=>d.open=kind===(d.classList.contains('story-quiz')?'퀴즈':'가이드'));
    const el=document.querySelector(selector);el.textContent=text;
    const range=document.createRange();range.selectNodeContents(el);const boxes=[...range.getClientRects()];
    return {kind,text,lines:boxes.length,inside:boxes.every(r=>r.left>=-.5&&r.right<=320.5)};
  }),specimens);
  await fixture.emulateMedia({reducedMotion:'reduce'});
  result.reducedMotion=await fixture.locator('#hearts i').first().evaluate(el=>{el.classList.add('heart-lost');return getComputedStyle(el,'::after').animationName==='none';});
  assert(result.lines.every(l=>l.lines===1&&l.inside),JSON.stringify(result.lines.filter(l=>l.lines!==1||!l.inside)));
  assert(result.reducedMotion);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);result.passed=true;
}catch(e){result.failure=String(e.stack??e);process.exitCode=1;}
finally{await writeFile(out+'/report.json',JSON.stringify({...result,errors,external},null,2));console.log(JSON.stringify({passed:result.passed,lines:result.lines?.length,failure:result.failure}));await browser.close();}
