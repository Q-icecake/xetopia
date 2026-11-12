import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Dust} from '../../../../kit/chalk';
import {Air, ChalkPieces, mix} from '../../Common';
import {getCut5} from '../../story5';
import type {OpeningWorld, WorldCutProps} from '../../world';

const file = (name: string) => staticFile(`art/film-v5/K8/originals/${name}.png`);
const Borrow = ({world, name, style}: {world: string; name: string; style?: CSSProperties}) => <Img src={staticFile(`art/film-v5/${world}/originals/${name}.png`)} style={{position: "absolute", width: 960, height: 600, ...style}}/>;
const Plate = ({name, style}: {name: string; style?: CSSProperties}) => <Img src={file(name)}
  style={{position: 'absolute', width: 960, height: 600, ...style}}/>;
const Camera = ({children, zoom = 1, focus = [480, 300]}: {children: ReactNode; zoom?: number; focus?: number[]}) =>
  <AbsoluteFill style={{transform: `translate(${480 - focus[0] * zoom}px,${300 - focus[1] * zoom}px) scale(${zoom})`, transformOrigin: '0 0'}}>{children}</AbsoluteFill>;

const Chalk = ({x, y, height = 38, angle = -10, opacity = 1}: {x: number; y: number; height?: number; angle?: number; opacity?: number}) =>
  <Img src={file('12-chalk')} style={{position: 'absolute', left: x - height / 3, top: y - height, width: height * 2 / 3, height,
    objectFit: 'contain', transform: `rotate(${angle}deg)`, transformOrigin: '50% 100%', opacity}}/>;

// T16: aging keeps a yellow body; only the chalk break drains its remaining color.
const actorColor = (age: number, loss: number, young: boolean) => `hue-rotate(${young?-age*9.2:0}deg) saturate(${(1-age*(young?.48:.32))*(1-loss*.92)}) contrast(${1-age*.08}) brightness(${1-age*(young?.246:.04)})`;
const Actor = ({frame, x = 530, foot = 411, size = 110, state = 'young', angle = 0, sleep = 0, chalk = true, still = false, age = 0, colorAge = age, loss = 0}: {
  frame: number; x?: number; foot?: number; size?: number; state?: 'young' | 'old' | 'startled'; angle?: number; sleep?: number; chalk?: boolean; still?: boolean; age?: number; colorAge?: number; loss?: number;
}) => {
  const breathing = still ? 1 : 1 + Math.sin(frame / (age > .9 ? 66 : state === 'young' ? 19 : 39)) * (state === 'young' ? .008 : .003);
  return <div style={{position: 'absolute', left: x - size / 2, top: foot - size, width: size, height: size,
    transformOrigin: '50% 93%', transform: `rotate(${angle}deg) scale(1,${breathing * (1 - sleep * .53)})`}}>
    <Img data-v5-x src={file(state === 'young' ? '09-x-young' : state === 'old' ? '10-x-old' : '11-x-startled')}
      style={{position: 'absolute', width: size, height: size,
        filter: colorAge || loss ? actorColor(colorAge,loss,state==='young') : undefined}}/>
    {chalk && <Chalk x={size * .50} y={size * .27} height={size * (state === 'young' ? .31 : .18)}/>}
  </div>;
};

const City = ({blue = 0, width = 132, height = 285, left = 111, top = 47}: {blue?: number; width?: number; height?: number; left?: number; top?: number}) =>
  <div data-k8-city style={{position: 'absolute', left, top, width, height, overflow: 'hidden', borderRadius: '40% 40% 0 0'}}>
    <Plate name="04-city-night" style={{width, height, objectFit: 'cover'}}/>
    <Plate name="05-city-blue" style={{width, height, objectFit: 'cover', filter: 'saturate(.45) brightness(.72)', clipPath: `inset(${(1 - blue) * 100}% 0 0 0)`}}/>
    <div style={{position: 'absolute', left: '49%', height: '100%', width: 5, background: '#35202a'}}/>
    {[.32, .64].map(y => <div key={y} style={{position: 'absolute', top: `${y * 100}%`, height: 5, width: '100%', background: '#35202a'}}/>)}
  </div>;

const Marks = ({blue = false, density = 1}: {blue?: boolean; density?: number}) => <div style={{position:'absolute',left:274,top:74,width:526,height:257,overflow:'hidden'}}>
  {blue ? <Borrow world="DC" name="01-blue-writing" style={{width:526,height:257,opacity:.95,filter:'brightness(1.35) saturate(.65)'}}/>
    : <Plate name="06-marks-yellow" style={{width:526,height:257,opacity:.66,clipPath:`inset(0 ${100-density*100}% 0 0)`}}/>}
  {!blue && <div style={{position:'absolute',left:214,top:89,width:92,height:82,background:'#2b2028'}}/>}
</div>;

const Blank = ({blue = false, frame = 0}: {blue?: boolean; frame?: number}) => <svg width={960} height={600} style={{position: 'absolute', inset: 0}}>
  <rect data-k8-blank x={490} y={165} width={88} height={76} rx={1} fill="transparent"
    fillOpacity={0} stroke={blue ? '#789bb8' : '#f4d881'} strokeWidth={2} strokeDasharray={blue ? undefined : '7 8'}
    opacity={.75 + Math.sin(frame / 42) * .08}/>
</svg>;

// T15: one board-space rectangle for every revised view, independent of its camera.
const ANSWER = {x: 468, y: 145, width: 132, height: 114};
const MarksR2 = ({blue = false, density = 1}: {blue?: boolean; density?: number}) => <div
  data-dc-board-r2 style={{position:'absolute',left:274,top:74,width:526,height:257,overflow:'hidden'}}>
  {blue ? <>
    <Borrow world="DC" name="01-blue-writing" style={{width:526,height:257,opacity:.97,filter:'brightness(1.04) saturate(1.65)'}}/>
    <div data-dc-filled-answer style={{position:'absolute',left:ANSWER.x-274,top:ANSWER.y-74,width:ANSWER.width,height:ANSWER.height,overflow:'hidden'}}>
      <Borrow world="DC" name="01-blue-writing" style={{left:-108,top:-25,width:365,height:178,opacity:.95,filter:'brightness(.94) saturate(2.1)'}}/>
    </div>
  </> : <>
    <Plate name="06-marks-yellow" style={{width:526,height:257,opacity:.66,clipPath:`inset(0 ${100-density*100}% 0 0)`}}/>
    <div style={{position:'absolute',left:ANSWER.x-277,top:ANSWER.y-77,width:ANSWER.width+6,height:ANSWER.height+6,background:'#2b2028'}}/>
  </>}
</div>;

const BlankR2 = ({blue = false, frame = 0}: {blue?: boolean; frame?: number}) => <svg width={960} height={600} style={{position:'absolute',inset:0}}>
  {!blue && <rect x={ANSWER.x} y={ANSWER.y} width={ANSWER.width} height={ANSWER.height} rx={1}
    fill="none" stroke="#f8d675" strokeWidth={7} opacity={.20} style={{filter:'blur(5px)'}}/>}
  <rect data-k8-blank data-dc-answer-r2 x={ANSWER.x} y={ANSWER.y} width={ANSWER.width} height={ANSWER.height} rx={1}
    fill="none" stroke={blue?'#3d72bc':'#f4d881'} strokeWidth={blue?2:2.4} strokeDasharray={blue?undefined:'9 8'}
    opacity={blue?.75:.90+Math.sin(frame/42)*.06} style={{filter:blue?undefined:'drop-shadow(0 0 3px #d9ae58)'}}/>
</svg>;

const PaintedCity = ({blue = 1, width = 132, height = 285, left = 111, top = 47, close = false}: {
  blue?: number; width?: number; height?: number; left?: number; top?: number; close?: boolean;
}) => <div data-dc-painted-city style={{position:'absolute',left,top,width,height,overflow:'hidden',borderRadius:close?undefined:'40% 40% 0 0'}}>
  <Plate name="04-city-night" style={{width,height,objectFit:close?undefined:'cover'}}/>
  <Borrow world="DC" name="02-painted-city-r2" style={{width,height,objectFit:close?undefined:'cover',filter:'saturate(.78) brightness(.92)',
    maskImage:blue>=1?undefined:`linear-gradient(to bottom,transparent ${100-blue*100-3}%,#000 ${100-blue*100+3}%)`}}/>
  {!close && <><div style={{position:'absolute',left:'49%',height:'100%',width:5,background:'#35202a'}}/>
    {[.32,.64].map(y=><div key={y} style={{position:'absolute',top:`${y*100}%`,height:5,width:'100%',background:'#35202a'}}/>)}</>}
</div>;

const Notes = ({x, foot = 420, scale = 1, angle = 0}: {x: number; foot?: number; scale?: number; angle?: number}) =>
  <Plate name="08-notebooks" style={{left: x - 110 * scale, top: foot - 147 * scale, width: 220 * scale, height: 147 * scale,
    transform: `rotate(${angle}deg)`, transformOrigin: '50% 95%'}}/>;

const Room = ({frame, blue = false, density = .5, night = false, children, dust = true, cityBlue = 0, foreground = true, deskTop = 278, revised = false, saturation = 1}: {
  frame: number; blue?: boolean; density?: number; night?: boolean; children?: ReactNode; dust?: boolean; cityBlue?: number; foreground?: boolean; deskTop?: number; revised?: boolean; saturation?: number;
}) => <AbsoluteFill>
  <Plate name="01-room" style={{filter:saturation===1?undefined:`saturate(${saturation})`}}/>
  {revised && cityBlue>0 ? <PaintedCity blue={cityBlue}/> : <City blue={cityBlue}/>}
  {revised ? <><MarksR2 blue={blue} density={density}/><BlankR2 blue={blue} frame={frame}/></>
    : <><Marks blue={blue} density={density}/><Blank blue={blue} frame={frame}/></>}
  <Plate name="02-desk" style={{left: 75, top: deskTop, width: 820, height: 307.5,filter:saturation===1?undefined:`saturate(${saturation})`}}/>
  {night && <AbsoluteFill style={{background: '#150d20', opacity: .35}}/>}
  {blue && <AbsoluteFill style={{background: 'linear-gradient(120deg,rgba(230,210,171,.12),transparent 55%)'}}/>}
  {children}
  {foreground && <Plate name="03-foreground" style={{opacity: .16, transform: `translate(${Math.sin(frame / 60) * 5}px,${Math.cos(frame / 75) * 3}px)`,filter:saturation===1?undefined:`saturate(${saturation})`}}/>}
  {dust && <Dust frame={frame} count={34} opacity={.22} color="#f5dfaf"/>}
</AbsoluteFill>;

const Effect = ({frame, at, text, x = 620, y = 350}: {frame: number; at: number; text: '탁!' | '쨍!'; x?: number; y?: number}) => {
  if (frame < at || frame > at + 18) return null;
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Malgun Gothic', fontSize: 45, fontWeight: 900,
    color: '#fff3d4', WebkitTextStroke: '1px #2b2028', opacity: mix(frame, at + 10, at + 18, 1, 0), transform: `rotate(-7deg) scale(${mix(frame, at, at + 4, .8, 1)})`}}>{text}</div>;
};

const C03 = ({frame}: WorldCutProps) => <Camera zoom={mix(frame, 0, 149, 1.12, 1)}>
  <Room frame={frame} density={.33} revised><Actor frame={frame} x={527} angle={-11} size={108}/></Room>
</Camera>;

const SeasonWindow = ({frame}: {frame:number}) => {
  const phase=Math.floor(frame/38);
  return <div style={{position:"absolute",left:111,top:47,width:132,height:285,overflow:"hidden",borderRadius:"40% 40% 0 0"}}>
    <Borrow world="K2" name="01-meadow" style={{width:455,height:285,left:-160,filter:phase===0?"brightness(.55) saturate(.5)":phase===1?"brightness(.95)":phase===2?"sepia(.6) saturate(1.5)":"saturate(0) brightness(1.15)"}}/>
    <div style={{position:"absolute",inset:0,background:phase===3?"#eee4d3":"transparent",opacity:.45}}/>
    <svg width={132} height={285} style={{position:"absolute"}}>{Array.from({length:35},(_,i)=>{const x=(i*37+frame*(phase===0?.5:.2))%140,y=(i*71+frame*(phase===0?7:2))%310-20;return phase===0?<path key={i} d={`M${x} ${y}l-3 15`} stroke="#ece6d5" opacity={.65}/>:phase===2?<path key={i} d="M-4 0Q0 -7 4 0Q0 6 -4 0" fill={i%2?"#d08b37":"#a85828"} transform={`translate(${x} ${y}) rotate(${frame+i*21})`}/>:phase===3?<circle key={i} cx={x} cy={y} r={2+i%2} fill="#fff7ea"/>:null;})}</svg>
    <div style={{position:"absolute",left:64,height:285,width:5,background:"#35202a"}}/>{[91,182].map(y=><div key={y} style={{position:"absolute",top:y,height:5,width:132,background:"#35202a"}}/>)}
  </div>;
};

const C04 = ({frame}: WorldCutProps) => {
  const cycle = frame % 50, density = cycle < 34 ? mix(cycle, 0, 34, .25, 1) : mix(cycle, 34, 49, 1, .25);
  return <Room frame={frame + 150} density={density} revised>
    <SeasonWindow frame={frame}/>
    <Notes x={688} foot={mix(frame,0,149,420,340)} scale={mix(frame, 0, 149, .22, 1.25)}/><Notes x={685} scale={mix(frame,40,149,.05,.95)}/><Notes x={754} scale={mix(frame, 50, 149, .1, .65)}/>
    <Actor frame={frame} x={520 + Math.sin(frame / 17) * 15} size={122} angle={Math.sin(frame / 11) * 9} state={frame < 100 ? 'young' : 'old'} age={mix(frame,95,149,0,.65)}/>
    <Air frame={frame+190} strength={.65}/>
  </Room>;
};

const C05 = ({frame}: WorldCutProps) => {
  const cycle = frame % 75, fall = mix(cycle, 42, 58), climb = mix(cycle, 0, 41);
  const x = cycle < 42 ? 445 + climb * 125 : 570 + fall * 60;
  const foot = cycle < 42 ? 412 - climb * 106 : 306 + fall * 106;
  return <Camera zoom={1.33} focus={[537, 306]}><Room frame={frame + 300} density={.85} revised>
    <Notes x={562 + fall * 30} foot={420} scale={.96} angle={fall * 72}/>
    <Notes x={640 + fall * 24} foot={420} scale={.45} angle={-fall * 42}/>
    <Actor frame={frame} x={x} foot={foot} size={135} angle={cycle < 42 ? 10 : fall * 26} age={.65}/>
    <Effect frame={cycle} at={45} text="탁!" x={615} y={322}/>
  </Room></Camera>;
};

const C06 = ({frame}: WorldCutProps) => <>
  <Camera zoom={1.14} focus={[465, 330]}><Room frame={frame + 450} density={1} night revised>
    <Notes x={720} scale={.85}/>
  </Room></Camera>
  <div style={{position: 'absolute', left: 152, top: 254, width: 280, height: 225,
    background: 'radial-gradient(ellipse,#e9b95d66,transparent 67%)', opacity: .8 + Math.sin(frame / 28) * .08}}/>
  <Actor frame={frame} x={487} foot={445} size={282} state="old" angle={-18} age={1}/>
  <Air frame={frame + 450}/>
</>;

const CityElsewhere = ({frame}: {frame:number}) => {
  const buildings=[{x:20,w:145,y:130},{x:190,w:190,y:220},{x:410,w:190,y:72},{x:635,w:125,y:220},{x:792,w:145,y:110}];
  return <AbsoluteFill><Borrow world="K3" name="01-city" style={{filter:'brightness(.72)'}}/>
    {buildings.flatMap(b=>Array.from({length:Math.floor((570-b.y)/52)},(_,row)=>Array.from({length:Math.floor(b.w/40)},(_,col)=>{const x=b.x+col*41,y=b.y+row*52,on=mix(frame,6+(570-y)*.16,14+(570-y)*.16)*(y>365?1:0);return <div key={`${x}-${y}`} style={{position:'absolute',left:x,top:y,width:31,height:42,overflow:'hidden'}}><Borrow world="K3" name="03-blue-window" style={{left:-7,top:-1,width:45,height:44,filter:'brightness(.12) saturate(.2)'}}/><Borrow world="K3" name="03-blue-window" style={{left:-7,top:-1,width:45,height:44,opacity:on,filter:'brightness(.82) saturate(.5)'}}/></div>;}))).flat()}
  </AbsoluteFill>;
};
const MountainsElsewhere = ({frame}: {frame:number}) => <Camera zoom={mix(frame,0,36,1.025,1.42)}
  focus={[mix(frame,0,36,480,355),mix(frame,0,36,300,260)]}>
  <Borrow world="K1" name="01-mountains" style={{filter:'brightness(.56) saturate(.32)'}}/>
  <Borrow world="K1" name="06-blue-flag" style={{left:224,top:103-mix(frame,6,18,22,0),width:120,height:180,
    opacity:mix(frame,4,10),filter:'saturate(.72)',transformOrigin:'13% 96%',
    transform:`rotate(${frame<18?mix(frame,6,18,-8,0):Math.sin((frame-18)*.80)*4.5*Math.exp(-(frame-18)/8)}deg)`}}/>
  <Borrow world="K1" name="07-mist" style={{opacity:.19,transform:`translateX(${frame*.22}px) scale(1.04)`}}/>
</Camera>;
const GardenElsewhere = ({frame}: {frame:number}) => <AbsoluteFill>
  <Borrow world="K2" name="01-meadow" style={{filter:'brightness(.30) saturate(.4)'}}/>
  {[0,1,2,3,4].map(i=><Borrow key={i} world="K2" name="04-glass-flower" style={{left:165+i*117,top:166+(i%2)*13,width:52,height:78,opacity:mix(frame,5+i*4,14+i*4),filter:'saturate(2.5) brightness(.78)',transform:`rotate(${Math.sin((frame+i*9)/15)*2}deg)`,transformOrigin:'50% 100%'}}/>)}
  <Borrow world="K2" name="02-wall-terrace" style={{filter:'brightness(.40) saturate(.5)'}}/>
</AbsoluteFill>;
const WindowReturn = ({frame}: {frame:number}) => <AbsoluteFill style={{background:'#241522'}}>
  <Plate name="01-room" style={{filter:'brightness(.4)',transform:'scale(1.15)'}}/>
  <div style={{position:'absolute',left:77,top:35,width:800,height:416,background:'#26151d',border:'13px solid #5d3434',boxShadow:'0 0 0 6px #1c111b',overflow:'hidden'}}>
    <PaintedCity width={800} height={416} left={0} top={0} blue={mix(frame,0,35,.05,.32)} close/>
    <div style={{position:'absolute',left:388,top:0,width:13,height:416,background:'#3e222a'}}/><div style={{position:'absolute',top:200,height:12,width:800,background:'#3e222a'}}/>
  </div>
  <div style={{position:'absolute',left:40,top:449,width:880,height:24,background:'#6c3c30',borderTop:'5px solid #aa7048'}}/>
  {frame>12 && <AbsoluteFill data-dc-return-x style={{opacity:mix(frame,13,21)}}>
    <Actor frame={frame} x={196} foot={467} size={169} state="old" angle={mix(frame,10,25,-5,-11)} age={1}/>
  </AbsoluteFill>}
</AbsoluteFill>;
const C07 = ({frame}:WorldCutProps) => <AbsoluteFill data-dc-montage style={{background:'#241b29'}}>
  <MountainsElsewhere frame={Math.min(frame,39)}/>
  <AbsoluteFill style={{opacity:mix(frame,37,49)}}><CityElsewhere frame={Math.max(0,Math.min(frame-37,39))}/></AbsoluteFill>
  <AbsoluteFill style={{opacity:mix(frame,77,89)}}><GardenElsewhere frame={Math.max(0,Math.min(frame-77,39))}/></AbsoluteFill>
  <AbsoluteFill style={{opacity:mix(frame,117,129)}}><WindowReturn frame={Math.max(0,frame-117)}/></AbsoluteFill>
  <Air frame={frame+570} strength={.7}/>
</AbsoluteFill>;

const Morning = ({frame, frozen = false}: {frame: number; frozen?: boolean}) => <Camera zoom={mix(frame, 0, 149, 1, 1.045)}>
  <Room frame={frame + 735} blue density={1} cityBlue={1} dust={!frozen} revised>
    <Notes x={730} scale={.85}/><Notes x={385} scale={.43}/>
    <Actor frame={frame} x={529} foot={418} size={166} state={frame < 36 ? 'old' : 'startled'}
      sleep={mix(frame, 25, 48, 1, 0)} angle={mix(frame, 40, 65, 0, -10)} age={1}/>
  </Room>
  {!frozen && <Air frame={frame+735} strength={.65}/>}
</Camera>;
const C08 = ({frame}: WorldCutProps) => <Morning frame={frame}/>;

const Loss = ({frame, frozen = false}: {frame: number; frozen?: boolean}) => {
  const fall = mix(frame, 26, 70), broken = frame >= 71;
  const saturation=mix(frame,25,100,1,.22);
  const lossProgress=mix(frame,71,101);
  const loss=lossProgress*lossProgress*(3-2*lossProgress);
  return <AbsoluteFill style={{filter:frozen?`saturate(${saturation})`:undefined}}>
    <Camera zoom={1.13} focus={[460, 330]}><Room frame={frozen ? 884 : frame + 960} blue density={1} cityBlue={1} dust={!frozen} foreground={!frozen} deskTop={198}
      revised={!frozen} saturation={frozen?1:saturation}/></Camera>
    <Actor frame={frame} x={440} foot={458} size={288} state="old" angle={mix(frame, 72, 83, -7, -12)} chalk={frame < 26} still={frozen} age={frozen?0:1} loss={frozen?0:loss}/>
    <AbsoluteFill style={{filter:frozen?undefined:`saturate(${saturation})`}}>
    {!broken && frame >= 26 && <Chalk x={417 + fall * 211} y={255 + fall * fall * 194} height={51} angle={-17 + fall * 112}/>}
    {broken && <ChalkPieces frame={frozen ? 119 : frame} x={632} y={449}/>}
    <Effect frame={frame} at={72} text="쨍!" x={657} y={390}/>
    {!frozen && <Air frame={frame + 960}/>}
    </AbsoluteFill>
  </AbsoluteFill>;
};
const C10 = ({frame}: WorldCutProps) => <Loss frame={frame}/>;

const C12 = ({frame}: WorldCutProps) => {
  const pull=mix(frame,27,134);
  return <AbsoluteFill style={{background:'#292031'}}>
    <AbsoluteFill style={{opacity:mix(frame,48,134,1,.12),filter:`blur(${pull*6}px)`}}><Room frame={frame+1080} night blue cityBlue={1}><Actor frame={frame} x={529} foot={418} size={166} state="old" sleep={mix(frame,0,29)} chalk={false} colorAge={1} loss={1}/></Room></AbsoluteFill>
    <svg width={960} height={600} style={{position:'absolute'}}><defs><radialGradient id="dc-depth"><stop stopColor="#100d19"/><stop offset=".48" stopColor="#443448" stopOpacity=".85"/><stop offset="1" stopColor="#a18c9f" stopOpacity="0"/></radialGradient></defs>
      <ellipse cx={530} cy={293} rx={280*pull} ry={215*pull} fill="url(#dc-depth)"/>
      {Array.from({length:106},(_,i)=>{const depth=(i/106+frame*.004)%1;const radius=(95+depth*510)*(1-pull*.84);const angle=i*2.399+frame*(.021+depth*.012);const scale=(.2+depth*1.8)*(1-pull*.60);return <g key={i} transform={`translate(${530+Math.cos(angle)*radius} ${293+Math.sin(angle)*radius*.73}) rotate(${angle*57+i*13}) scale(${scale},${scale*(.6+Math.sin(frame*.055+i)*.24)})`} opacity={mix(frame,15,42)*(.35+depth*.6)}>
        <path d="M-22 -15Q0 -22 21 -13L25 15Q3 10 -20 18Z" fill={i%3?'#dbc9a5':'#eee0c6'} stroke="#8d7968" strokeWidth={1.5}/><path d="M-19 -11Q0 -16 18 -10M-17 12L17 11" fill="none" stroke="#f3e4c5" opacity=".65"/>
      </g>;})}
    </svg><Air frame={frame+1080} strength={.65}/>
  </AbsoluteFill>;
};

export const DC: OpeningWorld = {
  id: 'DC', scenes: {C03, C04, C05, C06, C07, C08, C10, C12},
  backgrounds: {
    C09: ({sourceFrame}) => <Morning frame={sourceFrame} frozen/>,
    C11: ({sourceFrame}) => <Loss frame={sourceFrame} frozen/>,
  },
};

// Also used by focused local still captures without a second source of duration truth.
export const dcCut = (id: string, frame: number) => ({cut: getCut5(id), frame, durationInFrames: getCut5(id).frames});
