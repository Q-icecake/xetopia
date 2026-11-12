import type {ReactNode} from 'react';
import {interpolate, interpolateColors} from 'remotion';

export type StyleId = 'A' | 'B' | 'C' | 'D' | 'E';
export type MomentProps = {moment: number; frame: number};
export type Look = 'noir' | 'paper' | 'ink' | 'vector';
export const IDS: StyleId[] = ['A', 'B', 'C', 'D', 'E'];
export const NAMES = {A: '분필 만화', B: '빛과 그림자', C: '종이 콜라주', D: '만화책 액션', E: '미니멀 벡터'};
export const CUTS = ['V00_C01', 'V00_C03', 'V00_C05', 'V00_C07', 'V00_C09'];
export const tween = (f: number, a: number, b: number, x = 0, y = 1) =>
  interpolate(f, [a, b], [x, y], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const ease = (f: number, a: number, b: number) => {const t = tween(f, a, b); return t * t * (3 - 2 * t);};
export const ageFor = (m: number, f: number) => m === 0 ? 0 : m === 1 ? ease(f, 0, 112) : 1;
export const Svg = ({children, ...props}: {children: ReactNode} & React.SVGProps<SVGSVGElement>) =>
  <svg width={960} height={600} viewBox="0 0 960 600" style={{position: 'absolute', inset: 0}} {...props}>{children}</svg>;

// No faces change: two fixed dot eyes, no mouth, no human anatomy.
export const Actor = ({look, moment, frame, x, foot, scale = 1}: MomentProps & {
  look: Look; x: number; foot: number; scale?: number;
}) => {
  const age = ageFor(moment, frame), old = age > .98;
  const height = 64 + age * 39, width = 19 - age * 5;
  const color = interpolateColors(age, [0, 1], ['#f6cf3a', look === 'vector' ? '#d4b945' : '#c9b56a']);
  const lag = look === 'noir' ? 8 : look === 'ink' ? 2 : 6;
  const event = moment === 3 ? 88 : moment === 4 ? 76 : 1000;
  const reaction = ease(frame, event + lag, event + lag + (look === 'ink' ? 8 : 18));
  const amplitude = look === 'ink' ? 14 : look === 'noir' ? 3 : 7;
  const curious = moment === 0 ? Math.sin(tween(frame, 0, 90) * Math.PI) * (look === 'ink' ? -12 : -5) : 0;
  const lean = curious + (moment === 3 ? -amplitude : amplitude * .6) * reaction;
  const hop = moment === 0 && look === 'ink' ? Math.sin(tween(frame, 8, 36) * Math.PI) * -18 : 0;
  const breath = 1 + Math.sin(frame / (old ? 25 : 16)) * (old ? .006 : .012);
  const shrink = moment === 4 ? 1 - reaction * .06 : 1;
  const ink = look === 'paper' ? '#594a37' : '#252923';
  return <g data-x-glyph data-age={age.toFixed(4)} transform={`translate(${x} ${foot + hop}) rotate(${lean}) scale(${scale * shrink} ${scale * breath * shrink})`}>
    <g transform={`translate(0 ${-height / 2})`}>
      {[-41, 41 + age * 4].map((angle, i) => <g key={i} transform={`rotate(${angle})`}>
        <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={look === 'vector' ? (1 - age) * 10 : (1 - age) * 8}
          fill={look === 'noir' ? '#66572e' : color} stroke={look === 'noir' ? color : ink}
          strokeWidth={look === 'ink' ? 4 : look === 'vector' ? 0 : look === 'noir' ? 2.3 : 1.5}/>
        {look === 'paper' && <><path d={`M${-width / 2 + 3} ${-height / 2 + 3}v${height - 6}`} stroke="#fff4bd" opacity={.65}/>
          <path d={`M${-width / 2} 3L${width / 2} -3v8L${-width / 2} 13Z`} fill={ink} opacity={.1}/></>}
        {look === 'noir' && <path d={`M${-width / 2 + 2} ${-height / 2}v${height}`} stroke="#f7dd8d" strokeWidth={1} opacity={.7}/>}
      </g>)}
      {[ -8, 8].map(cx => <circle key={cx} cx={cx} cy={-5} r={2.1} fill={look === 'noir' ? '#e4ca7b' : ink}/>)}
      {age > .65 && <path d="M-22 -28l6 5m31 42l6 6" stroke={ink} strokeWidth={1.3} opacity={(age - .65) / .35}/>}
    </g>
  </g>;
};

export const Machine = ({look, frame, cx, cy, size = 170}: {look: Look; frame: number; cx: number; cy: number; size?: number}) => {
  // A constant horizontal velocity, including the impact: no glance, anticipation or villain pose.
  const x = look === 'ink' ? cx + (frame - 106) * 4.5 : cx + (frame - 106) * 1.7;
  const unit = size / 100;
  return <g data-ai transform={`translate(${x} ${cy}) scale(${unit})`}>
    <g opacity={look === 'noir' ? .22 : .12} fill="#4aa8ff">
      {[1, 2, 3].map(i => <path key={i} transform={`translate(${-i * 9} 0)`} d="M0 -48L43 -15L27 40L-27 40L-43 -15Z"/>)}</g>
    <path d="M0 -48L43 -15L27 40L-27 40L-43 -15Z" fill="#4aa8ff" stroke={look === 'noir' ? '#bfe3ff' : '#252923'} strokeWidth={look === 'ink' ? 4 : look === 'vector' ? 0 : 1.5}/>
    <path d="M0 -48L0 7L-43 -15ZM0 7L27 40L-27 40Z" fill="#1f5fd1"/>
    <path d="M0 -48L43 -15L0 7Z" fill="#bfe3ff"/>
    {look === 'paper' && <><path d="M-31 -19L21 30M-23 -26L30 19" stroke="white" strokeWidth={3} opacity={.45}/>
      <path d={`M${-35 + frame % 42} -29l17 50`} stroke="white" strokeWidth={1} opacity={.6}/></>}
    {[0, 1, 2].map(i => {const a = frame / 35 + i * Math.PI * 2 / 3; return <rect key={i} x={Math.cos(a) * 59 - 3} y={Math.sin(a) * 57 - 3} width={6} height={6} fill="#bfe3ff"/>;})}
  </g>;
};

export const Square = ({look, frame, moment, cx, cy, size = 94}: MomentProps & {look: Look; cx: number; cy: number; size?: number}) => {
  const filled = moment === 4 || moment === 3 && frame >= 88;
  const stroke = look === 'noir' ? '#e8d2a0' : look === 'paper' ? '#6f5c42' : '#30352f';
  const pulse = 1 + Math.sin(frame / 17) * .014;
  const s = size * (look === 'vector' && !filled ? pulse : 1);
  return <g data-style-blank data-filled={filled}>
    <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={look === 'vector' ? 0 : 2}
      fill={look === 'paper' ? '#bca681' : 'none'} stroke={stroke} strokeWidth={look === 'ink' ? 7 : 2}
      strokeDasharray={look === 'noir' || look === 'paper' ? '9 6' : undefined}/>
    {look === 'paper' && <path d={`M${cx - s / 2 + 4} ${cy + s / 2 - 5}v${-s + 9}h${s - 9}`} fill="none" stroke="#7d6c50" strokeWidth={4} opacity={.4}/>}
    {filled && <rect x={cx - size / 2 + 6} y={cy - size / 2 + 6} width={size - 12} height={size - 12} fill="#4aa8ff" stroke={look === 'ink' ? '#252923' : '#bfe3ff'} strokeWidth={look === 'ink' ? 4 : 1.5}/>}
    {moment === 3 && frame >= 66 && frame < 88 && <>
      <path d={`M${cx + 252} ${cy - 30}L${cx + tween(frame, 66, 88, 240, 0)} ${cy}`} stroke="#4aa8ff" strokeWidth={look === 'ink' ? 6 : 2} opacity={.35}/>
      <rect x={cx - size / 2 + 6 + tween(frame, 66, 88, 240, 0)} y={cy - size / 2 + 6}
        width={size - 12} height={size - 12} fill="#4aa8ff" stroke="#bfe3ff" strokeWidth={2}/>
    </>}
  </g>;
};

export const Notebooks = ({look, frame, grow = false, x, y, count = 13}: {look: Look; frame: number; grow?: boolean; x: number; y: number; count?: number}) => <g>
  {Array.from({length: count}, (_, i) => {
    const t = grow ? ease(frame, i * 7, i * 7 + 13) : 1;
    const fill = look === 'noir' ? '#171814' : look === 'paper' ? ['#f3e8c9', '#d2bc91', '#e4d3ae'][i % 3] : look === 'ink' ? '#f5f3ed' : '#f4f1e8';
    const stroke = look === 'noir' ? '#7d7254' : '#30352f';
    const dx = look === 'vector' ? 0 : Math.sin(i * 7) * 8;
    return <g key={i} opacity={t} transform={`translate(${x + dx} ${y - i * 14 - (1 - t) * 20}) rotate(${look === 'paper' ? Math.sin(i * 3) * 3 : 0})`}>
      {look === 'paper' && <rect x={3} y={3} width={121} height={13} fill="#493c28" opacity={.2}/>}
      <rect width={look === 'vector' ? 118 + t * 5 : 123} height={12} rx={look === 'vector' ? (1 - t) * 6 : 0} fill={fill} stroke={stroke} strokeWidth={look === 'ink' ? 3 : 1.2}/>
      {look !== 'vector' && <path d="M8 2v8M16 8h98" stroke={stroke} opacity={.5}/>}</g>;
  })}
</g>;

export const FallingChalk = ({look, frame, x, floor}: {look: Look; frame: number; x: number; floor: number}) => {
  const p = tween(frame, 8, 76), t = ease(frame, 76, 100), ink = look === 'ink' ? '#252923' : '#998451';
  const n = look === 'vector' ? 2 : look === 'paper' ? 5 : 9;
  return <g data-chalk-state={frame < 76 ? 'falling' : 'broken'}>
    {frame < 76 ? <g transform={`translate(${x + 14 * p} ${floor - 115 + 115 * p * p}) rotate(${20 + p * 120})`}>
      <rect x={-6} y={-19} width={12} height={38} rx={look === 'paper' ? 0 : 2} fill="#e3c66c" stroke={ink} strokeWidth={look === 'ink' ? 3 : 1}/>
    </g> : Array.from({length: n}, (_, i) => {
      const dir = i % 2 ? 1 : -1, distance = look === 'vector' ? 22 : 13 + i * 8;
      const xx = x + 14 + dir * t * distance, yy = floor - Math.sin(t * Math.PI) * (18 + i * 2);
      return <g key={i} transform={`translate(${xx} ${yy}) rotate(${dir * (15 + t * (30 + i * 21))})`}>
        <path d={look === 'vector' ? 'M-5 -12H5V4L-5 8Z' : 'M-4 -9L5 -7L3 7L-5 4Z'} fill="#d1ba70" stroke={ink} strokeWidth={look === 'ink' ? 2 : .6}/>
      </g>;
    })}
    {frame >= 76 && frame < 100 && <ellipse cx={x + 14} cy={floor + 2} rx={5 + t * 74} ry={2 + t * 10} fill="none" stroke={look === 'noir' ? '#baa783' : '#77715f'} opacity={(1 - t) * .5}/>} 
  </g>;
};

export const Dust = ({frame, color, count = 34, opacity = .4}: {frame: number; color: string; count?: number; opacity?: number}) => <g fill={color} opacity={opacity}>
  {Array.from({length: count}, (_, i) => <circle key={i} cx={100 + (i * 73 + frame * (.2 + i % 3 * .05)) % 760}
    cy={65 + (i * 59 + frame * .2) % 380} r={.6 + i % 4 * .4}/>)}</g>;
