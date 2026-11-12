import {AbsoluteFill,interpolate,useCurrentFrame,useVideoConfig} from 'remotion';
import {ComicLayout,Panel,X,font,ink} from '../shared/Comic';
import {Typewriter} from '../shared/Typewriter';
import {Room} from './Research';
import {CalendarStack5} from './Research5';
import {Gyaru} from './Gyaru';
import {splitBeats5,framesPerCharacter} from './beats5';
import {v00} from './story';
import {mergeTiming6} from './timing6';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const lerp=(f:number,a:number,b:number,x=0,y=1)=>interpolate(f,[a,b],[x,y],clamp);

const Portal5=({frame}:{frame:number})=>{
  const opening=lerp(frame,352,386),cx=lerp(frame,352,398,470,480),cy=lerp(frame,352,398,345,310);
  return <svg data-dream-portal width="960" height="576" style={{position:'absolute'}}>
    {/* The sheet remains recognizably on the desk before opening into the vortex. */}
    <g transform={`translate(${cx} ${cy})`}>
      <g opacity={1-lerp(frame,360,378)}>
        <path d="M-90 -38L75 -48L98 30L-80 42Z" fill="#fff0c6" stroke={ink} strokeWidth="4"/>
        <text x="-64" y="9" fontFamily="serif" fontSize="29" fill="#51415f">f(</text>
        <text x="-38" y="9" fontFamily="serif" fontStyle="italic" fontSize="31" fill="#ffe16b" stroke="#8a5923" strokeWidth=".6">x</text>
        <text x="-21" y="9" fontFamily="serif" fontSize="29" fill="#51415f">) = ?</text>
      </g>
      <g opacity={opening} transform={`scale(${.1+opening*1.3})`}>
        <ellipse rx="165" ry="110" fill="#251336" stroke="#c581e6" strokeWidth="9"/>
        {[0,1,2,3,4].map(i=><ellipse key={i} rx={145-i*23} ry={95-i*14} fill="none" stroke={i%2?'#e7a4ed':'#8b55c6'} strokeWidth={7-i*.7}
          strokeDasharray={`${120-i*12} 38`} transform={`rotate(${(frame-350)*3+i*27})`}/>)}
        <ellipse rx="29" ry="23" fill="#fff0ab"/>
      </g>
    </g>
    {frame>=344&&frame<378?<text x={lerp(frame,344,378,432,cx-8)} y={lerp(frame,344,378,354,cy-25)}
      fontSize={lerp(frame,344,378,31,54)} fontFamily="serif" fontStyle="italic" fill="#ffde55" stroke="#7c4c28" strokeWidth="1.3">x</text>:null}
  </svg>;
};

const SleepEntry5=({frame}:{frame:number})=>{
  const asleep=frame>=300;
  const collapse=lerp(frame,210,290,0,.92);
  const fold=lerp(frame,366,399);
  const cx=lerp(frame,352,398,470,480),cy=lerp(frame,352,398,345,310);
  return <>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 54%, #854882, #2c183e 70%)'}}/>
    <AbsoluteFill style={{transformOrigin:`${cx}px ${cy}px`,transform:`rotate(${-fold*35}deg) scale(${1-fold*.97},${1-fold*.90})`,opacity:1-fold}}>
      <Room frame={asleep?(frame-300)*.8:104} sleep={asleep} fatigue={collapse}/>
      <CalendarStack5/>
    </AbsoluteFill>
    {frame>=338?<Portal5 frame={frame}/>:null}
    {/* Same opaque x-idle, desk anchor and single sleep settle as draft-4. */}
    <X x={lerp(frame,366,399,315,480)} foot={frame<300?350:interpolate(frame,[300,316,366,399],[350,365,365,310],clamp)}
      size={lerp(frame,366,399,2.8,.23)} angle={asleep?lerp(frame,300,316,0,.45):Math.sin((frame-210)/15)*.04}
      scaleY={asleep?interpolate(frame,[300,316,366,399],[1,.85,.85,1],clamp):1}/>
    <svg width="960" height="576" style={{position:'absolute'}}>
      {[328,333,338].map((start,i)=>{
        const age=frame-start;
        return age>=0&&age<35?<text key={start} x={378+i*27} y={268-i*16-lerp(age,0,35,0,34)} fontFamily={font}
          fontWeight="900" fontSize={lerp(age,0,35,22,38)} fill="#fff4d7" stroke={ink} strokeWidth="4" paintOrder="stroke"
          opacity={interpolate(age,[0,5,35],[0,.95,0],clamp)}>z</text>:null;
      })}
    </svg>
  </>;
};

const Falling5=({frame}:{frame:number})=>{
  const x=interpolate(frame,[400,424,450],[480,250,72],clamp);
  const foot=interpolate(frame,[400,424,450],[310,400,343],clamp);
  const size=interpolate(frame,[400,418,450],[.23,2.8,1],clamp);
  const timing=mergeTiming6(splitBeats5(v00.cuts[1].subtitle!,1)[2],framesPerCharacter);
  const merge=lerp(frame,timing.merge-12,timing.merge);
  const ring=lerp(frame,timing.merge,timing.merge+10);
  const sparks=lerp(frame,400,438);
  return <>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 35% 65%, #854882, #2c183e 70%)'}}/>
    <svg width="960" height="576" style={{position:'absolute'}}>
      {Array.from({length:14},(_,i)=>{
        const px=65+(i*71)%830,py=350-((frame-400)*(1+i%3*.22)+i*17)%300;
        return <g key={i} transform={`translate(${px} ${py}) rotate(${Math.sin(frame/25+i)*18})`}>
          <g opacity={1-sparks}><path d="M-19 -16H20V18H-19Z" fill="#e4d4ba" stroke={ink} strokeWidth="3"/><text x="-13" y="7" fill="#6c6278" fontSize="18">f(x)</text></g>
          <path d="M0 -13L4 -4L13 0L4 4L0 13L-4 4L-13 0L-4 -4Z" fill="#ffaadf" stroke="#e46cad" strokeWidth="2" opacity={sparks}/>
        </g>;
      })}
    </svg>
    <X x={x} foot={foot} size={size} angle={Math.sin((frame-400)/18)*.045}/>
    <svg width="960" height="576" style={{position:'absolute',overflow:'visible'}}>
      {frame<timing.merge+3?<text data-x-merge x={x+(1-merge)*130} y={foot-4*size} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="900"
        fontSize={76*size} fill="#ffe36c" stroke={ink} strokeWidth={2.8*size} paintOrder="stroke" strokeLinejoin="round"
        style={{filter:'drop-shadow(0 0 5px #ffe36c99)'}} opacity={1-lerp(frame,timing.merge,timing.merge+3)}>x</text>:null}
      {frame>=timing.merge&&frame<timing.merge+10?<circle data-merge-ring cx={x} cy={foot-20*size} r={(25+ring*35)*size}
        fill="none" stroke="#fff0a3" strokeWidth={(1-ring)*4} opacity={1-ring}/>:null}
    </svg>
  </>;
};

export const Dream6=()=>{
  const frame=useCurrentFrame()+210,{fps}=useVideoConfig();
  const phase=(frame-470)/(.260*fps);
  const land=phase>=0&&phase<1?Math.sin(Math.PI*phase)*(1-phase):0;
  const foot=lerp(frame,450,470,355,558);
  return <ComicLayout>
    {frame<450?<Panel x={12} y={12} width={936} height={576}>
      {frame<400?<SleepEntry5 frame={frame}/>:<Falling5 frame={frame}/>}
    </Panel>:<>
      <Panel x={12} y={12} width={936} height={576} screenAligned>
        <Gyaru zoom={lerp(frame,450,509,1,1.16)} focusX={lerp(frame,450,509,480,420)} focusY={lerp(frame,450,509,300,335)} foot={foot} land={land}/>
      </Panel>
      <Panel x={24} y={142} width={258} height={282} opacity={lerp(frame,452,460)}>
        <Gyaru zoom={2.8} focusX={209} focusY={577} foot={foot} land={land}/>
      </Panel>
      {frame>=470&&frame<485?<div style={{position:'absolute',left:156,top:202,fontFamily:font,fontSize:42,fontWeight:900,color:'#fff4d7',WebkitTextStroke:'2px #281b30',paintOrder:'stroke',transform:'rotate(-8deg)',opacity:1-lerp(frame,478,485)}}>퐁</div>:null}
    </>}
    <Typewriter frame={frame} beats={splitBeats5(v00.cuts[1].subtitle!,1)}/>
  </ComicLayout>;
};
