import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {ChalkStroke, Dust} from '../../../kit/chalk';
import {Blank, ProofBlock} from '../../../kit/props';
import {COLORS} from '../../../kit/tokens';
import {BLANK, mix} from './design';

export const Svg = ({children, opacity = 1}: {children: ReactNode; opacity?: number}) =>
  <svg width={960} height={600} viewBox="0 0 960 600" style={{position: 'absolute', inset: 0, overflow: 'visible', opacity}}>{children}</svg>;

// Deliberately non-semantic chalk marks: no equations, numerals, names or puzzle data.
export const Scribbles = ({frame, density = 1, blue = false}: {frame: number; density?: number; blue?: boolean}) => <Svg>
  {Array.from({length: 48}, (_, i) => {
    const col = i % 8, row = Math.floor(i / 8), x = 244 + col * 58, y = 98 + row * 36;
    if (x > 407 && x < 539 && y > 145 && y < 265) return null;
    const appear = mix(frame, i * 1.25, i * 1.25 + 16) * density;
    const d = i % 3 === 0 ? `M${x} ${y + 8}q9 -18 17 -2t18 0m-24 9h19`
      : i % 3 === 1 ? `M${x} ${y}l12 13 14 -18m-22 23h26`
        : `M${x} ${y + 7}q8 11 16 0q8 -11 17 0m-28 13h24`;
    return <g key={i} opacity={appear * (blue ? .82 : .44)}>
      <path d={d} fill="none" stroke={blue ? COLORS.ai : COLORS.chalk} strokeWidth={blue ? 3 : 1.7} strokeLinecap="round"/>
      {blue && <rect x={x + 36} y={y + 2} width={6} height={6} fill={COLORS.aiLight}/>}
    </g>;
  })}
</Svg>;

export const Notebook = ({x, y, angle = 0, width = 76, height = 14, opacity = 1}: {
  x: number; y: number; angle?: number; width?: number; height?: number; opacity?: number;
}) => <g transform={`translate(${x} ${y}) rotate(${angle})`} opacity={opacity}>
  <path d={`M0 0H${width}V${height}H0Z`} fill={COLORS.board} stroke={COLORS.chalk} strokeWidth={2}/>
  <path d={`M5 2V${height - 2}M12 ${height - 4}H${width - 5}`} stroke={COLORS.chalk} strokeWidth={1} opacity={.55}/>
</g>;

export const Paper = ({x, y, angle = 0, scale = 1, opacity = 1}: {
  x: number; y: number; angle?: number; scale?: number; opacity?: number;
}) => <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} opacity={opacity}>
  <path d="M-23 -29H18L27 -19V29H-23ZM18 -29V-19H27" fill={COLORS.boardLight} stroke={COLORS.chalk} strokeWidth={1.8}/>
  <path d="M-14 -14h22m-22 10h31m-31 10h25m-25 10h15" stroke={COLORS.chalk} strokeWidth={1.4} opacity={.5}/>
</g>;

export const BlankAnchor = ({frame, filled = false}: {frame: number; filled?: boolean}) => <div
  data-v00-blank data-blank-center={`${BLANK.cx},${BLANK.cy}`}>
  <Blank {...BLANK} frame={frame}/>
  {filled && <ProofBlock x={447} y={180} size={66} frame={frame}/>}
</div>;

export const Wall = ({frame, lamp = false, clock = false}: {frame: number; lamp?: boolean; clock?: boolean}) => <>
  <AbsoluteFill style={{background: COLORS.board}}/>
  <Svg>
    <defs>
      <pattern id="v00-chalk-grain" width={31} height={29} patternUnits="userSpaceOnUse">
        <path d="M2 4h2m9 16h1m12 -12h2m-4 17h2" stroke={COLORS.chalk} strokeWidth={.7} opacity={.085}/>
      </pattern>
      <radialGradient id="v00-lamp"><stop stopColor={COLORS.chalk} stopOpacity={.13}/><stop offset={1} stopColor={COLORS.chalk} stopOpacity={0}/></radialGradient>
    </defs>
    <rect width={960} height={600} fill="url(#v00-chalk-grain)"/>
    <g fill="none" stroke={COLORS.chalk} strokeLinecap="round">
      <path d="M20 454Q456 450 939 454M24 460H938" strokeWidth={1.4} opacity={.24}/>
      <path d="M199 58H760V345H199ZM207 66H752V336H207M196 349H764" strokeWidth={2.1} opacity={.62}/>
      <path d="M35 108H160V282H35ZM41 114H154V276H41M98 115V275M41 196H154" strokeWidth={2} opacity={.35}/>
      <path d="M18 291H178M27 296H169" strokeWidth={2} opacity={.4}/>
      <path d="M214 419H345V431H214M224 432V453M334 432V453" strokeWidth={2} opacity={.5}/>
      <path d="M284 418L286 384L305 370M290 370L306 351L322 370ZM296 359H313" strokeWidth={2.2} opacity={.65}/>
      <path d="M802 342H895V451H802ZM810 351H886V382H810M810 391H886V420H810M841 365H856M841 405H856" strokeWidth={2} opacity={.3}/>
    </g>
    {lamp && <ellipse cx={400} cy={354} rx={188} ry={122} fill="url(#v00-lamp)" opacity={.8 + Math.sin(frame / 14) * .12}/>}
    {clock && <g transform="translate(829 72)" fill="none" stroke={COLORS.chalk} opacity={.6}>
      <circle r={27} strokeWidth={2}/><circle r={23} strokeWidth={.8}/>
      {[0, 1, 2, 3].map(i => <path key={i} d="M0 -19V-23" transform={`rotate(${i * 90})`} strokeWidth={2}/>)}
      <path d="M0 4V-18" transform={`rotate(${frame * 24})`} strokeWidth={2}/>
      <path d="M-2 0H13" transform={`rotate(${frame * 2})`} strokeWidth={2}/>
    </g>}
  </Svg>
</>;

export const Atmosphere = ({frame, quiet = false, opacity = 1}: {frame: number; quiet?: boolean; opacity?: number}) => <AbsoluteFill style={{opacity, pointerEvents: 'none'}}>
  <Dust frame={frame} count={quiet ? 90 : 65} opacity={quiet ? .28 : .34}/>
  <AbsoluteFill style={{background: COLORS.chalk, opacity: .006 + .004 * Math.sin(frame / 5)}}/>
  <Svg opacity={quiet ? .028 : .04}>
    <ellipse cx={440 + Math.sin(frame / 120) * 22} cy={250} rx={470} ry={280} fill={COLORS.chalk}/>
  </Svg>
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 37%,transparent 40%,rgba(0,0,0,.46) 100%)'}}/>
</AbsoluteFill>;

export const RoomCamera = ({children, frame, zoom = 1, quiet = false}: {
  children: ReactNode; frame: number; zoom?: number; quiet?: boolean;
}) => <AbsoluteFill style={{overflow: 'hidden', background: COLORS.board}}>
  <AbsoluteFill style={{transformOrigin: `${BLANK.cx}px ${BLANK.cy}px`, transform: `scale(${zoom})`}}>{children}</AbsoluteFill>
  <Atmosphere frame={frame} quiet={quiet}/>
</AbsoluteFill>;

export const FirstQuestion = ({frame}: {frame: number}) => <Svg>
  <ChalkStroke frame={frame} duration={20} d="M463 200C461 177 495 176 496 196C497 210 480 208 480 224" width={4}/>
  <ChalkStroke frame={frame} start={15} duration={12} d="M480 236v1" width={5}/>
</Svg>;

export const Seasons = ({frame}: {frame: number}) => {
  const phase = Math.floor(frame / 30) % 4, cycle = frame % 30;
  return <Svg><g transform="translate(40 100)" fill="none" stroke={COLORS.chalk}>
    <path d="M0 0H228V218H0ZM7 7H221V211H7M114 7V211M7 110H221" strokeWidth={2.3}/>
    <g opacity={.8}>
      <path d="M124 202V80M124 140L76 110M124 112L161 76M124 168L178 130" strokeWidth={3}/>
      {Array.from({length: 14}, (_, i) => {
        const x = 32 + i * 43 % 165, y = 20 + (i * 27 + cycle * (phase === 3 ? .7 : .25)) % 155;
        if (phase === 3) return <path key={i} d={`M${x - 4} ${y}h8m-4 -4v8m-3 -7l6 6m-6 0l6 -6`} opacity={.55}/>;
        return <ellipse key={i} cx={x} cy={y} rx={phase === 1 ? 11 : 6} ry={phase === 0 ? 6 : 3} transform={`rotate(${i * 41 + cycle} ${x} ${y})`} opacity={.35 + .3 * Math.sin(i + 1) ** 2}/>;
      })}
      {phase < 2 && <circle cx={42} cy={38} r={18} strokeWidth={2}/>}
    </g>
  </g></Svg>;
};
