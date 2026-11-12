import {AbsoluteFill} from 'remotion';
import {AtlasSprite, Background, Platforms, Tint} from './art';
import {gyaruState, type GyaruState} from './state';

// The approved Gyaru.tsx presentation geometry, including its draw order and 1px tile overlap.
const platforms = [[24,558,616,25],[720,558,216,25],[470,518,72,20],[70,478,360,20],
  [70,408,866,20],[70,300,866,20],[44,258,65,20],[76,216,65,20],[140,192,574,20],[714,104,222,24]] as const;
const sprite = (key: string, name: string, x: number, y: number, width: number, height: number) =>
  <AtlasSprite key={key} atlas="gyaru" name={name} x={x} y={y} width={width} height={height}/>;
export const GyaruStage = ({state}: {state?: GyaruState}) => {
  const s = gyaruState(state);
  return <>
    <Background map="gyaru"/>
    <AbsoluteFill data-game-palette style={{background: 'rgba(36,16,54,.18)'}}/>
    {[0,1,2].map(i => sprite(`block${i}`, 'block', 714 + i * 74, 104, 75, 88))}
    <Platforms atlas="gyaru" platforms={platforms}/>
    {sprite('lift','lift',70,408,110,12)}
    {sprite('button','button',277,463,46,15)}
    {sprite('ladder','ladder',845,297,30,114)}
    {!s.chests[0] && sprite('key','key',850,519,24,38)}
    {sprite('stone','stone',450 + s.exitGroove * 222,156,42,36)}
    {!s.chests[1] && [195,300,405,510].map((x,i) => sprite(`slime${i}`,'slime',x-4,264,38,36))}
    {s.chests.map((open,i) => sprite(`chest${i}`,open?'chest-open':'chest',i?790:374,
      (i?104:408)-(open?54:42),52,open?54:42))}
    <Tint color={s.gateOpen ? '#fff1bd' : '#bd94cc'}>{sprite('gate','gate',891,49,45,55)}</Tint>
  </>;
};
