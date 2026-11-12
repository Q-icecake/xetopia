import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {comicLines} from './text-layout';

export const font = '"Malgun Gothic", sans-serif';

export const Sprite = ({frame, x, y, width, height, island = false, style = {}}: {
  frame: readonly number[]; x: number; y: number; width: number; height: number;
  island?: boolean; style?: CSSProperties;
}) => <div style={{position: 'absolute', left: x, top: y, width, height, overflow: 'hidden', ...style}}>
  <Img src={staticFile(`art/v00/${island ? 'island' : 'gyaru'}-atlas-v1.png`)} style={{
    position: 'absolute', maxWidth: 'none', width: 1448 * width / frame[2],
    height: 1086 * height / frame[3], left: -frame[0] * width / frame[2], top: -frame[1] * height / frame[3],
  }}/>
</div>;

// Matches ArtPainter.player: feet (84,558), 39x40, x-idle only, opaque.
export const X = ({x = 84, foot = 558, size = 1, angle = 0, land = 0, scaleY = 1}: {
  x?: number; foot?: number; size?: number; angle?: number; land?: number; scaleY?: number;
}) => <Sprite island frame={[90, 89, 189, 195]} x={x - 19.5} y={foot - 40} width={39} height={40}
  style={{transformOrigin: '50% 100%', transform: `rotate(${angle}rad) scale(${size * (1 + .09 * land)}, ${size * (1 - .07 * land) * scaleY})`}}/>;

export const ink = '#281b30';
// Reusable clipped viewport. Screen-aligned content opens without a camera jump.
export const Panel = ({children, x = 0, y = 0, width = 960, height = 600,
  opacity = 1, border = 8, screenAligned = false}: {
  children: ReactNode; x?: number; y?: number; width?: number; height?: number;
  opacity?: number; border?: number; screenAligned?: boolean;
}) => <div data-comic-panel style={{position: 'absolute', left: x, top: y, width, height,
  overflow: 'hidden', opacity, background: '#100c1b', pointerEvents: 'none'}}>
  <div style={{position: 'absolute', width: 960, height: 600,
    left: screenAligned ? -x : 0, top: screenAligned ? -y : 0}}>{children}</div>
  {border > 0 ? <AbsoluteFill data-panel-border style={{border: `${border}px solid ${ink}`, boxSizing: 'border-box'}}/> : null}
</div>;

export const ComicLayout = ({children}: {children: ReactNode}) =>
  <AbsoluteFill style={{background: '#b6a4bf'}}>{children}</AbsoluteFill>;

const Lines = ({text}: {text: string}) => <>{comicLines(text).map((line, i) =>
  <span data-text-line key={i} style={{display: 'block', whiteSpace: 'pre'}}>{line}</span>)}</>;

export const Monologue = ({children, opacity = 1}: {children: string | null; opacity?: number}) => children ? <div data-monologue style={{
  position: 'absolute', bottom: 24, left: 120, right: 120, padding: '12px 20px', opacity,
  background: 'rgba(10,13,27,.78)', color: '#ecedf5',
  fontFamily: font, fontWeight: 400, fontSize: 28, lineHeight: 1.3, textAlign: 'center',
}}><Lines text={children}/></div> : null;

export const Bubble = ({children, opacity, x = 84, top = 390}: {children: string; opacity: number; x?: number; top?: number}) => opacity > 0 ? <div data-bubble style={{
  position: 'absolute', left: 44, top, width: 850, padding: '6px 16px', boxSizing: 'border-box',
  border: '4px solid #22162e', borderRadius: 38, background: '#fff4d7', color: '#32203f',
  fontFamily: font, fontWeight: 700, fontSize: 28, lineHeight: 1.15, opacity,
}}><Lines text={children}/><svg width="32" height="20" style={{position: 'absolute', left: Math.max(12, x - 60), bottom: -17, overflow: 'visible'}}>
  <path d="M 0 0 L 16 16 L 32 0" fill="#fff4d7" stroke="#22162e" strokeWidth="4"/>
</svg></div> : null;
