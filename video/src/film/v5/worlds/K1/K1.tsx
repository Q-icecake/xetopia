import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Air, ChalkPieces, mix} from '../../Common';
import type {OpeningWorld, WorldCutProps} from '../../world';

const image = (name: string) => staticFile(`art/film-v5/K1/originals/${name}.png`);
const Plate = ({name, style}: {name: string; style?: CSSProperties}) => <Img src={image(name)} style={{position: 'absolute', width: 960, height: 600, ...style}}/>;
const Camera = ({children, zoom = 1, x = 480, y = 300}: {children: ReactNode; zoom?: number; x?: number; y?: number}) =>
  <AbsoluteFill style={{transform: `translate(${480 - x * zoom}px,${300 - y * zoom}px) scale(${zoom})`, transformOrigin: '0 0'}}>{children}</AbsoluteFill>;
const Chalk = ({x, y, h, angle = -12}: {x: number; y: number; h: number; angle?: number}) =>
  <Img src={image('08-chalk')} style={{position: 'absolute', left: x - h / 6, top: y - h, width: h / 3, height: h, transform: `rotate(${angle}deg)`, transformOrigin: '50% 95%'}}/>;
const Actor = ({frame, x, foot, size, state = 'young', angle = 0, chalk = true, still = false}: {frame: number; x: number; foot: number; size: number; state?: 'young' | 'old' | 'startled'; angle?: number; chalk?: boolean; still?: boolean}) =>
  <div style={{position: 'absolute', left: x - size / 2, top: foot - size, width: size, height: size, transformOrigin: '50% 94%', transform: `rotate(${angle}deg) scaleY(${1 + Math.sin(frame / (state === 'young' ? 20 : 47)) * (state === 'young' ? .008 : .003)})`}}>
    <Img data-v5-x src={image(state === 'young' ? '03-x-young' : state === 'old' ? '04-x-old' : '05-x-startled')} style={{width: size, height: size}}/>
    {chalk && <Chalk x={size * .5} y={size * .31} h={size * (state === 'young' ? .29 : .17)}/>}
  </div>;
const Snow = ({frame, strength = 1}: {frame: number; strength?: number}) => <svg width={960} height={600} style={{position: 'absolute', inset: 0, opacity: strength}}>
  {Array.from({length: 100}, (_, i) => {const x = (i * 131.7 + frame * (3 + i % 3)) % 1040 - 40, y = (i * 67.1 + frame * 1.3) % 640 - 20; return <path key={i} d={`M${x} ${y}l${9 + i % 8} -5`} stroke="#ede1d3" strokeWidth={1.2 + i % 2} opacity={.18 + i % 4 * .07}/>;})}
</svg>;
const Mist = ({frame, opacity = .25}: {frame: number; opacity?: number}) => <Plate name="07-mist" style={{opacity, transform: `translate(${Math.sin(frame / 91) * 18}px,${Math.cos(frame / 120) * 8}px) scale(1.08)`}}/>;
const Landscape = ({frame, night = false, children, mist = true}: {frame: number; night?: boolean; children?: ReactNode; mist?: boolean}) => <AbsoluteFill style={{background: '#514141'}}>
  <Plate name="01-mountains" style={{filter: night ? 'saturate(.12) brightness(.26)' : undefined, transform: `scale(${1.03 + frame * .000025})`, transformOrigin: '70% 25%'}}/>
  {children}{mist && <Mist frame={frame}/>}
</AbsoluteFill>;
const Blank = ({x, y, done = false}: {x: number; y: number; done?: boolean}) => <svg width={960} height={600} style={{position: 'absolute', inset: 0}}>
  <rect x={x} y={y} width={70} height={54} rx={3} fill={done ? '#557bad55' : '#382f2822'} stroke={done ? '#9fc3da' : '#f0d391'} strokeWidth={2} strokeDasharray={done ? undefined : '6 7'}/>
  {done && <g stroke="#93bbd8" strokeLinecap="round" opacity={.85}>{[0,1,2,3].map(i => <path key={i} d={`M${x+9} ${y+11+i*10}l${47-i%2*7} 2`} strokeWidth={4}/>)}</g>}
</svg>;
const Flag = ({frame, x, foot, h = 210, opacity = 1}: {frame: number; x: number; foot: number; h?: number; opacity?: number}) => <Plate name="06-blue-flag" style={{left: x - h * .105, top: foot - h, width: h * 2 / 3, height: h, opacity, transform: `skewY(${Math.sin(frame / 14) * 1.8}deg)`, transformOrigin: '16% 100%'}}/>;
const Effect = ({frame, at, x, y, text}: {frame: number; at: number; x: number; y: number; text: '탁!' | '쨍!'}) => frame >= at && frame < at + 17 ? <div style={{position:'absolute',left:x,top:y,fontFamily:'Malgun Gothic',fontSize:44,fontWeight:900,color:'#fff0c8',WebkitTextStroke:'1px #4d3a2e',transform:'rotate(-7deg)',opacity:mix(frame,at+9,at+17,1,0)}}>{text}</div> : null;

const Establish = ({frame, seasonal = false}: {frame: number; seasonal?: boolean}) => <Landscape frame={frame}>
  <Plate name="02-ridge" style={{left:-90,top:200,width:560,height:350,maskImage:'linear-gradient(to right,black 72%,transparent)',filter:seasonal && frame < 100 ? 'sepia(.35) saturate(1.2)' : undefined}}/>
  {seasonal && <><AbsoluteFill style={{background:frame < 50 ? 'linear-gradient(transparent 30%,#61744399)' : frame < 100 ? 'linear-gradient(transparent 30%,#a65d3488)' : 'linear-gradient(transparent,#e8ded660)',opacity:.45 + .15*Math.sin(frame/17)}}/>
    <svg width={960} height={600} style={{position:'absolute'}}>{Array.from({length:22},(_,i)=><path key={i} d={`M${125+i*23} ${433-i*12}l9 -5`} stroke="#f4cc58" strokeWidth={3} opacity={mix(frame,i*4,i*4+12)}/>)}</svg>
    {frame>94 && <Snow frame={frame} strength={mix(frame,94,120)}/>}</>}
  <Blank x={690} y={45}/>
  <Actor frame={frame} x={140} foot={430} size={seasonal ? 86 : 80} state={seasonal && frame>110 ? 'old':'young'} angle={-9}/>
</Landscape>;
const C03 = ({frame,durationInFrames}: WorldCutProps) => <Camera zoom={mix(frame,0,durationInFrames-1,1,1.12)} x={mix(frame,0,durationInFrames-1,480,443)} y={mix(frame,0,durationInFrames-1,300,317)}><Establish frame={frame}/></Camera>;
const C04 = ({frame}: WorldCutProps) => <><Establish frame={frame} seasonal/><Air frame={frame+200} strength={.8}/></>;
const C05 = ({frame}: WorldCutProps) => {
  const t=frame%75,up=mix(t,0,41),fall=mix(t,42,61);
  const x=t<42?400+up*245:645-fall*195,foot=t<42?481-up*153:328+fall*153;
  return <Landscape frame={frame+300}><Plate name="02-ridge" style={{left:-100,top:75,width:1060,height:660}}/>
    <Blank x={754} y={240}/><Actor frame={frame} x={x} foot={foot} size={132} state="old" angle={t<42?-8:mix(t,42,61,-8,-33)}/>
    <svg width={960} height={600} style={{position:'absolute'}}>{Array.from({length:15},(_,i)=><path key={i} d="M-9 -4L4 -8L12 3L-6 8Z" fill="#e4dcd2" opacity={t>=42?mix(t,42,72,1,0):0} transform={`translate(${650-fall*(100+i*6)} ${334+fall*fall*(130+i*4)}) rotate(${i*27+fall*100})`}/>)}</svg>
    <Effect frame={t} at={43} x={690} y={295} text="탁!"/><Snow frame={frame} strength={.7}/><Air frame={frame+350} strength={.65}/>
  </Landscape>;
};
const C06 = ({frame}: WorldCutProps) => <Landscape frame={frame+450} night>
  <Plate name="02-ridge" style={{left:-250,top:140,width:1250,height:600,filter:'brightness(.67)'}}/>
  <Actor frame={frame} x={490} foot={457} size={302} state="old" angle={-8}/><Snow frame={frame} strength={1}/><Air frame={frame+500} strength={.75}/>
</Landscape>;
const C07 = ({frame}: WorldCutProps) => <Landscape frame={frame+600} night>
  {/* Three distant successes; the principal peak and most other peaks remain dark. */}
  <Flag frame={frame} x={178} foot={297} h={79} opacity={mix(frame,28,48)}/>
  <Flag frame={frame+15} x={391} foot={331} h={69} opacity={mix(frame,70,92)}/>
  <Flag frame={frame+29} x={855} foot={356} h={90} opacity={mix(frame,116,138)}/>
  <Blank x={690} y={45}/><Plate name="02-ridge" style={{left:-180,top:225,width:650,height:360,filter:'brightness(.5)',maskImage:'linear-gradient(to right,black 75%,transparent)'}}/>
  <Actor frame={frame} x={165} foot={461} size={148} state="old" angle={mix(frame,45,57,-4,-12)}/><Air frame={frame+650} strength={.7}/>
</Landscape>;
const Morning = ({frame,frozen=false}: {frame:number; frozen?:boolean}) => <Camera zoom={mix(frame,0,149,1,1.04)}>
  <AbsoluteFill style={{filter:'brightness(.62)'}}><Landscape frame={frame+780}>
    <Plate name="02-ridge" style={{left:-320,top:180,width:1250,height:680}}/>
    <Flag frame={frame} x={735} foot={420} h={259}/><Blank x={793} y={316} done/>
    <Actor frame={frame} x={mix(frame,0,44,500,597)} foot={mix(frame,0,44,453,432)} size={154} state={frame<50?'old':'startled'} angle={mix(frame,52,64,-3,-11)} still={frozen}/>
  </Landscape></AbsoluteFill>
  {!frozen && <Air frame={frame+800} strength={.65}/>}
</Camera>;
const C08 = ({frame}:WorldCutProps) => <Morning frame={frame}/>;
const Loss = ({frame,frozen=false}:{frame:number;frozen?:boolean}) => {
  const t=mix(frame,26,70);
  return <><AbsoluteFill style={{filter:`saturate(${mix(frame,24,95,1,.13)})`}}><Landscape frame={frame+960}>
    <Plate name="02-ridge" style={{left:-400,top:120,width:1440,height:600}}/>
    <Flag frame={frozen?119:frame} x={805} foot={400} h={250}/>
    <Actor frame={frame} x={430} foot={455} size={300} state="old" angle={mix(frame,77,92,-5,-12)} chalk={frame<26} still={frozen}/>
    {frame>=26&&frame<71&&<Chalk x={427+t*184} y={248+t*t*190} h={51} angle={-12+t*100}/>}
    <Effect frame={frame} at={72} x={652} y={391} text="쨍!"/>{!frozen&&<Air frame={frame+970} strength={.75}/>}
  </Landscape></AbsoluteFill>{frame>=71&&<ChalkPieces frame={frozen?119:frame} x={612} y={438}/>}</>;
};
const C10 = ({frame}:WorldCutProps) => <Loss frame={frame}/>;
const C12 = ({frame}:WorldCutProps) => <AbsoluteFill style={{background:'#cfc0c3'}}>
  <div style={{position:'absolute',inset:0,opacity:mix(frame,0,104,1,0)}}><Landscape frame={frame+1100}/></div>
  <Plate name="07-mist" style={{top:mix(frame,0,100,0,-280),height:900,width:1440,left:-240,opacity:mix(frame,0,55,.3,1),filter:'blur(9px)'}}/>
  <Actor frame={frame} x={mix(frame,20,134,480,510)} foot={mix(frame,20,134,390,470)} size={mix(frame,20,134,165,58)} state="old" angle={mix(frame,20,134,-8,55)} chalk={false}/>
  <Snow frame={frame*2} strength={.75}/><Air frame={frame+1100} strength={.6}/>
</AbsoluteFill>;
export const K1:OpeningWorld={id:'K1',scenes:{C03,C04,C05,C06,C07,C08,C10,C12},backgrounds:{C09:({sourceFrame})=><Morning frame={sourceFrame} frozen/>,C11:({sourceFrame})=><Loss frame={sourceFrame} frozen/>}};
