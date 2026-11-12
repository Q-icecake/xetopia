import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Camera} from '../camera';
import {Mood} from './art';
import {GyaruStage} from './GyaruStage';
import {IslandStage, IceStage} from './TerraceStage';
import {HorrorStage} from './HorrorStage';
import {BossStage} from './BossStage';
import {stageCamera, type StageSelection, type StageCamera} from './state';

export type {StageCamera} from './state';
export type StageProps = StageSelection & {camera?: StageCamera; mood?: number; frame?: number; children?: ReactNode};
/** Environment only. Children belong to the caller and share the world camera. No player or simulation is created here. */
export const Stage = (props: StageProps) => {
  const current = useCurrentFrame(), {fps} = useVideoConfig();
  const frame = props.frame ?? current, mood = Math.max(0,Math.min(1,props.mood ?? 0));
  const {zoom,focus} = stageCamera(props.camera);
  if (![frame,mood,zoom,focus.x,focus.y].every(Number.isFinite) || zoom <= 0) throw Error('Invalid stage camera/frame/mood');
  let environment: ReactNode;
  switch (props.map) {
    case 'gyaru': environment=<GyaruStage state={props.state}/>; break;
    case 'island': environment=<IslandStage state={props.state} frame={frame} fps={fps}/>; break;
    case 'ice': environment=<IceStage state={props.state} frame={frame} fps={fps}/>; break;
    case 'horror': environment=<HorrorStage state={props.state} frame={frame} fps={fps}/>; break;
    case 'boss': environment=<BossStage state={props.state} frame={frame} fps={fps}/>; break;
  }
  return <AbsoluteFill data-stage={props.map} style={{overflow:'hidden'}}>
    <Camera zoom={zoom} focus={focus} frame={frame}>
      <Mood value={mood}>{environment}</Mood>
      {props.children}
    </Camera>
  </AbsoluteFill>;
};
