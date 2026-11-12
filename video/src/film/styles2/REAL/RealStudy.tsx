import {AbsoluteFill,continueRender,delayRender,useCurrentFrame} from 'remotion';
import {useLayoutEffect} from 'react';
import {Study2} from '../shared2';
import {Materials} from './Materials';
import {Architecture,Desk,Foreground} from './Room';
import {mix,propsList,smooth,state,X_PATH,type RealId} from './model';
import type {MomentProps} from '../../styles/shared';
declare const process:{env:Record<string,string|undefined>};

const Actor=({id,moment,frame,s}:{id:RealId;moment:number;frame:number;s:ReturnType<typeof state>})=>{
  const size=mix(.57,.91,s.age),breath=1+Math.sin(frame/(s.age>.8?27:18))*.009;
  const lean=s.ageLean+(moment===0?-5+Math.sin(frame/36)*2:0);
  const dark=moment===4?smooth(frame,76,104)*.5:s.age*.14;
  return <>
    <ellipse cx="416" cy="368" rx={size*60} ry="9" fill="#151008" opacity=".6" filter="url(#penumbra)"/>
    <ellipse cx="416" cy="366" rx={size*35} ry="3" fill="#120e08" opacity=".8"/>
    <path d="M393 365L368 385L490 399L448 364Z" fill="#14100e" opacity=".24" filter="url(#soft)"/>
    {id==='R5'&&<ellipse cx="414" cy="326" rx={95*s.emission+12} ry={100*s.emission+12} fill="url(#warm)" opacity={s.emission}/>
    }
    <g data-x-glyph data-age={s.age} data-pose={`${lean.toFixed(6)}:${size}`} transform={`translate(414 366) rotate(${lean}) scale(${size} ${size*breath})`}>
      <path d={X_PATH} fill="url(#x-body)" stroke={id==='R7'?'#aa6e26':'#382016'} strokeWidth={id==='R1'?6:id==='R6'?2.8:id==='R7'?1:3.2} strokeLinejoin="round"/>
      <path d="M-36 -91Q-43 -101 -33 -106Q-26 -109 -18 -100L-2 -81M19 -101Q29 -113 39 -101M-36 -25Q-42 -13 -30 -12" fill="none" stroke="#fff4be" strokeWidth={id==='R1'?4:3} strokeLinecap="round" opacity=".75"/>
      <path d="M36 -86L16 -58L41 -24Q49 -11 32 -10" fill="none" stroke="#854e1b" strokeWidth="5" strokeLinecap="round" opacity=".24"/>
      <path d={X_PATH} fill="#786b48" opacity={dark}/>
      {id==='R6'&&<path d={X_PATH} fill="#d4be91" filter="url(#fibers)" opacity=".13"/>}
      {id==='R5'&&<path d={X_PATH} fill="#201c15" opacity={(1-s.emission)*.6}/>
      }
      <path d="M20 -102Q35 -116 42 -98L18 -62L42 -27" fill="none" stroke="#8dd1ff" strokeWidth={id==='R7'?7:4} opacity={s.takeover*.8}/>
      <path d="M-31 -18Q-23 -11 -16 -22M22 -13L33 -21" stroke="#ffd377" strokeWidth="3" strokeLinecap="round" opacity={id==='R7'?.8:.3}/>
      {/* Eyes are invariant; age and emotion belong to posture, wear and light. */}
      <rect x="-8" y="-70" width="6" height="21" rx="3" fill="#382514"/>
      <rect x="7" y="-70" width="6" height="21" rx="3" fill="#382514"/>
      <path d="M-30 -89l6 7 -3 7M27 -31l-2 8 6 5" stroke="#846336" strokeWidth="1.4" fill="none" opacity={s.age*.7}/>
    </g>
  </>;
};

const AnchorAI=({id,moment,frame,s}:{id:RealId;moment:number;frame:number;s:ReturnType<typeof state>})=>{
  const block=(x:number,y:number)=> <g transform={`translate(${x} ${y})`}>
    <path d="M-46 -46L-33 -56H57L46 -46Z" fill="#b6e8ff"/>
    <path d="M46 -46L57 -56V35L46 46Z" fill="#13548a"/>
    <rect x="-46" y="-46" width="92" height="92" rx={id==='R6'?2:1} fill="url(#acrylic)" stroke="#9ed9ff" strokeWidth="1.5"/>
    <path d="M-40 39V-40H39M-36 -36L31 -41M-39 33L-30 25" stroke="#dcf4ff" strokeWidth={id==='R6'?2:1} fill="none" opacity=".65"/>
    {id==='R6'&&<path d="M-43 -36L40 28V42L-43 -22Z" fill="#d6f5ff" opacity=".13"/>}
  </g>;
  return <>
    <g data-style-blank data-filled={String(s.filled)}>
      <rect x="474" y="138" width="92" height="92" fill="#111b16" stroke={s.filled?'#8ed3ff':'#e7dfc7'} strokeWidth="2.2" strokeDasharray={s.filled?undefined:'7 7'}/>
      {s.filled&&block(520,184)}
    </g>
    {moment===3&&<>
      <g data-ai transform={`translate(${s.aiX} 184)`} data-velocity="8,0">
        <path d="M-73 -54L0 -92L73 -54V35L0 77L-73 35Z" fill="#1c5c91" stroke="#a6dcff" strokeWidth="1.5"/>
        <path d="M-73 -54L0 -92L73 -54L0 -12Z" fill="#66b9f1"/>
        <path d="M0 -12L73 -54V35L0 77Z" fill="#277db8"/>
        <path d="M-73 -54L0 -12L73 -54M0 -12V77" stroke="#c1e8ff" fill="none" strokeWidth="1.5"/>
        <path d="M-47 -21L-19 -5V25L-7 32M20 2V37L48 22V-8" stroke="#9bd5fb" fill="none" strokeWidth="2"/>
        {[-1,0,1].map((v,i)=><rect key={i} x={-112-i*24} y={v*23-5} width="9" height="9" fill="#7bcaff" opacity={.7-i*.18}/>)}
      </g>
      {!s.filled&&<g data-payload>{block(id==='R6'?520:s.aiX+96,id==='R6'?-256+5*frame:184)}</g>}
      {frame>=88&&frame<108&&<rect x={474-(frame-88)*2} y={138-(frame-88)*2} width={92+(frame-88)*4} height={92+(frame-88)*4} fill="none" stroke="#89d1ff" strokeWidth="2" opacity={(1-smooth(frame,88,108))*.65}/>}
    </>}
  </>;
};

const Chalk=({id,moment,frame,s}:{id:RealId;moment:number;frame:number;s:ReturnType<typeof state>})=>{
  if(moment===0)return <path d="M452 362l22 -4" stroke="#d5be81" strokeWidth="5" strokeLinecap="round"/>;
  if(moment<4)return <path d="M0 0l18 -5" transform={`translate(${452+(moment===1?Math.sin(frame/5)*2:0)} 341) rotate(${s.age*12})`} stroke={id==='R5'?'#ffe9a9':'#d9c78d'} strokeWidth="5" strokeLinecap="round"/>;
  const fall=smooth(frame,8,76),settle=smooth(frame,76,104),y=mix(341,447,fall*fall);
  return <g data-chalk-state={frame<76?'falling':'broken'}>
    <ellipse cx="470" cy="451" rx={16+fall*8} ry="3" fill="#080807" opacity=".7"/>
    {frame<76?<path d="M-10 0H10" transform={`translate(${456+fall*14} ${y}) rotate(${mix(-12,71,fall)})`} stroke="#e0d1a4" strokeWidth="6" strokeLinecap="round"/>:<>
      <path d="M-9 0H2" transform={`translate(${470-settle*16} ${447-Math.sin(settle*Math.PI)*9}) rotate(${-15-settle*29})`} stroke="#b9ab89" strokeWidth="6" strokeLinecap="round"/>
      <path d="M-3 0H7" transform={`translate(${474+settle*19} ${447-Math.sin(settle*Math.PI)*6}) rotate(${21+settle*35})`} stroke="#b9ab89" strokeWidth="6" strokeLinecap="round"/>
      {Array.from({length:7},(_,i)=><circle key={i} cx={470+(i-3)*settle*9} cy={449-Math.sin(settle*Math.PI)*(8+i%3*5)} r={.8+i%2*.5} fill="#e3d0a5" opacity={.5*(1-settle*.8)}/>)}
    </>}
  </g>;
};

export const RealDrawing=({id,moment,frame}:{id:RealId}&MomentProps)=>{
  const s=state(id,moment,frame),p={id,moment,frame,s};
  const miniature=id==='R6';
  const projection=miniature?'translate(520 184) matrix(.88 .035 -.12 .86 0 0) translate(-520 -184)':'';
  const darkness=id==='R1'?.03:id==='R6'?0:id==='R7'?.03:id==='R5'?.42:id==='R8'?.30:id==='R2'?.25:.14;
  return <>
    <svg width="960" height="600" viewBox="0 0 960 600" style={{position:'absolute',inset:0,background:miniature?'#3c3832':'#16131a'}}>
      <Materials id={id} blue={s.takeover} frame={frame}/>
      {miniature&&<ellipse cx="498" cy="449" rx="414" ry="44" fill="#0c0b09" opacity=".65" filter="url(#penumbra)"/>}
      <g data-real-scene data-real={id} data-props={propsList.join(',')} data-r8-x={s.shakeX} data-r8-y={s.shakeY}
        data-focus={s.focus} data-emission={s.emission} data-exposure={s.exposure} data-quiet={s.quiet}
        data-takeover={s.takeover} data-camera={s.cameraFrame} data-shadow-scale={s.shadowScale} data-shadow-bend={s.shadowBend}
        transform={`translate(${s.shakeX} ${s.shakeY}) translate(520 184) scale(${s.zoom}) translate(-520 -184) ${projection}`}
        style={{filter:`brightness(${s.exposure})`}}>
        <Architecture {...p}/>
        <ellipse cx={id==='R5'?414:id==='R4'?605:337} cy={id==='R5'?318:300} rx={id==='R5'?245*s.emission+40:300} ry="270" fill="url(#warm)" opacity={(id==='R5'?s.emission:s.lamp)*(1-s.takeover*.8)}/>
        <Desk {...p}/>
        <rect width="960" height="600" fill="#09080b" opacity={darkness}/>
        <rect width="960" height="600" fill="url(#blue-spill)" opacity={s.takeover*(id==='R7'?.83:.75)}/>
        <Actor {...p}/>
        <AnchorAI {...p}/>
        <Chalk {...p}/>
        <Foreground {...p}/>
        {/* Quiet holds retain only breathing, suspended dust and photographic grain. */}
        <g data-air opacity={id==='R8'?.18:.28}>
          {Array.from({length:27},(_,i)=><circle key={i} cx={190+(i*71+frame*(.13+i%3*.04))%530} cy={60+(i*37-frame*.2+400)%350} r={.5+i%3*.35} fill={s.takeover>.2?'#b2d8f3':'#efdcad'}/>)}
        </g>
      </g>
      <rect width="960" height="600" fill="url(#vignette)" opacity={id==='R1'?.38:id==='R6'?.3:.7}/>
      <rect width="960" height="470" fill="url(#grain)" opacity={id==='R1'?.035:id==='R8'?.065:.045}/>
    </svg>
  </>;
};

// Capture actual rendered geometry and transforms, not a parallel layout model.
const RealEvidence=()=>{
  const frame=useCurrentFrame();
  useLayoutEffect(()=>{
    if(process.env.T05_CAPTURE!=='1'&&process.env.T08_MOTION!=='1')return;
    const handle=delayRender('T08 DOM evidence');let raf=0;
    const capture=()=>{
      const root=[...document.querySelectorAll<HTMLElement>('[data-style-root]')].find(el=>{const b=el.getBoundingClientRect();return Math.abs(b.x)<1&&Math.abs(b.y)<1&&Math.abs(b.width-960)<1;});
      if(!root){raf=requestAnimationFrame(capture);return;}
      const scene=root.querySelector<SVGGraphicsElement>('[data-real-scene]')!;
      const blank=root.querySelector<SVGGraphicsElement>('[data-style-blank]>rect')!,box=blank.getBBox(),mat=blank.getScreenCTM()!;
      const center={x:mat.a*(box.x+box.width/2)+mat.c*(box.y+box.height/2)+mat.e,y:mat.b*(box.x+box.width/2)+mat.d*(box.y+box.height/2)+mat.f};
      const attr=(q:string,a:string)=>root.querySelector(q)?.getAttribute(a)??null;
      console.log('T08_SEMANTIC '+JSON.stringify({frame,style:root.dataset.style,local:Number(root.dataset.local),moment:Number(root.dataset.moment),center,
        scene:Object.fromEntries([...scene.attributes].filter(a=>a.name.startsWith('data-')).map(a=>[a.name.slice(5),a.value])),
        actorPose:attr('[data-x-glyph]','data-pose'),actorTransform:attr('[data-x-glyph]','transform'),aiTransform:attr('[data-ai]','transform'),
        shadowOpacity:attr('[data-cast-shadow]','data-shadow-opacity'),lightTravel:attr('[data-window-light]','data-travel'),daylight:attr('[data-window-light]','data-daylight'),
        steam:attr('[data-steam]','data-steam-strength'),mugs:attr('[data-prop="mugs"]','data-count'),
        props:[...root.querySelectorAll('[data-prop]')].map(e=>e.getAttribute('data-prop')),
      }));continueRender(handle);
    };raf=requestAnimationFrame(capture);return()=>{cancelAnimationFrame(raf);continueRender(handle);};
  },[frame]);return null;
};
export const RealStudy=({id='R1'}:{id?:RealId})=>{
  const Drawing=({moment,frame}:MomentProps)=><RealDrawing id={id} moment={moment} frame={frame}/>;
  return <AbsoluteFill><Study2 id={id} drawing={Drawing}/><RealEvidence/></AbsoluteFill>;
};
