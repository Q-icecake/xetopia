import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {resolve} from 'node:path';

// Only semantic targets and elapsed times leave the page. Never serialize a widget or a DOM dump.
export function observeInput(){
  const log={firstAction:null,firstInputMs:null,firstTarget:null,discoveryMs:null,unresponsiveClicks:0,afterError:null,help:false,phases:[]};
  let opened,targetShown,wrong=false;
  window.pilotObservation=log;
  // The independent preview keeps its completed handle private. Observe only its
  // existing snapshot's timing counters at the structured-clone boundary.
  if(window===window.top){
    const copy=window.structuredClone;
    window.structuredClone=function(value,...args){
      const result=copy.call(this,value,...args);
      if(value?.courseVersion===2&&value.timing&&Number.isInteger(value.hintsUsed)){
        const {guideMs,practiceMs,challengeMs}=value.timing;
        window.pilotGuideTotals={guideMs,practiceMs,challengeMs,hintsUsed:value.hintsUsed};
      }
      return result;
    };
  }
  const phase=()=>document.querySelector('#xeto-ice-akari')?.dataset.phase;
  new MutationObserver(()=>{
    if(opened===undefined&&document.querySelector('.story-quiz[open],#xeto-ice-akari'))opened=performance.now();
    if(targetShown===undefined&&document.querySelector('.story-quiz[open] [data-toy],#xeto-ice-akari [data-intro-target]'))targetShown=performance.now();
    const p=phase();if(p&&log.phases.at(-1)!==p)log.phases.push(p);
  }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['open','data-phase']});
  document.addEventListener('click',e=>{
    const t=e.target.closest('button,input,label,[data-intro-target]');
    if(opened===undefined)return;
    if(!t){if(e.target.closest('.choice-content,.ak-main'))log.unresponsiveClicks++;return;}
    const act=t.dataset.act;
    const role=t.hasAttribute('data-toy')?'장난감':t.matches('input[type=radio],label')?'보기':
      t.hasAttribute('data-intro-target')?'소개 전구·벽':t.matches('.ak-cell')?'판의 칸':
      t.dataset.choiceAct||act||t.getAttribute('type')||'버튼';
    if(!log.firstAction){log.firstAction=role;log.firstInputMs=Math.max(0,Math.round(performance.now()-opened));}
    if(!log.firstTarget&&targetShown!==undefined&&(t.hasAttribute('data-intro-target')||t.closest('.story-quiz'))){
      log.firstTarget=role;log.discoveryMs=Math.max(0,Math.round(performance.now()-targetShown));
    }
    if(wrong&&!log.afterError){log.afterError=role;wrong=false;}
    if(role==='hint'||role==='help')log.help=true;
    if(!t.matches('label')&&!t.disabled){
      let changed=false;
      const dom=new MutationObserver(()=>{changed=true;});
      dom.observe(document,{subtree:true,attributes:true,childList:true,characterData:true});
      setTimeout(()=>{dom.disconnect();if(!changed&&t.isConnected)log.unresponsiveClicks++;},230);
    }
  },true);
  window.pilotObservedError=()=>{wrong=true;};
}

export const maskQuiz=`
  #hearts{visibility:hidden!important}
  .heart-pips{position:relative}
  .heart-pips .heart-cell{opacity:0!important}
  .heart-pips::after{content:'♥';position:absolute;inset:0;display:grid;place-items:center;color:#ffd9e8}
  .heart-pips:has(.heart-lost)::after{content:'💔'}
  .choice-options label span,.king-sound,.toy-why,.choice-hint,.king-toy b{filter:blur(12px)!important}
  html[data-private-result] .choice-options label span {filter:blur(14px)!important}
  html[data-private-result] .choice-bubble,html[data-private-result] .toy-why,html[data-private-result] .king-sound {color:transparent!important;text-shadow:none!important}
  html[data-private-result] #opening video{filter:blur(18px)}
  #result,pre,output{opacity:0!important}
`;
// Tutorial examples are public. A phase selector masks the live boards before their first paint.
export const maskGuide=`
  :is([data-phase=practice],[data-phase=challenge],[data-phase=result]) .ak-board {isolation:isolate;position:relative;background:#35404b}
  :is([data-phase=practice],[data-phase=challenge],[data-phase=result]) .ak-row,
  :is([data-phase=practice],[data-phase=challenge],[data-phase=result]) .ak-row>* {opacity:0!important;transition:none!important}
  :is([data-phase=practice],[data-phase=challenge],[data-phase=result]) .ak-board::after {content:"";position:absolute;inset:0;background:#35404b;z-index:100;pointer-events:none}
  :is([data-phase=practice],[data-phase=challenge],[data-phase=result]) .ak-meter b,
  :is([data-phase=practice],[data-phase=challenge],[data-phase=result]) .ak-meter small {visibility:hidden}
  [data-phase=result] .ak-board::after{content:'배치 가림 · 밝아진 칸 발췌';display:grid;align-content:end;justify-content:center;padding:8px;color:white;font:600 12px sans-serif}
  .ak-check {position:relative;color:transparent!important}
  .ak-check::after {content:'판 위의 표시를 살펴보세요';position:absolute;inset:0;display:grid;place-items:center;color:#ffe1e7}
  pre,output{opacity:0!important}
`;

// Show an anonymous crop at the same position each time. A recording cannot reconstruct
// placements from successive frames. The closed shadow also keeps the crop out of game input.
export function isolateGuideFeedback(){
  const root=document.querySelector('#xeto-ice-akari');
  const css=[...document.querySelectorAll('style')].filter(s=>!s.textContent.includes('.ak-row>*{opacity:0')).map(s=>s.textContent).join('\n');
  const isolate=()=>{
    const board=root.querySelector('.ak-board');
    if(!board||board.querySelector('[data-private-crop]')||!['practice','challenge','result'].includes(root.dataset.phase))return;
    const target=root.dataset.phase==='result'?board.querySelector('.ak-cell[data-lit=true][data-bulb=false]'):root.querySelector('.ak-checked-now [data-show-reason]')||root.querySelector('.ak-checked-now [data-dark=true]')||root.querySelector('button.ak-cell[data-new=true][data-bulb=true]')||
      root.querySelector('button.ak-cell[data-conflict=true]')||root.querySelector('button.ak-cell:focus');
    if(!target)return;
    const samples=[target];
    if(target.matches('[data-conflict=true],[data-new=true]')){
      const neighbor=[target.previousElementSibling,target.nextElementSibling].find(n=>n?.matches('.ak-cell[data-lit=true]'));
      if(neighbor)samples.push(neighbor);
    }
    const host=document.createElement('span');host.dataset.privateCrop='';host.setAttribute('aria-hidden','true');
    host.style.cssText='position:absolute;inset:0;display:grid;place-items:center;z-index:101;pointer-events:none';
    const shadow=host.attachShadow({mode:'closed'}),style=document.createElement('style');
    style.textContent=css+'\n#xeto-ice-akari{display:contents!important}.sample{display:flex;--size:46px}.sample .ak-count,.sample .ak-wall b,.sample .ak-tag{visibility:hidden!important}.sample .ak-wall-dots{filter:blur(5px)}';
    const view=document.createElement('div');view.id=root.id;view.dataset.motion=root.dataset.motion;
    const row=document.createElement('div');row.className=target.closest('.ak-checked-now')?'sample ak-checked-now':'sample';
    for(const sample of samples){
      const copy=sample.cloneNode(true);
      for(const k of ['data-wall','data-cell','data-n','aria-label','tabindex'])copy.removeAttribute(k);
      copy.inert=true;row.append(copy);
    }
    view.append(row);shadow.append(style,view);board.append(host);
    if(row.classList.contains('ak-checked-now'))setTimeout(()=>row.classList.remove('ak-checked-now'),1500);
  };
  new MutationObserver(isolate).observe(root,{childList:true,subtree:true});isolate();
}

// Playwright supplies JPEG screencast frames. The existing FFmpeg encodes the
// sampled wall clock without requiring a second Playwright browser installation.
export async function record(page,file){
  const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','12','-i','pipe:0','-an','-c:v','libvpx-vp9','-deadline','realtime','-cpu-used','8','-pix_fmt','yuv420p',...(file.endsWith('akari.webm')?['-g','240','-force_key_frames','expr:gte(t,n_forced*20)','-f','segment','-segment_time','20','-reset_timestamps','1',resolve(file.replace('.webm','-part-%02d.webm'))]:[resolve(file)])],{stdio:['pipe','ignore','ignore'],windowsHide:true});
  const closed=once(encoder,'close');
  let frame=null,count=0;
  await page.screencast.start({size:page.viewportSize(),quality:68,fps:12,onFrame:f=>{frame=f.data;}});
  const push=()=>{if(frame&&!encoder.stdin.writableNeedDrain){encoder.stdin.write(frame);count++;}};
  const tick=setInterval(push,1000/12);
  return async()=>{clearInterval(tick);push();await page.screencast.stop();encoder.stdin.end();if((await closed)[0]!==0||!count)throw Error('video encoding');};
}

export async function navigateWithKeys(page,locator){
  await locator.waitFor({state:'attached'});
  for(let n=0;n<110;n++){
    const move=await locator.evaluate(target=>{
      const doc=target.ownerDocument,active=doc.activeElement;
      if(doc.hasFocus()&&active===target)return 'ready';
      if(doc.hasFocus()&&target.matches('input[type=radio]')&&active?.matches('input[type=radio]'))return 'ArrowRight';
      if(doc.hasFocus()&&target.matches('button.ak-cell')&&active?.matches('button.ak-cell')){
        const [r,c]=active.dataset.cell.split(',').map(Number),[y,x]=target.dataset.cell.split(',').map(Number);
        // Walls can disconnect rows. Search the same arrow navigation graph that the guide exposes.
        const grid=new Map([...doc.querySelectorAll('button.ak-cell')].map(e=>[e.dataset.cell,e]));
        const todo=[[r,c,null]],seen=new Set([active.dataset.cell]);
        for(const [cy,cx,first] of todo){
          for(const [dy,dx,k] of [[0,1,'ArrowRight'],[0,-1,'ArrowLeft'],[1,0,'ArrowDown'],[-1,0,'ArrowUp']]){
            for(let d=1;d<=grid.size;d++){
              const yy=cy+dy*d,xx=cx+dx*d,key=yy+','+xx;
              if(!grid.has(key))continue;
              if(yy===y&&xx===x)return first||k;
              if(!seen.has(key)){seen.add(key);todo.push([yy,xx,first||k]);}
              break;
            }
          }
        }
      }
      return 'Tab';
    });
    if(move==='ready')return;
    await page.keyboard.press(move);
  }
  throw Error('keyboard navigation');
}
