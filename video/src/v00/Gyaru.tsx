import {AbsoluteFill, Img, staticFile} from 'remotion';
import {useId} from 'react';
import {Sprite, X} from '../shared/Comic';
import framesSource from '../../../game/art/runtime/gyaru-frames.json';

const frames = (framesSource as {frames: Record<string, number[]>}).frames;
const prop = (id: string, frame: string, x: number, y: number, width: number, height: number) =>
  <Sprite key={id} frame={frames[frame]} x={x} y={y} width={width} height={height}/>;
// Static presentation geometry from GyaruModel.platforms; no simulation is imported or changed.
const platforms = [[24,558,616,25],[720,558,216,25],[470,518,72,20],[70,478,360,20],
  [70,408,866,20],[70,300,866,20],[44,258,65,20],[76,216,65,20],[140,192,574,20],[714,104,222,24]];

// Native locked-gate palette from GyaruScene, independent of the cinematic mood.
const LockedGate = () => {
  const id = `gate-${useId().replaceAll(':', '')}`;
  return <>
    <svg width={0} height={0} style={{position: 'absolute'}}><defs>
      <filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix"
        values={`${189 / 255} 0 0 0 0  0 ${148 / 255} 0 0 0  0 0 ${204 / 255} 0 0  0 0 0 1 0`}/></filter>
    </defs></svg>
    <div style={{filter: `url(#${id})`}}>{prop('gate','gate',891,49,45,55)}</div>
  </>;
};

export const Gyaru = ({zoom, focusX, focusY, foot = 558, angle = 0, land = 0, mood = 1, showX = true}: {
  zoom: number; focusX: number; focusY: number; foot?: number; angle?: number; land?: number; mood?: number; showX?: boolean;
}) => <AbsoluteFill style={{overflow: 'hidden'}}><AbsoluteFill style={{
  transformOrigin: '0 0', transform: `translate(${480 - focusX * zoom}px, ${300 - focusY * zoom}px) scale(${zoom})`,
}}>
  <AbsoluteFill style={{filter: mood === 0 ? 'none' : `saturate(${1 - .44 * mood}) brightness(${1 - .46 * mood})`}}>
    <Img src={staticFile('art/v00/gyaru-background-v1.png')} style={{width: 960, height: 600}}/>
    {/* Game's permanent base palette (gyaru-scene.ts:create), not a cinematic darkness effect. */}
    <AbsoluteFill data-game-palette style={{background: 'rgba(36,16,54,.18)'}}/>
    {[0,1,2].map(i => prop(`block${i}`, 'block', 714+i*74,104,75,88))}
    {platforms.flatMap(([x,y,w,h],p) => {
      const count = Math.ceil(w / 90), width = w / count;
      return Array.from({length: count},(_,i) => prop(`tile${p}-${i}`, 'tile', x+i*width,y,width+1,Math.max(27,h)));
    })}
    {prop('lift','lift',70,408,110,12)}
    {prop('button','button',277,463,46,15)}
    {prop('ladder','ladder',845,297,30,114)}
    {prop('key','key',850,519,24,38)}
    {prop('stone','stone',450,156,42,36)}
    {[195,300,405,510].map((x,i) => prop(`slime${i}`,'slime',x-4,264,38,36))}
  </AbsoluteFill>
  {mood > 0 ? <div data-mood-overlay style={{position: 'absolute', inset: 0, opacity: mood, background: 'linear-gradient(90deg, #130d2522, transparent 45%, #110b2422)'}}/> : null}
  <div style={{filter: mood === 0 ? 'none' : `saturate(${1 - .35 * mood}) brightness(${1 - .18 * mood})`}}>
    {prop('chest1','chest',374,366,52,42)}
    {prop('chest2','chest',790,62,52,42)}
    <LockedGate/>
  </div>
  {showX ? <X foot={foot} angle={angle} land={land}/> : null}
</AbsoluteFill></AbsoluteFill>;
