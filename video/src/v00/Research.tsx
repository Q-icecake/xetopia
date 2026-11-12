import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ComponentProps} from 'react';
import {ComicLayout, Monologue, Panel, X, font, ink} from '../shared/Comic';
import {Gyaru} from './Gyaru';
import {v00} from './story';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const marks = ['∀ x', 'f → g', '∫ f', '∴', '∑ a', 'lim f', '∃ y', '⇒'];

// All effects act on scenery. The original opaque x-idle is rendered above them.
export const Room = ({frame, sleep = false, fatigue = 0}: {frame: number; sleep?: boolean; fatigue?: number}) => {
  const years = Math.min(frame, 60);
  const cycle = Math.floor(years / 9);
  const day = !sleep && cycle % 2 === 1;
  const cold = sleep ? 1 : interpolate(frame, [80, 104], [0, 1], clamp);
  // Settle onto the desk (0-12), extinguish once (12-22), then sleep marks (22+).
  const lamp = sleep ? interpolate(frame, [12, 22], [1, 0], clamp) : 1;
  const accumulated = sleep ? 9 : 3 + Math.floor(years / 10);
  const write = !sleep && frame < 80;
  return <>
    <svg width="960" height="576" viewBox="0 0 960 576" style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="room-wall" x2="0" y2="1"><stop stopColor="#35283d"/><stop offset="1" stopColor="#74514d"/></linearGradient>
      </defs>
      <rect width="960" height="576" fill="url(#room-wall)"/>
      <path d="M0 408H960" stroke={ink} strokeWidth="10"/>
      {/* Window and calendar: repeated days, no year labels. */}
      <rect x="30" y="35" width="130" height="160" rx="8" fill={day ? '#f1c873' : '#162743'} stroke={ink} strokeWidth="8"/>
      {day ? <circle cx="110" cy="80" r="23" fill="#fff1ae"/> : <path d="M114 57 A26 26 0 1 0 119 104 A29 29 0 0 1 114 57" fill="#f5e6ab"/>}
      <path d="M95 38V194M30 126H160" stroke={ink} strokeWidth="7"/>
      <rect x="192" y="38" width="288" height="165" rx="6" fill="#263d38" stroke={ink} strokeWidth="9"/>
      {Array.from({length: sleep ? 8 : 2 + Math.floor(years % 18 / 2)}, (_, i) => <text key={i} x={211+(i%4)*65} y={78+Math.floor(i/4)*48} fontSize="24" fill="#d9d9ba" fontFamily="serif" opacity={1-fatigue}>{marks[(i+cycle)%marks.length]}</text>)}
      <path d="M210 179H442" stroke="#8d9d89" strokeWidth="3"/>
      <rect x="508" y="57" width="58" height="84" rx="3" fill="#f9e5be" stroke={ink} strokeWidth="6"/>
      <path d="M508 77H566M522 48V67M552 48V67" stroke={ink} strokeWidth="5"/>
      {[0,1,2].map(i=><path key={i} d={`M518 ${94+i*14}H554`} stroke="#b48578" strokeWidth="3"/>)}
      {!sleep && frame<60 ? <path d={`M510 79 L565 79 L${555-years%9*3} ${141-years%9*7} L510 ${141-years%9*7}Z`} fill="#fff3d5" stroke={ink} strokeWidth="2"/> : null}
      {/* Books continue the same room when it still occupies the full panel. */}
      <path d="M620 64H900V345H620Z M620 158H900 M620 252H900" fill="#5a4145" stroke={ink} strokeWidth="9"/>
      {Array.from({length:18},(_,i)=><rect key={i} x={637+(i%6)*42} y={82+Math.floor(i/6)*94} width="29" height="70" rx="3" fill={['#bf9267','#8c777e','#d2b588'][i%3]} stroke={ink} strokeWidth="4"/>)}
      {/* Warm cone and physical desk lamp, extinguished only once during sleep. */}
      <path d="M190 247L120 365H415L226 247Z" fill="#ffd26f" opacity={.26*lamp}/>
      <path d="M142 357H217M180 354V299L223 240" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round"/>
      <path d="M142 357H217M180 354V299L223 240" fill="none" stroke="#c79360" strokeWidth="6" strokeLinecap="round"/>
      <path d="M186 222Q225 200 249 239L230 258L187 247Z" fill="#e3b064" stroke={ink} strokeWidth="6"/>
      <path d="M197 247L228 252" stroke="#fff0a3" strokeWidth="7" opacity={lamp}/>
      <path d="M68 365H570V394H68Z M99 395V576M540 395V576" fill="#bf8658" stroke={ink} strokeWidth="9"/>
      {[0,1].map(stack=>Array.from({length:accumulated},(_,i)=><g key={`${stack}-${i}`} transform={`translate(${fatigue*i*(stack?2:-2)} ${fatigue*i*7})`}>
        <path d={`M${73+stack*360} ${355-i*9}l78 -3l10 10l-88 2Z`} fill="#f4dbab" stroke={ink} strokeWidth="2.5"/>
        <path d={`M${89+stack*360} ${357-i*9}h40`} stroke="#ac8d70" strokeWidth="1.5"/>
      </g>))}
      {Array.from({length:sleep?4:1+Math.floor(years/20)},(_,i)=><g key={i} transform={`translate(${370+i*36} ${350-(i%2)*7})`}>
        <path d="M0 -22H22L19 2H3Z M22 -17Q36 -17 28 -4H21" fill="#d9a876" stroke={ink} strokeWidth="4"/>
        <ellipse cx="11" cy="-22" rx="11" ry="4" fill="#3c2a36"/>
      </g>)}
      <path d="M257 360L310 341L363 363Z" fill="#fff0c6" stroke={ink} strokeWidth="3"/>
    </svg>
    <div style={{position:'absolute',width:960,height:576,background:'linear-gradient(270deg, #53caffbb, #428cb266)',opacity:cold}}/>
    {/* Desaturate the papers separately, never the X. */}
    <svg width="580" height="442" style={{position:'absolute',opacity:cold}}>
      {[0,1].map(stack=>Array.from({length:accumulated},(_,i)=><path key={`${stack}-${i}`} transform={`translate(${fatigue*i*(stack?2:-2)} ${fatigue*i*7})`} d={`M${73+stack*360} ${355-i*9}l78 -3l10 10l-88 2Z`} fill="#b2becd" stroke={ink} strokeWidth="2.5"/>))}
    </svg>
    {/* Pen stays on the paper as X stops; it is not an accessory attached to X. */}
    <svg width="580" height="442" style={{position:'absolute'}}><path d="M345 341L366 310" stroke={ink} strokeWidth="8" strokeLinecap="round"
      transform={`translate(${write?Math.sin(frame*1.3)*4:0} ${write?Math.cos(frame*1.3)*2:0})`}/></svg>
  </>;
};

export const Core = ({frame}: {frame:number}) => <>
  <AbsoluteFill style={{background:'#102b48'}}/>
  <svg width="344" height="430" viewBox="0 0 344 430" style={{position:'absolute'}}>
    <g stroke="#67ddff" strokeWidth="4" fill="none">
      <ellipse cx="170" cy="166" rx="117" ry="39" transform={`rotate(${(frame-50)*2} 170 166)`}/>
      <ellipse cx="170" cy="166" rx="117" ry="39" transform={`rotate(${70-(frame-50)*1.5} 170 166)`}/>
      <path d="M170 102L224 133V197L170 229L116 197V133Z M116 133L170 164L224 133 M170 164V229" fill="#225a7a"/>
    </g>
    <path d={`M34 ${110+(frame-50)%30*4}H308`} stroke="#d2faff" strokeWidth="3"/>
    {['LEMMA α','LEMMA β','LEMMA γ'].map((label,i)=><g key={label}>
      <text x="54" y={299+i*44} fill="#bcefff" fontSize="23" fontFamily={font}>{label}</text>
      {frame>=58+i*9?<path d={`M262 ${291+i*44}l9 9l18 -23`} stroke="#96f5ff" strokeWidth="5" fill="none"/>:<circle cx="275" cy={289+i*44} r="9" fill="none" stroke="#457c9e" strokeWidth="3"/>}
    </g>)}
  </svg>
</>;

export const Research = () => {
  const frame=useCurrentFrame();
  const intrusion=interpolate(frame,[50,58],[0,1],clamp);
  return <AbsoluteFill style={{background:'#000'}}>
    <AbsoluteFill style={{opacity:interpolate(frame,[0,8],[0,1],clamp)}}>
      <ComicLayout>
        <Panel x={12} y={12} width={936-356*intrusion} height={576}>
          <Room frame={frame}/>
          <X x={315} foot={350} size={2.8} angle={frame<80?Math.sin(frame*.75)*.035:0}/>
        </Panel>
        {frame>=50?<Panel x={960-356*intrusion} y={12} width={344} height={576}><Core frame={frame}/></Panel>:null}
        {frame>=80?<div style={{position:'absolute',left:46,top:32,width:868,boxSizing:'border-box',textAlign:'center',padding:'13px 0',
          border:`6px solid ${ink}`,background:'#a8ecff',color:'#123348',fontFamily:font,fontSize:32,fontWeight:700,
          transform:`scale(${interpolate(frame,[80,86],[1.08,1],clamp)})`,boxShadow:'7px 7px 0 #281b30'}}>PROOF COMPLETE: 00:40:00</div>:null}
      </ComicLayout>
    </AbsoluteFill>
    <Monologue opacity={interpolate(frame,[0,6],[0,1],clamp)}>{v00.cuts[0].subtitle}</Monologue>
  </AbsoluteFill>;
};

const Dream = ({frame}:{frame:number}) => {
  const fog=interpolate(frame,[30,45],[0,1],clamp);
  const transform=interpolate(frame,[35,75],[0,1],clamp);
  return <>
    <div style={{position:'absolute',width:960,height:576,opacity:1-fog}}><Room frame={frame} sleep/></div>
    <div style={{position:'absolute',width:960,height:576,background:'radial-gradient(ellipse at 35% 65%, #854882, #2c183e 70%)',opacity:fog}}/>
    {/* The same drifting scraps resolve into pink sparkles. No puzzle data. */}
    <svg width="936" height="430" style={{position:'absolute'}}>
      {Array.from({length:14},(_,i)=>{
        const x=65+(i*71)%830, y=350-(frame*(1+i%3*.22)+i*17)%300;
        return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(frame/25+i)*18})`}>
          <g opacity={(1-transform)*interpolate(frame,[8,30],[0,1],clamp)}><path d="M-19 -16H20V18H-19Z" fill="#e4d4ba" stroke={ink} strokeWidth="3"/><text x="-13" y="7" fill="#6c6278" fontSize="18">{marks[i%marks.length]}</text></g>
          <path d="M0 -13L4 -4L13 0L4 4L0 13L-4 4L-13 0L-4 -4Z" fill="#ffaadf" stroke="#e46cad" strokeWidth="2" opacity={transform}/>
        </g>;
      })}
    </svg>
    {/* Original sprite and opaque color: one squash, held still at the desk anchor. */}
    <X x={interpolate(frame,[30,79],[315,185],clamp)} foot={interpolate(frame,[0,12,30,79],[350,365,365,423],clamp)} size={2.8}
      angle={frame<30?interpolate(frame,[0,12],[0,.45],clamp):interpolate(frame,[30,45],[.45,Math.sin(frame/18)*.045],clamp)}
      scaleY={interpolate(frame,[0,12,30,45],[1,.85,.85,1],clamp)}/>
    <svg data-sleep-marks width="936" height="576" style={{position:'absolute'}}>
      {[22,25,28].map((start,i)=>{
        const age=frame-start;
        const progress=interpolate(age,[0,28],[0,1],clamp);
        return age>=0&&age<28?<text key={start} x={378+i*27} y={268-i*16-progress*34}
          fontFamily={font} fontWeight="900" fontSize={22+progress*16} fill="#fff4d7"
          stroke={ink} strokeWidth="4" paintOrder="stroke" strokeLinejoin="round"
          opacity={interpolate(age,[0,4,28],[0,.95,0],clamp)*(1-fog)}>z</text>:null;
      })}
    </svg>
  </>;
};

// Carry the dream haze through global 205, above the scenery and below the X.
const LandingView = ({dream, ...props}: ComponentProps<typeof Gyaru> & {dream:number}) => <>
  <Gyaru {...props} showX={false}/>
  {dream>0?<AbsoluteFill style={{opacity:dream,background:'radial-gradient(ellipse at 35% 65%, #854882, #2c183e 70%)'}}/>:null}
  <AbsoluteFill style={{transformOrigin:'0 0',transform:`translate(${480-props.focusX*props.zoom}px, ${300-props.focusY*props.zoom}px) scale(${props.zoom})`}}>
    <X foot={props.foot} angle={props.angle} land={props.land}/>
  </AbsoluteFill>
</>;

export const SleepFallLand = () => {
  const frame=useCurrentFrame(),{fps}=useVideoConfig();
  // Global 212: same 260ms damped sine and +.09/-.07 scales as draft-2.
  const phase=(frame-92)/(.260*fps);
  const land=phase>=0&&phase<1?Math.sin(Math.PI*phase)*(1-phase):0;
  const foot=interpolate(frame,[80,92],[355,558],clamp);
  const angle=interpolate(frame,[80,92,100],[.045,.02,0],clamp);
  return <ComicLayout>
    {frame<80?<Panel x={12} y={12} width={936} height={576} border={8*(1-interpolate(frame,[30,60],[0,1],clamp))}><Dream frame={frame}/></Panel>:<>
      <Panel x={12} y={12} width={936} height={576} screenAligned>
        <LandingView dream={interpolate(frame,[80,85],[.75,0],clamp)} zoom={interpolate(frame,[80,119],[1,1.16],clamp)} focusX={interpolate(frame,[80,119],[480,420],clamp)} focusY={interpolate(frame,[80,119],[300,335],clamp)} foot={foot} angle={angle} land={land}/>
      </Panel>
      <Panel x={24} y={156} width={258} height={282} opacity={interpolate(frame,[80,86],[0,1],clamp)}>
        <LandingView dream={interpolate(frame,[80,85],[.75,0],clamp)} zoom={2.8} focusX={209} focusY={577} foot={foot} angle={angle} land={land}/>
      </Panel>
    </>}
    <Monologue opacity={interpolate(frame,[0,6],[0,1],clamp)}>{v00.cuts[1].subtitle}</Monologue>
  </ComicLayout>;
};
