import type {ReactNode} from 'react';
import {interpolateColors} from 'remotion';
import {Actor, Machine, Square, FallingChalk, Dust, Svg, ageFor, ease, tween, type MomentProps} from '../../styles/shared';
export {Actor, Machine, Square, FallingChalk, Dust, Svg, ageFor, ease, tween};
export type {MomentProps};
export const BLUE = '#4aa8ff';
export const impactLight = (m: number, f: number) => m === 3 ? ease(f, 88, 104) : m === 4 ? .35 : 0;
export const camera = (m: number, f: number) => `translate(490 214) scale(${m < 2 ? 1 + f / 134 * .018 : 1}) translate(-490 -214)`;
export const Room = ({edge = '#534635', wall = '#10100e', floor = '#151411'}: {edge?: string; wall?: string; floor?: string}) => <g>
  <path d="M95 30H847V389L960 467H0L95 389Z" fill={wall}/>
  <path d="M95 389H847L960 470H0Z" fill={floor}/>
  <path d="M95 30V389H847V30M95 389L0 470M847 389L960 470" stroke={edge} strokeWidth={1.2} fill="none" opacity={.55}/>
  <path d="M176 82H767V316H176Z" fill="#080908" stroke={edge} strokeWidth={2}/>
  <path d="M188 92H756M188 307H756" stroke={edge} opacity={.4}/>
</g>;
export const Furniture = ({edge = '#66513b', fill = '#080907', window = true}: {edge?: string; fill?: string; window?: boolean}) => <g fill={fill} stroke={edge} strokeWidth={2}>
  <path d="M216 396H349V408H216ZM228 408L224 465M338 408L344 465M235 421H333"/>
  <path d="M138 347H179V414H135Z M132 415H190V426H132ZM140 426L135 466M181 426L187 466"/>
  <path d="M206 391L235 385H323L342 391Z" fill="#29231b"/>
  {window && <path d="M812 106H887V254H812ZM850 107V254M812 177H887"/>}
</g>;
export const Books = ({moment, frame, ink = '#7b6d50', fill = '#171612', mode = 'smooth', opacity = 1}: MomentProps & {
  ink?: string; fill?: string; mode?: 'smooth' | 'lamp' | 'paint'; opacity?: number;
}) => <g data-notebooks opacity={opacity}>
  {moment > 0 && Array.from({length: 13}, (_, i) => {
    const raw = moment === 1 ? ease(frame, i * 7, i * 7 + 14) : 1;
    const t = mode === 'lamp' && moment === 1 ? (frame >= Math.floor(i / 3) * 25 + 12 ? 1 : 0) : raw;
    return <g key={i} opacity={t} transform={`translate(${607 + Math.sin(i * 7) * 6} ${434 - i * 13 - (1 - t) * 9})`}>
      <path d="M0 0H123V11H0Z" fill={fill} stroke={ink} strokeWidth={1.3}/>
      <path d="M10 2V9M19 8H116" stroke={ink} strokeWidth={.8} opacity={.65}/>
      {mode === 'paint' && <path d={`M-4 5Q42 ${i % 2 ? -2 : 12} ${125 * t} 4`} stroke={ink} strokeWidth={7} strokeLinecap="round" opacity={.4}/>}
    </g>;
  })}
</g>;
export const Cast = ({moment, frame, kind = 'normal', strength = 1}: MomentProps & {kind?: 'normal' | 'shadow' | 'paint' | 'glow'; strength?: number}) => {
  const x = moment === 0 ? 397 : 384;
  return <g className={`cast-${kind}`} data-emission={kind === 'glow' ? strength.toFixed(4) : undefined}>
    {kind === 'shadow' && <style>{'.cast-shadow [data-x-glyph] rect{fill:#050505;stroke:#e8ca62}.cast-shadow [data-x-glyph] path{stroke:#e8ca62}'}</style>}
    {kind === 'glow' && <style>{`.cast-glow [data-x-glyph] rect{fill:${interpolateColors(strength, [0, .38, 1], ['#24231b', '#91804a', '#e9cb5a'])};stroke:${interpolateColors(strength, [0, .38, 1], ['#716341', '#bca465', '#f5dc83'])}}`}</style>}
    <g style={kind === 'glow' && strength > 0 ? {filter: `drop-shadow(0 0 ${3 + strength * 11}px rgba(246,207,58,${strength}))`} : undefined}>
      <Actor look="noir" moment={moment} frame={frame} x={x} foot={440} scale={moment === 0 ? 1.04 : .97}/>
    </g>
    {kind === 'paint' && <g transform={`translate(${x} ${moment === 0 ? 405 : 390})`} opacity={.6} strokeLinecap="round">
      {Array.from({length: 8}, (_, i) => <path key={i} d={`M${-26 + i * 1.2} ${-29 + i * .8}Q${i - 5} 0 ${27 + i * .6} ${29 - i * .6} M${25 - i} ${-30 + i}L${-26 + i * 1.4} ${29 - i * .3}`} stroke={i % 2 ? '#e7bd44' : '#918047'} strokeWidth={1.2}/>)}</g>}
  </g>;
};
export const Anchor = ({moment, frame, gray = false, opacity = 1}: MomentProps & {gray?: boolean; opacity?: number}) => <g className={gray ? 'neutral-anchor' : undefined} opacity={opacity}>
  {gray && <style>{'.neutral-anchor [data-style-blank]>rect:first-child{stroke:#cdcdcd}'}</style>}
  <Square look="noir" moment={moment} frame={frame} cx={490} cy={214} size={102}/>
</g>;
export const Chalk = ({moment, frame, gray = false, opacity = 1}: MomentProps & {gray?: boolean; opacity?: number}) => <g style={gray ? {filter: 'grayscale(1)'} : undefined} opacity={opacity}>
  {moment > 0 && moment < 4 && <path d="M419 401l16 -10" stroke={gray ? '#cccccc' : '#ccb36c'} strokeWidth={5} strokeLinecap="round"/>}
  {moment === 4 && <FallingChalk look="noir" frame={frame} x={443} floor={443}/>}
</g>;
export const Grain = ({frame, color = '#fff1d0', opacity = .12}: {frame: number; color?: string; opacity?: number}) => <g pointerEvents="none">
  <defs><pattern id="grain2" width={43} height={41} patternUnits="userSpaceOnUse" patternTransform={`translate(${frame % 7} ${frame % 5})`}>
    <path d="M2 7h1M19 26h2M41 15h1M30 37h1M10 32h1M28 8h1" stroke={color} strokeWidth={.75} opacity={opacity}/>
  </pattern></defs><rect width={960} height={470} fill="url(#grain2)"/>
</g>;
export const Particles = ({frame, color = '#e0ca9c', opacity = .35, clip}: {frame: number; color?: string; opacity?: number; clip?: string}) => <g clipPath={clip}>
  <Dust frame={frame} color={color} count={100} opacity={opacity}/>
</g>;
export const Frame = ({children, frame, grain = true, color = '#0a0a09'}: {children: ReactNode; frame: number; grain?: boolean; color?: string}) => <Svg>
  <rect width={960} height={600} fill={color}/>{children}{grain && <Grain frame={frame}/>}
</Svg>;
