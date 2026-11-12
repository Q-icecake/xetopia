import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Dust} from '../../../../kit/chalk';
import {Air, ChalkPieces, mix} from '../../Common';
import {getCut5} from '../../story5';
import type {OpeningWorld, WorldCutProps} from '../../world';

const file = (name: string) => staticFile(`art/film-v5/K8/originals/${name}.png`);
const Plate = ({name, style}: {name: string; style?: CSSProperties}) => <Img src={file(name)}
  style={{position: 'absolute', width: 960, height: 600, ...style}}/>;
const Camera = ({children, zoom = 1, focus = [480, 300]}: {children: ReactNode; zoom?: number; focus?: number[]}) =>
  <AbsoluteFill style={{transform: `translate(${480 - focus[0] * zoom}px,${300 - focus[1] * zoom}px) scale(${zoom})`, transformOrigin: '0 0'}}>{children}</AbsoluteFill>;

const Chalk = ({x, y, height = 38, angle = -10, opacity = 1}: {x: number; y: number; height?: number; angle?: number; opacity?: number}) =>
  <Img src={file('12-chalk')} style={{position: 'absolute', left: x - height / 3, top: y - height, width: height * 2 / 3, height,
    objectFit: 'contain', transform: `rotate(${angle}deg)`, transformOrigin: '50% 100%', opacity}}/>;

const Actor = ({frame, x = 530, foot = 411, size = 110, state = 'young', angle = 0, sleep = 0, chalk = true, still = false}: {
  frame: number; x?: number; foot?: number; size?: number; state?: 'young' | 'old' | 'startled'; angle?: number; sleep?: number; chalk?: boolean; still?: boolean;
}) => {
  const breathing = still ? 1 : 1 + Math.sin(frame / (state === 'young' ? 19 : 39)) * (state === 'young' ? .008 : .003);
  return <div style={{position: 'absolute', left: x - size / 2, top: foot - size, width: size, height: size,
    transformOrigin: '50% 93%', transform: `rotate(${angle}deg) scale(1,${breathing * (1 - sleep * .53)})`}}>
    <Img data-v5-x src={file(state === 'young' ? '09-x-young' : state === 'old' ? '10-x-old' : '11-x-startled')}
      style={{position: 'absolute', width: size, height: size}}/>
    {chalk && <Chalk x={size * .50} y={size * .27} height={size * (state === 'young' ? .31 : .18)}/>}
  </div>;
};

const City = ({blue = 0, width = 132, height = 285, left = 111, top = 47}: {blue?: number; width?: number; height?: number; left?: number; top?: number}) =>
  <div data-k8-city style={{position: 'absolute', left, top, width, height, overflow: 'hidden', borderRadius: '40% 40% 0 0'}}>
    <Plate name="04-city-night" style={{width, height, objectFit: 'cover'}}/>
    <Plate name="05-city-blue" style={{width, height, objectFit: 'cover', clipPath: `inset(${(1 - blue) * 100}% 0 0 0)`}}/>
    <div style={{position: 'absolute', left: '49%', height: '100%', width: 5, background: '#35202a'}}/>
    {[.32, .64].map(y => <div key={y} style={{position: 'absolute', top: `${y * 100}%`, height: 5, width: '100%', background: '#35202a'}}/>)}
  </div>;

const Marks = ({blue = false, density = 1}: {blue?: boolean; density?: number}) => <div style={{position: 'absolute', left: 274, top: 74, width: 526, height: 257, overflow: 'hidden'}}>
  <Plate name={blue ? '07-marks-blue' : '06-marks-yellow'} style={{width: 526, height: 257, opacity: blue ? .77 : .66,
    clipPath: `inset(0 ${100 - density * 100}% 0 0)`}}/>
  {!blue && <div style={{position: 'absolute', left: 214, top: 89, width: 92, height: 82, background: '#2b2028'}}/>}
</div>;

const Blank = ({blue = false, frame = 0}: {blue?: boolean; frame?: number}) => <svg width={960} height={600} style={{position: 'absolute', inset: 0}}>
  <rect data-k8-blank x={490} y={165} width={88} height={76} rx={1} fill={blue ? '#64d7ee' : 'transparent'}
    fillOpacity={blue ? .35 : 0} stroke={blue ? '#9aeeff' : '#f4d881'} strokeWidth={2} strokeDasharray={blue ? undefined : '7 8'}
    opacity={.75 + Math.sin(frame / 42) * .08}/>
</svg>;

const Notes = ({x, foot = 420, scale = 1, angle = 0}: {x: number; foot?: number; scale?: number; angle?: number}) =>
  <Plate name="08-notebooks" style={{left: x - 110 * scale, top: foot - 147 * scale, width: 220 * scale, height: 147 * scale,
    transform: `rotate(${angle}deg)`, transformOrigin: '50% 95%'}}/>;

const Room = ({frame, blue = false, density = .5, night = false, children, dust = true, cityBlue = 0, foreground = true, deskTop = 278}: {
  frame: number; blue?: boolean; density?: number; night?: boolean; children?: ReactNode; dust?: boolean; cityBlue?: number; foreground?: boolean; deskTop?: number;
}) => <AbsoluteFill>
  <Plate name="01-room"/>
  <City blue={cityBlue}/>
  <Marks blue={blue} density={density}/><Blank blue={blue} frame={frame}/>
  <Plate name="02-desk" style={{left: 75, top: deskTop, width: 820, height: 307.5}}/>
  {night && <AbsoluteFill style={{background: '#150d20', opacity: .35}}/>}
  {blue && <AbsoluteFill style={{background: 'linear-gradient(120deg,rgba(230,210,171,.12),transparent 55%)'}}/>}
  {children}
  {foreground && <Plate name="03-foreground" style={{opacity: .16, transform: `translate(${Math.sin(frame / 60) * 5}px,${Math.cos(frame / 75) * 3}px)`}}/>}
  {dust && <Dust frame={frame} count={34} opacity={.22} color="#f5dfaf"/>}
</AbsoluteFill>;

const Effect = ({frame, at, text, x = 620, y = 350}: {frame: number; at: number; text: '탁!' | '쨍!'; x?: number; y?: number}) => {
  if (frame < at || frame > at + 18) return null;
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Malgun Gothic', fontSize: 45, fontWeight: 900,
    color: '#fff3d4', WebkitTextStroke: '1px #2b2028', opacity: mix(frame, at + 10, at + 18, 1, 0), transform: `rotate(-7deg) scale(${mix(frame, at, at + 4, .8, 1)})`}}>{text}</div>;
};

const C03 = ({frame}: WorldCutProps) => <Camera zoom={mix(frame, 0, 149, 1.12, 1)}>
  <Room frame={frame} density={.33}><Actor frame={frame} x={527} angle={-11} size={108}/></Room>
</Camera>;

const C04 = ({frame}: WorldCutProps) => {
  const cycle = frame % 50, density = cycle < 34 ? mix(cycle, 0, 34, .25, 1) : mix(cycle, 34, 49, 1, .25);
  return <Room frame={frame + 150} density={density}>
    {/* Three smooth seasonal tints stay inside the window, never a full-frame flash. */}
    <div style={{position: 'absolute', left: 111, top: 47, width: 132, height: 285, borderRadius: '40% 40% 0 0',
      background: frame < 50 ? '#a6b86d' : frame < 100 ? '#bc6b38' : '#e9e0cb', opacity: .15 + Math.sin(frame * Math.PI / 50) ** 2 * .15}}/>
    <Notes x={688} scale={mix(frame, 0, 149, .36, 1)}/><Notes x={754} scale={mix(frame, 50, 149, .1, .65)}/>
    <Actor frame={frame} x={520 + Math.sin(frame / 17) * 15} size={122} angle={Math.sin(frame / 11) * 9} state={frame < 100 ? 'young' : 'old'}/>
  </Room>;
};

const C05 = ({frame}: WorldCutProps) => {
  const cycle = frame % 75, fall = mix(cycle, 42, 58), climb = mix(cycle, 0, 41);
  const x = cycle < 42 ? 445 + climb * 125 : 570 + fall * 60;
  const foot = cycle < 42 ? 412 - climb * 106 : 306 + fall * 106;
  return <Camera zoom={1.08} focus={[510, 300]}><Room frame={frame + 300} density={.85}>
    <Notes x={562 + fall * 30} foot={420} scale={.96} angle={fall * 72}/>
    <Notes x={640 + fall * 24} foot={420} scale={.45} angle={-fall * 42}/>
    <Actor frame={frame} x={x} foot={foot} size={98} angle={cycle < 42 ? 10 : fall * 26}/>
    <Effect frame={cycle} at={45} text="탁!" x={615} y={322}/>
  </Room></Camera>;
};

const C06 = ({frame}: WorldCutProps) => <>
  <Camera zoom={1.14} focus={[465, 330]}><Room frame={frame + 450} density={1} night>
    <Notes x={720} scale={.85}/>
  </Room></Camera>
  <div style={{position: 'absolute', left: 152, top: 254, width: 280, height: 225,
    background: 'radial-gradient(ellipse,#e9b95d66,transparent 67%)', opacity: .8 + Math.sin(frame / 28) * .08}}/>
  <Actor frame={frame} x={487} foot={445} size={282} state="old" angle={-9}/>
  <Air frame={frame + 450}/>
</>;

const C07 = ({frame}: WorldCutProps) => <AbsoluteFill style={{background: '#241522'}}>
  <Plate name="01-room" style={{filter: 'brightness(.4)', transform: 'scale(1.15)'}}/>
  <div style={{position: 'absolute', left: 77, top: 35, width: 800, height: 416, background: '#26151d', border: '13px solid #5d3434', boxShadow: '0 0 0 6px #1c111b'}}>
    <Plate name="04-city-night" style={{width: 800, height: 416}}/>
    <Plate name="05-city-blue" style={{width: 800, height: 416, clipPath: `inset(${100 - mix(frame, 20, 145) * 100}% 0 0 0)`}}/>
    <div style={{position: 'absolute', left: 388, top: 0, width: 13, height: 416, background: '#3e222a'}}/>
    <div style={{position: 'absolute', top: 200, height: 12, width: 800, background: '#3e222a'}}/>
  </div>
  <div style={{position: 'absolute', left: 40, top: 449, width: 880, height: 24, background: '#6c3c30', borderTop: '5px solid #aa7048'}}/>
  <Actor frame={frame} x={196} foot={467} size={142} state="old" angle={-7 - mix(frame, 30, 47, 0, 4)}/>
  <Dust frame={frame + 570} count={25} opacity={.18}/>
  <Air frame={frame + 570}/>
</AbsoluteFill>;

const Morning = ({frame, frozen = false}: {frame: number; frozen?: boolean}) => <Camera zoom={mix(frame, 0, 149, 1, 1.045)}>
  <Room frame={frame + 735} blue density={1} cityBlue={1} dust={!frozen}>
    <Notes x={730} scale={.85}/><Notes x={385} scale={.43}/>
    <Actor frame={frame} x={529} foot={418} size={153} state={frame < 36 ? 'old' : 'startled'}
      sleep={mix(frame, 25, 48, 1, 0)} angle={mix(frame, 40, 65, 0, -10)}/>
  </Room>
</Camera>;
const C08 = ({frame}: WorldCutProps) => <Morning frame={frame}/>;

const Loss = ({frame, frozen = false}: {frame: number; frozen?: boolean}) => {
  const fall = mix(frame, 26, 70), broken = frame >= 71;
  return <AbsoluteFill style={{filter: `saturate(${mix(frame, 25, 100, 1, .22)})`}}>
    <Camera zoom={1.13} focus={[460, 330]}><Room frame={frozen ? 884 : frame + 960} blue density={1} cityBlue={1} dust={!frozen} foreground={!frozen} deskTop={198}/></Camera>
    <Actor frame={frame} x={440} foot={486} size={288} state="old" angle={mix(frame, 72, 83, -7, -12)} chalk={frame < 26} still={frozen}/>
    {!broken && frame >= 26 && <Chalk x={417 + fall * 211} y={277 + fall * fall * 223} height={51} angle={-17 + fall * 112}/>}
    {broken && <ChalkPieces frame={frozen ? 119 : frame} x={632} y={500}/>}
    <Effect frame={frame} at={72} text="쨍!" x={657} y={440}/>
    {!frozen && <Air frame={frame + 960}/>}
  </AbsoluteFill>;
};
const C10 = ({frame}: WorldCutProps) => <Loss frame={frame}/>;

const C12 = ({frame}: WorldCutProps) => {
  const pull = mix(frame, 28, 110);
  return <AbsoluteFill style={{background: '#23182d'}}>
    <div style={{position: 'absolute', inset: 0, opacity: mix(frame, 55, 134, 1, 0)}}><Room frame={frame + 1080} night blue cityBlue={1} density={1}>
      <Actor frame={frame} x={529} foot={418} size={153} state="old" sleep={mix(frame, 0, 29)} chalk={false}/>
    </Room></div>
    <svg width={960} height={600} style={{position: 'absolute'}}>
      {Array.from({length: 22}, (_, i) => {const angle = i * 2.399 + frame * .027, radius = (390 - pull * 290) * (.5 + (i % 5) * .15);
        return <g key={i} transform={`translate(${520 + Math.cos(angle) * radius} ${315 + Math.sin(angle) * radius * .57}) rotate(${angle * 57})`}
          opacity={mix(frame, 22, 50) * (1 - pull * .25)}>
          <path d="M-17 -10L14 -12L19 8L-15 11Z" fill="#d6c3a1" stroke="#74615a" strokeWidth={1}/>
        </g>;})}
    </svg>
    <div style={{position: 'absolute', left: 520, top: 315, width: 1, height: 1, boxShadow: `0 0 ${70 + pull * 80}px ${pull * 60}px #ad88a34d`}}/>
    <Dust frame={frame + 1080} count={36} opacity={.2}/>
  </AbsoluteFill>;
};

export const K8: OpeningWorld = {
  id: 'K8', scenes: {C03, C04, C05, C06, C07, C08, C10, C12},
  backgrounds: {
    C09: ({sourceFrame}) => <Morning frame={sourceFrame} frozen/>,
    C11: ({sourceFrame}) => <Loss frame={sourceFrame} frozen/>,
  },
};

// Also used by focused local still captures without a second source of duration truth.
export const k8Cut = (id: string, frame: number) => ({cut: getCut5(id), frame, durationInFrames: getCut5(id).frames});
