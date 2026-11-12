import type {CSSProperties, ReactNode} from 'react';
import {useId} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import gyaru from '../../../public/art/stages/gyaru-frames.json';
import island from '../../../public/art/stages/island-frames.json';
import ice from '../../../public/art/stages/ice-frames.json';
import horror from '../../../public/art/stages/horror-frames.json';

export type Atlas = 'gyaru' | 'island' | 'ice' | 'horror';
const sheets: Record<Atlas, {size: number[]; frames: Record<string, number[]>}> = {gyaru, island, ice, horror};
export const Tint = ({color, children}: {color: string; children: ReactNode}) => {
  const id = `stage-tint-${useId().replaceAll(':', '')}`;
  const rgb = [0, 2, 4].map(i => parseInt(color.replace('#', '').slice(i, i + 2), 16) / 255);
  return <>
    <svg width={0} height={0} style={{position: 'absolute'}}><defs><filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values={`${rgb[0]} 0 0 0 0 0 ${rgb[1]} 0 0 0 0 0 ${rgb[2]} 0 0 0 0 0 1 0`}/>
    </filter></defs></svg>
    <div style={{filter: `url(#${id})`}}>{children}</div>
  </>;
};
export const AtlasSprite = ({atlas, name, x, y, width, height, alpha = 1, flip = false, tint, style}: {
  atlas: Atlas; name: string; x: number; y: number; width: number; height: number;
  alpha?: number; flip?: boolean; tint?: string; style?: CSSProperties;
}) => {
  const sheet = sheets[atlas], frame = sheet.frames[name];
  if (!frame) throw Error(`Missing atlas frame ${atlas}/${name}`);
  const sprite = <div data-stage-sprite={`${atlas}/${name}`} style={{position: 'absolute', left: x, top: y,
    width, height, overflow: 'hidden', opacity: alpha, transform: flip ? 'scaleX(-1)' : undefined, ...style}}>
    <Img src={staticFile(`art/stages/${atlas}-atlas-v1.png`)} style={{position: 'absolute', maxWidth: 'none',
      width: sheet.size[0] * width / frame[2], height: sheet.size[1] * height / frame[3],
      left: -frame[0] * width / frame[2], top: -frame[1] * height / frame[3]}}/>
  </div>;
  return tint ? <Tint color={tint}>{sprite}</Tint> : sprite;
};
export type Platform = readonly [number, number, number, number];
export const Platforms = ({atlas, platforms}: {atlas: Atlas; platforms: readonly Platform[]}) => <>
  {platforms.flatMap(([x, y, w, h], p) => {
    const count = Math.ceil(w / 90), width = w / count;
    return Array.from({length: count}, (_, i) => <AtlasSprite key={`${p}-${i}`} atlas={atlas} name="tile"
      x={x + i * width} y={y} width={width + 1} height={Math.max(27, h)}/>);
  })}
</>;
export const Background = ({map}: {map: Atlas}) => <Img src={staticFile(`art/stages/${map}-background-${map === 'horror' ? 'v2' : 'v1'}.png`)}
  style={{position: 'absolute', width: 960, height: 600}}/>;
export const Effects = ({children}: {children: ReactNode}) => <svg width={960} height={600}
  viewBox="0 0 960 600" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>{children}</svg>;
export const Mood = ({value, children}: {value: number; children: ReactNode}) => <AbsoluteFill
  style={{filter: value === 0 ? 'none' : `saturate(${1 - 0.44 * value}) brightness(${1 - 0.46 * value})`}}>{children}</AbsoluteFill>;
