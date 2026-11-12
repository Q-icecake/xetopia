import {interpolate, interpolateColors, useCurrentFrame} from 'remotion';
import {X} from '../shared/Comic';
import {COLORS, TYPE} from './tokens';
import {breathing, clamp, hop, landing, unit} from './motion';
export const XGlyph = ({age, x = 0, foot = 100, frame: supplied, scale = 1}: {
  age: number; x?: number; foot?: number; frame?: number; scale?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current, a = unit(age);
  const height = interpolate(a, [0, .5, 1], [36, 52, 64], clamp);
  const cycle = frame % 80, jump = hop(cycle, 0, 24, 12 * (1 - a));
  const land = landing(cycle, 24) * (1 - a);
  const color = interpolateColors(a, [0, .5, 1], [COLORS.x, COLORS.xPrime, COLORS.xOld]);
  return <svg data-x-glyph width={height * scale} height={height * scale}
    viewBox="0 0 70 74" style={{position: 'absolute', left: x - height * scale / 2,
      top: foot - height * scale + jump, overflow: 'visible', transformOrigin: '50% 100%',
      transform: `scale(${1 + land * .12}, ${(1 - land * .1) * breathing(frame, 70 + a * 70, .01)})`}}>
    {[-41, 41 + a * 4].map((rotation, i) => <g key={i} transform={`rotate(${rotation} 35 37)`}>
      <rect x={35 - (18 - a * 6) / 2} y={6} width={18 - a * 6} height={62}
        rx={9 * (1 - a)} fill={color} stroke={COLORS.ink} strokeWidth={3}/>
    </g>)}
    <circle cx={28} cy={31} r={2.3} fill={COLORS.ink}/><circle cx={41} cy={31} r={2.3} fill={COLORS.ink}/>
    {a > .65 ? <path d="M20 21L27 25M47 49L51 54" stroke={COLORS.ink} opacity={(a - .65) / .35} strokeWidth={1}/> : null}
  </svg>;
};
export type Emotion = 'joy' | 'curious' | 'wavering' | 'resolve' | 'flustered';
export const xPose = (emotion: Emotion, frame: number) => {
  const f = ((frame % 100) + 100) % 100;
  switch (emotion) {
    case 'joy': return {dy: hop(f, 0, 22, 20) + hop(f, 32, 22, 20), angle: 0, land: landing(f, 22) + landing(f, 54), sy: 1};
    case 'curious': return {dy: 0, angle: Math.sin(frame / 22) * Math.PI / 15, land: 0, sy: breathing(frame)};
    case 'wavering': return {dy: 0, angle: -Math.PI / 30, land: 0, sy: breathing(frame, 140)};
    case 'resolve': return {dy: hop(f, 12, 32, 34), angle: 0, land: landing(f, 44), sy: interpolate(f, [0, 8, 12], [1, .82, 1], clamp)};
    case 'flustered': return {dy: 0, dx: f < 32 ? 2 * Math.sin(f * Math.PI / 4) : 0, angle: 0, land: 0, sy: breathing(frame)};
  }
};
export type EmoteKind = '?' | '!' | '…' | 'sweat' | 'sparkle';
export const Emote = ({kind, x, y, size = 28, frame: supplied}: {
  kind: EmoteKind; x: number; y: number; size?: number; frame?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size,
    transform: `translateY(${Math.sin(frame / 13) * 2}px)`, color: COLORS.chalk, fontFamily: TYPE.font,
    textAlign: 'center', fontSize: size, fontWeight: 700, textShadow: `1px 1px 0 ${COLORS.ink}`}}>
    {kind === 'sweat' ? <svg viewBox="0 0 30 30"><path d="M15 2C12 10 6 15 6 21A9 8 0 0 0 24 21C24 15 18 8 15 2Z" fill={COLORS.chalk} stroke={COLORS.ink} strokeWidth={2}/></svg>
      : kind === 'sparkle' ? <svg viewBox="0 0 30 30"><path d="M15 1L18 12L29 15L18 18L15 29L12 18L1 15L12 12Z" fill={COLORS.gold}/></svg> : kind}
  </div>;
};
export const XSprite = ({x = 84, foot = 558, size = 1, emotion = 'curious', frame: supplied,
  showEmote = true, angle, jump = 0, land}: {x?: number; foot?: number; size?: 1 | 2 | 3 | 4;
  emotion?: Emotion; frame?: number; showEmote?: boolean; angle?: number; jump?: number; land?: number}) => {
  const current = useCurrentFrame(), frame = supplied ?? current, pose = xPose(emotion, frame);
  const symbol: EmoteKind | null = emotion === 'joy' ? '!' : emotion === 'curious' ? '?' : emotion === 'wavering' ? '…' : emotion === 'flustered' ? 'sweat' : null;
  return <div data-x-sprite style={{imageRendering: 'pixelated'}}>
    <X x={x + (pose.dx ?? 0)} foot={foot + pose.dy + jump} size={size}
      angle={angle ?? pose.angle} land={land ?? pose.land} scaleY={pose.sy}/>
    {showEmote && symbol ? <Emote kind={symbol} frame={frame} x={x + (symbol === 'sweat' ? size * 23 : 0)}
      y={foot - 40 * size + pose.dy + jump - 27} size={symbol === 'sweat' ? 16 : 28}/> : null}
  </div>;
};
type Position = {x: number; y: number};
export const AI = ({x = 0, y = 0, size = 60, frame: supplied, velocity = {x: 0, y: 0}, positionAt}: {
  x?: number; y?: number; size?: number; frame?: number; velocity?: Position; positionAt?: (frame: number) => Position;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  const at = positionAt ?? ((f: number) => ({x: x + f * velocity.x, y: y + f * velocity.y}));
  const now = at(frame);
  return <>
    {Array.from({length: 8}, (_, i) => {const p = at(frame - i - 1); return <div key={i} style={{position: 'absolute',
      left: p.x - size * .2, top: p.y - size * .2, width: size * .4, height: size * .4,
      background: COLORS.aiLight, opacity: (8 - i) / 80, transform: 'rotate(45deg)'}}/>;})}
    <svg data-ai width={size * 1.5} height={size * 1.5} viewBox="-75 -75 150 150"
      style={{position: 'absolute', left: now.x - size * .75, top: now.y - size * .75, overflow: 'visible'}}>
      <path d="M0 -50L44 -16L28 42L-28 42L-44 -16Z" fill={COLORS.ai} stroke={COLORS.ink} strokeWidth={3}/>
      <path d="M0 -50L0 8L-44 -16ZM0 8L28 42L-28 42Z" fill={COLORS.aiShade}/>
      <path d="M0 -50L44 -16L0 8Z" fill={COLORS.aiLight}/>
      {[0, 1, 2].map(i => {const a = frame / 35 + i * Math.PI * 2 / 3; return <rect key={i}
        x={Math.cos(a) * 62 - 4} y={Math.sin(a) * 59 - 4} width={8} height={8} fill={COLORS.aiLight}/>;})}
    </svg>
  </>;
};
// Cloak outline, hood, markings, protective ellipse and candles transcribed from game/boss/renderer.mjs.
export const Guardian = ({x = 0, y = 0, scale = 1, frame: supplied, silhouette = false, recover = false}: {
  x?: number; y?: number; scale?: number; frame?: number; silhouette?: boolean; recover?: boolean;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  const bob = recover ? 0 : Math.sin(frame / 10) * 5;
  return <svg data-guardian width={170 * scale} height={180 * scale} viewBox="-85 -35 170 180"
    style={{position: 'absolute', left: x - 85 * scale, top: y, overflow: 'visible'}}>
    <ellipse cx={0} cy={62} rx={63} ry={76} fill="none" stroke="#b89ce74d" strokeWidth={2}/>
    {[-72, 72].map(cx => <g key={cx}><rect x={cx - 2} y={100} width={5} height={36} fill="#958079"/>
      <ellipse cx={cx} cy={94} rx={4} ry={9 + Math.sin(frame / 4 + cx)} fill="#ccafff"/></g>)}
    <g transform={`translate(0 ${bob})`}>
      <path d="M0 -12C-54 0 -40 56 -57 105L-28 94L-9 111L10 96L39 108L58 100C37 54 51 1 0 -12Z"
        fill={silhouette ? COLORS.ink : recover ? COLORS.cloakLight : COLORS.cloak}/>
      {!silhouette ? <><ellipse cx={0} cy={32} rx={24} ry={29} fill="#1d1731"/>
        <path d="M-14 27L-5 31M5 31L14 27" stroke="#f2dfff" strokeWidth={3}/>
        <path d="M-18 64L0 91M18 64L0 91" stroke="#c6a0e9" strokeWidth={2}/></> : null}
    </g>
  </svg>;
};
export type RunnerKind = 'question' | 'equals' | 'infinity' | 'bubble';
export const Runner = ({kind, x = 0, foot = 100, frame: supplied, scale = 1}: {
  kind: RunnerKind; x?: number; foot?: number; frame?: number; scale?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current, f = ((frame % 28) + 28) % 28;
  const color = {question: COLORS.pink, equals: COLORS.teal, infinity: COLORS.gold, bubble: COLORS.purple}[kind];
  return <svg data-runner={kind} width={40 * scale} height={40 * scale} viewBox="0 0 40 40"
    style={{position: 'absolute', left: x - 20 * scale, top: foot - 32 * scale + hop(f, 0, 28, 9),
      transform: `scale(1,${breathing(frame, 28, .04)})`, transformOrigin: '50% 100%', overflow: 'visible'}}>
    {kind === 'bubble' ? <path d="M5 6H35V28H18L9 36V28H5Z" fill={color} stroke={COLORS.ink} strokeWidth={2}/>
      : <text x={20} y={32} textAnchor="middle" fontFamily={TYPE.font} fontSize={kind === 'infinity' ? 34 : 39}
        fontWeight={900} fill={color} stroke={COLORS.ink} strokeWidth={2} paintOrder="stroke">{{question: '?', equals: '=', infinity: '∞'}[kind]}</text>}
    <circle cx={16} cy={kind === 'question' ? 12 : 18} r={1.5} fill={COLORS.ink}/>
    <circle cx={23} cy={kind === 'question' ? 12 : 18} r={1.5} fill={COLORS.ink}/>
  </svg>;
};
