import {AbsoluteFill} from 'remotion';
import {XGlyph, XSprite} from '../../../kit/chars';
import {Dust, ChalkPath} from '../../../kit/chalk';
import {Stage, STAGE_START} from '../../../kit/stage';
import {X} from '../../../shared/Comic';
import {COLORS} from '../../../kit/tokens';
import {hop, landing} from '../../../kit/motion';
import {mix, pointOnArc} from './design';
import {Atmosphere, Paper, Scribbles, Svg, Wall} from './ChalkRoom';
import {ShotSfx} from './Reality';

const start = STAGE_START.gyaru;
const bottomLeftCamera = (zoom: number) => ({zoom, focus: {x: 480 / zoom, y: 600 - 300 / zoom}});

const Clouds = ({frame}: {frame: number}) => <AbsoluteFill style={{background: 'radial-gradient(ellipse at 46% 40%,#745079,#30223f 80%)'}}>
  <Svg>{[0, 1, 2].map(layer => <g key={layer} opacity={.15 + layer * .1}>
    {Array.from({length: 7}, (_, i) => {
      const y = 720 - (frame * (1.8 + layer * 1.5) + i * 145) % 970;
      return <g key={i} transform={`translate(${i % 2 ? 910 - layer * 25 : 35 + layer * 45} ${y})`} fill={layer % 2 ? '#b57fab' : '#8d73a2'}>
        <ellipse rx={220 - layer * 20} ry={60 + layer * 8}/><ellipse cx={45} cy={-25} rx={105} ry={72}/>
      </g>;
    })}</g>)}
    {Array.from({length: 34}, (_, i) => {
      const x = i * 139 % 960, y = 690 - ((frame * (6 + i % 3 * 2) + i * 57) % 820);
      return <path key={i} d={`M${x} ${y}v${18 + i % 5 * 10}`} stroke={COLORS.chalk} strokeWidth={i % 3 ? 1 : 2} opacity={.16}/>;
    })}
  </Svg>
</AbsoluteFill>;

export const SleepFall = ({frame}: {frame: number}) => {
  const falling = frame >= 70, iris = frame < 70 ? mix(frame, 60, 70, 700, 0) : mix(frame, 70, 80, 0, 700);
  const pull = mix(frame, 20, 69), x = falling ? mix(frame, 80, 149, 480, 168) : mix(frame, 20, 69, 370, 480);
  const foot = falling ? mix(frame, 80, 149, 235, 335) : mix(frame, 20, 69, 447, 300);
  return <AbsoluteFill style={{background: '#100c18'}}>
    {frame >= 50 && <style>{'[data-v00-art="V00_C11"] [data-x-glyph] > circle { visibility: hidden; }'}</style>}
    <AbsoluteFill style={{clipPath: `circle(${iris}px at 480px 280px)`}}>
      {falling ? <Clouds frame={frame - 70}/> : <>
        <Wall frame={frame}/><Scribbles frame={90} density={.35}/>
        <Svg>{Array.from({length: 24}, (_, i) => {
          const a = i * 2.4 + frame * .025 + pull * 3, r = (1 - pull * .9) * (110 + i % 5 * 74);
          return <Paper key={i} x={480 + Math.cos(a) * r} y={280 + Math.sin(a) * r * .62}
            angle={a * 57} scale={(.45 + i % 3 * .18) * (1 - pull * .8)} opacity={.8}/>;
        })}
          {[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={480} cy={280} rx={(180 - i * 30) * pull} ry={(110 - i * 17) * pull}
            fill="none" stroke={COLORS.chalk} opacity={.12} strokeWidth={1} strokeDasharray="52 28" transform={`rotate(${frame + i * 12} 480 280)`}/>)}
        </Svg>
      </>}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${x}px ${foot - 35}px`,
        transform: `rotate(${falling ? mix(frame, 80, 149, -18, 12) : pull * -12}deg)`}}>
        <XGlyph age={1} x={x} foot={foot} scale={falling ? mix(frame, 80, 149, 1.05, 1.25) : 1.2 * (1 - pull * .6)} frame={1215 + frame}/>
        {!falling && frame >= 50 && <Svg><g transform={`translate(${x} ${foot - 48})`} stroke={COLORS.ink} strokeWidth={2.8}>
          <path d="M-10 0h6M4 0h6"/></g></Svg>}
      </div>
      {falling ? <Dust frame={frame} count={42} color={COLORS.chalk} opacity={.25}/> : <Atmosphere frame={1215 + frame}/>}
    </AbsoluteFill>
  </AbsoluteFill>;
};

const LandingDust = ({frame}: {frame: number}) => {
  if (frame < 11 || frame > 35) return null;
  const t = mix(frame, 12, 35), cover = frame <= 13 ? 1 : mix(frame, 13, 29, 1, 0);
  return <Svg>
    <ellipse cx={start.x} cy={start.foot - 19} rx={30 + t * 38} ry={30 - t * 12} fill="#ead9df" opacity={cover}/>
    {Array.from({length: 7}, (_, i) => <circle key={i} cx={start.x + (i - 3) * (7 + t * 18)}
      cy={start.foot - 9 - (i % 3) * 6 - t * 19} r={8 + t * 8} fill="#ead9df" opacity={(1 - t) * .55}/>)}
    <ellipse cx={start.x} cy={start.foot - 2} rx={14 + t * 65} ry={3 + t * 12} fill="none" stroke={COLORS.chalk} strokeWidth={2} opacity={1 - t}/>
  </Svg>;
};

export const Land = ({frame}: {frame: number}) => <AbsoluteFill data-v00-swap={frame < 12 ? 'glyph' : 'sprite'} data-v00-x-count={1}>
  <Stage map="gyaru" camera={{zoom: 2, focus: {x: 240, y: 450}}}>
    {frame < 12 ? <div style={{position: 'absolute', inset: 0, transformOrigin: `${start.x}px ${start.foot}px`, transform: `rotate(${mix(frame, 0, 12, 12, 0)}deg)`}}>
      <XGlyph age={1} x={start.x} foot={mix(frame * frame, 0, 144, 467.5, start.foot)} scale={.625} frame={1370 + frame}/>
    </div> : <XSprite {...start} frame={Math.max(0, frame - 30)} showEmote={false}
      angle={frame < 30 ? 0 : Math.sin((frame - 30) / 15) * Math.PI / 15} land={landing(frame, 12)}/>}
    <LandingDust frame={frame}/>
  </Stage>
  <Dust frame={1365 + frame} count={24} color={COLORS.chalk} opacity={.15}/>
  <ShotSfx id="V00_C12" frame={frame} at={12} x={212} y={299}/>
</AbsoluteFill>;

const ChestInset = ({frame, opacity}: {frame: number; opacity: number}) => <div data-v00-chest-inset style={{position: 'absolute',
  left: 627, top: 20, width: 309, height: 229, overflow: 'hidden', border: `8px solid ${COLORS.ink}`, boxSizing: 'border-box', opacity}}>
  <div style={{position: 'absolute', width: 960, height: 600, transformOrigin: '0 0', transform: 'translate(-1486px,-58px) scale(2)'}}>
    <Stage map="gyaru"/>
    <Svg><ellipse cx={816} cy={83} rx={37 + Math.sin(frame / 10) * 2} ry={30} fill={COLORS.x} opacity={frame >= 60 ? .09 : .025}/></Svg>
  </div>
</div>;

const FlyingPiece = ({frame, at, target, lift}: {frame: number; at: number; target: readonly number[]; lift: number}) => {
  if (frame >= at || frame < at - 30) return null;
  const p = pointOnArc(frame, at - 30, at, [118, 514], target, lift);
  return <Svg><g transform={`translate(${p.x} ${p.y}) rotate(${(frame - at) * 5})`}>
    <path d="M-5 -14L6 -12L4 13L-6 11Z" fill={COLORS.x} stroke={COLORS.ink} strokeWidth={2}/>
    <path d="M-2 -9V4" stroke={COLORS.chalk} strokeWidth={1.5}/>
  </g></Svg>;
};

export const Recover = ({frame}: {frame: number}) => <AbsoluteFill data-v00-x-count={1}>
  <Stage map="gyaru" camera={bottomLeftCamera(mix(frame, 0, 149, 1.4, 1.38))}>
    <ChalkPath d={`M30 554H${start.x}`} frame={frame} duration={20}/>
    <XSprite {...start} frame={75 + frame} angle={0} showEmote={false}/>
    <Svg>{frame >= 40 && <ellipse cx={400} cy={387} rx={37 + Math.sin(frame / 9) * 3} ry={30} fill={COLORS.x}
      opacity={.1 * mix(frame, 135, 149, 1, 0)}/>}</Svg>
  </Stage>
  <ChestInset frame={frame} opacity={mix(frame, 0, 12) * mix(frame, 128, 149, 1, 0)}/>
  <FlyingPiece frame={frame} at={40} target={[560, 302]} lift={90}/>
  <FlyingPiece frame={frame} at={60} target={[781, 128]} lift={155}/>
  <Svg>{[40, 60].map((at, i) => {
    const t = mix(frame, at, at + 18), [x, y] = i ? [781, 128] : [560, 302];
    return <g key={at} opacity={Math.sin(t * Math.PI)} transform={`translate(${x} ${y})`} stroke={COLORS.chalk} strokeWidth={2}>
      {Array.from({length: 8}, (_, j) => <path key={j} d={`M${35 + t * 8} 0h${7 + t * 8}`} transform={`rotate(${j * 45})`}/>)}
    </g>;
  })}</Svg>
  <Dust frame={1470 + frame} count={24} opacity={.18}/>
  <ShotSfx id="V00_C13" frame={frame} at={60} x={837} y={266}/>
</AbsoluteFill>;

export const Handoff = ({frame}: {frame: number}) => {
  const restore = mix(frame, 150, 165);
  const zoom = frame < 150 ? mix(frame, 0, 149, 1.38, 1.3) : mix(frame, 150, 165, 1.3, 1);
  const breathFrame = frame < 140 ? frame : mix(frame, 140, 164, 140, 0);
  const textOpacity = mix(frame, 150, 194, 1, 0);
  return <AbsoluteFill data-v00-x-count={1} data-v00-default-view={frame >= 165 ? 'true' : 'false'}>
    {/* The shared text is owned by Film. This cut-specific fade follows its full reading hold. */}
    <style>{`[data-film-cut="V00_C14"] > [data-kit-text] { opacity: ${textOpacity}; }`}</style>
    <Stage map="gyaru" camera={bottomLeftCamera(zoom)}>
      {frame < 165 && <div style={{position: 'absolute', inset: 0, opacity: 1 - restore}}>
        <ChalkPath d={`M30 554H${start.x}`} frame={100}/>
      </div>}
      {frame >= 165 ? <div data-v00-legacy-x><X {...start}/></div> : <XSprite {...start} frame={breathFrame} angle={0}
        jump={hop(frame, 10, 24, 18)} land={landing(frame, 34)} showEmote={false}/>}
    </Stage>
    {frame < 165 && <div style={{position: 'absolute', inset: 0, opacity: 1 - restore}}><Dust frame={1620 + frame} count={26} opacity={.18}/></div>}
  </AbsoluteFill>;
};
