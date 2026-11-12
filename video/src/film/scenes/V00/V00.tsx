import {AbsoluteFill} from 'remotion';
import type {CutProps} from '../../registry';
import type {StoryTextLayout} from '../../../kit/text';
import {Reality} from './Reality';
import {Handoff, Land, Recover, SleepFall} from './Dream';
import {shotFor} from './design';
import {Evidence} from './Evidence';

export const landingText: StoryTextLayout = {char_x: {x: 244, y: 380, width: 592, tailX: 14}};
export const recoveryText: StoryTextLayout = {char_x: {x: 210, y: 400, width: 632, tailX: 14}};
export const handoffText: StoryTextLayout = {char_x: {x: 210, y: 420, width: 704, tailX: 14}};

export const V00 = ({cut, frame, durationInFrames}: CutProps) => {
  const shot = shotFor(cut.cutId), number = Number(cut.cutId.slice(-2));
  if (shot.frames !== durationInFrames) throw new Error(`V00 timing mismatch: ${cut.cutId}`);
  return <AbsoluteFill data-v00-art={cut.cutId} data-v00-frame={frame} data-v00-age={number <= 4 ? undefined : 1}>
    {number <= 10 ? <Reality cut={number} frame={frame}/> : number === 11 ? <SleepFall frame={frame}/>
      : number === 12 ? <Land frame={frame}/> : number === 13 ? <Recover frame={frame}/> : <Handoff frame={frame}/>}
    <Evidence/>
  </AbsoluteFill>;
};
