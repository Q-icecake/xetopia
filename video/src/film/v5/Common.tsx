import {AbsoluteFill, interpolate} from 'remotion';
import {X} from '../../shared/Comic';
import {Stage, STAGE_START} from '../../kit/stage';
import {Dust, ChalkPath} from '../../kit/chalk';
import {XSprite} from '../../kit/chars';
import {hop, landing} from '../../kit/motion';

export const mix = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// Sparse foreground chalk motes remain visible after H.264 encoding. They keep
// held shots alive without moving the camera or actor; less than 1% area coverage.
export const Air = ({frame, strength = 1}: {frame: number; strength?: number}) =>
  <svg width={960} height={600} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {Array.from({length: 180}, (_, i) => <circle key={i}
      cx={((i * 137.31 + frame * (.95 + i % 4 * .13)) % 1000 + 1000) % 1000 - 20}
      cy={((i * 71.67 - frame * (.55 + i % 3 * .12)) % 640 + 640) % 640 - 20}
      r={2.1 + i % 4 * .42} fill="#efd8b0" opacity={strength * (.36 + .06 * Math.sin(frame / 70 + i))}/>) }
  </svg>;
export const ChalkPieces = ({frame, x = 480, y = 407}: {frame: number; x?: number; y?: number}) =>
  <svg width={960} height={600} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${x} ${y})`} opacity={.78 + Math.sin(frame / 25) * .06} fill="#dfbd65" stroke="#756033" strokeWidth={2}>
      <path d="M-29 -4L-8 -12L-2 -5L-7 4L-27 11Z"/><path d="M11 -3L18 -6L34 0L31 10L14 7Z"/>
    </g>
  </svg>;

export const Birth = ({frame, second = false}: {frame: number; second?: boolean}) => {
  const time = frame + (second ? 135 : 0), swell = mix(frame, 18, 42, .3, 5.2);
  const pulse = 1 + Math.sin(time / 36) * .005;
  return <AbsoluteFill style={{background: '#18221f', overflow: 'hidden'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%,#29362d,#121917 78%)', transform: `scale(${1 + time * .00004})`}}/>
    <svg width={960} height={600} style={{position: 'absolute'}}>
      <defs><filter id="chalkGrain"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves={3} seed={9}/><feComposite in="SourceGraphic" operator="in"/></filter></defs>
      <g transform={`translate(480 270) scale(${pulse})`} stroke="#f5ce58" strokeLinecap="round" fill="none">
        {(!second || frame < 27) && <g opacity={second ? mix(frame, 14, 27, 1, 0) : 1}>
          <path d="M-64 -66L64 64" strokeWidth={13} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (second ? 1 : mix(frame, 12, 45))}/>
          <path d="M58 -66L-60 64" strokeWidth={13} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (second ? 1 : mix(frame, 45, 77))}/>
        </g>}
        <path d="M119 -52C116 -78 150 -81 155 -60C160 -43 137 -38 136 -24M136 -7v1" strokeWidth={5}
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (second ? 1 : mix(frame, 78, 108))}
          opacity={second ? mix(frame, 22, 42, 1, 0) : .8}/>
      </g>
    </svg>
    {second && frame >= 18 && <div style={{position: 'absolute', inset: 0}}>
      <X x={480} foot={365 + Math.sin(frame / 30) * 1.4} size={swell} scaleY={1 + Math.sin(frame / 18) * .004}/>
      {frame >= 43 && frame <= 47 && <div style={{position: 'absolute', left: 441, top: 273, width: 76, height: 27, background: '#efc744', borderRadius: 12}}/>}
    </div>}
    <svg width={960} height={600} style={{position: 'absolute'}}>
      <g transform={second
        ? `translate(${mix(frame, 42, 78, 675, 482)} ${mix(frame, 42, 78, 170, 228)}) rotate(${mix(frame, 42, 78, 70, -8)})`
        : `translate(${frame < 45 ? mix(frame, 12, 45, 414, 544) : frame < 78 ? mix(frame, 45, 77, 538, 420) : mix(frame, 78, 108, 600, 615)} ${frame < 45 ? mix(frame, 12, 45, 204, 334) : frame < 78 ? mix(frame, 45, 77, 204, 334) : 212}) rotate(-25)`}>
        <rect x={-7} y={-39} width={14} height={46} rx={5} fill="#f7d16b" stroke="#87652e" strokeWidth={2}/>
      </g>
    </svg>
    <Air frame={time}/>
  </AbsoluteFill>;
};

export const DreamReveal = ({frame}: {frame: number}) => {
  const open = mix(frame, 0, 119), drift = frame * 1.3;
  return <AbsoluteFill style={{background: '#30223f', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, opacity: mix(frame, 5, 70)}}><Stage map="gyaru"/></div>
    <svg width={960} height={600} style={{position: 'absolute'}}>
      <defs>
        <filter id="v5-painted-cloud" x="-40%" y="-50%" width="180%" height="200%">
          <feTurbulence type="fractalNoise" baseFrequency=".009 .017" numOctaves={3} seed={17} result="brush"/>
          <feDisplacementMap in="SourceGraphic" in2="brush" scale={55} xChannelSelector="R" yChannelSelector="G"/>
          <feGaussianBlur stdDeviation={15}/>
        </filter>
        <radialGradient id="v5-cloud-wash"><stop offset="0" stopColor="#ead8d9" stopOpacity=".78"/><stop offset=".57" stopColor="#b19aa9" stopOpacity=".5"/><stop offset="1" stopColor="#8a748d" stopOpacity="0"/></radialGradient>
      </defs>
      {/* T12 review: translucent brush washes with irregular, blurred edges. */}
      {[0,1,2,3].map(layer => <g key={layer} filter="url(#v5-painted-cloud)" opacity={.76 - layer * .1}>
        {Array.from({length: 8}, (_, i) => <ellipse key={i}
          cx={(i % 2 ? 860 : 100) + (i % 2 ? 1 : -1) * open * (410 + layer * 75) + Math.sin(i * 2.4 + layer) * 80}
          cy={Math.floor(i / 2) * 205 - 45 + layer * 36 - drift * (layer + 1) * .09}
          rx={370 - layer * 24} ry={210 + Math.sin(i + layer) * 45} fill="url(#v5-cloud-wash)"/>)}</g>)}
    </svg>
    <X x={mix(frame, 0, 119, 480, 168)} foot={mix(frame, 0, 119, 185, 335)} size={mix(frame, 0, 119, 2.2, 1.25)} angle={mix(frame, 0, 119, -.2, .15)}/>
    <ChalkPieces frame={frame} x={mix(frame, 0, 119, 500, 145)} y={mix(frame, 0, 119, 280, 510)}/>
    <Dust frame={frame} count={30} opacity={.2}/>
  </AbsoluteFill>;
};

// The legacy handoff's static Comic.X is retained, while V5 spreads camera restoration
// across the full cut (3.1% per second) instead of the old fifteen-frame zoom.
export const Handoff5 = ({frame}: {frame: number}) => {
  const zoom = mix(frame, 0, 194, 1.2, 1), fade = mix(frame, 130, 194, 1, 0);
  const start = STAGE_START.gyaru;
  return <AbsoluteFill>
    <Stage map="gyaru" camera={{zoom, focus: {x: 480 / zoom, y: 600 - 300 / zoom}}}>
      {frame < 194 && <div style={{position: 'absolute', inset: 0, opacity: fade}}><ChalkPath d={`M30 554H${start.x}`} frame={100}/></div>}
      {frame >= 165 ? <X {...start}/> : <XSprite {...start} frame={frame < 140 ? frame : mix(frame, 140, 164, 140, 0)} angle={0}
        jump={hop(frame, 10, 24, 18)} land={landing(frame, 34)} showEmote={false}/>}
    </Stage>
    {frame < 194 && <div style={{position: 'absolute', inset: 0, opacity: fade}}><Dust frame={1620 + frame} count={26} opacity={.18}/></div>}
  </AbsoluteFill>;
};
