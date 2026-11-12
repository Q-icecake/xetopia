import {AbsoluteFill, interpolate} from 'remotion';
import {Gyaru} from '../../../v00/Gyaru';
import {Sprite} from '../../../shared/Comic';
import framesSource from '../../../../../game/art/runtime/gyaru-frames.json';
import {Camera} from '../../../kit/camera';
import {ChalkStroke, Dust} from '../../../kit/chalk';
import {XSprite} from '../../../kit/chars';
import {SfxWord} from '../../../kit/sfx';
import {clamp, hop} from '../../../kit/motion';
import {COLORS, TYPE} from '../../../kit/tokens';
import type {StoryTextLayout} from '../../../kit/text';
import type {CutProps} from '../../registry';

export const textLayout: StoryTextLayout = {char_x: {x: 218, y: 448, width: 700, tailX: 98}};
export const V01 = ({frame, durationInFrames}: CutProps) => {
  const returnFrame = durationInFrames - 30;
  const overlay = interpolate(frame, [returnFrame - 12, returnFrame], [1, 0], clamp);
  const opened = frame >= 17 && frame < returnFrame;
  const turn = interpolate(frame, [23, 40, 56, 70], [0, 180, 270, 360], clamp);
  const zoom = interpolate(frame, [0, 38, 68, returnFrame], [1, 1.035, 1.028, 1], clamp);
  const foot = 408 + (frame >= returnFrame ? hop(frame, returnFrame, 27, 18) : 0);
  return <AbsoluteFill data-v01-default-view={frame >= returnFrame} style={{background: COLORS.ink}}>
    <Camera frame={frame} zoom={zoom} focus={{x: 480, y: 300}}
      background={<AbsoluteFill style={{background: COLORS.ink}}/>}
      foreground={overlay > 0 ? <div style={{opacity: overlay}}><Dust frame={frame} count={44} color={COLORS.gold} opacity={.55}/></div> : null}>
      <Gyaru zoom={1} focusX={480} focusY={300} mood={0} showX={false}/>
      {opened ? <div style={{opacity: overlay}}>
        <Sprite frame={framesSource.frames['chest-open']} x={374} y={354} width={52} height={54}/>
      </div> : null}
      {overlay > 0 ? <div style={{opacity: overlay}}>
        <Sprite frame={framesSource.frames.bow} x={384} y={opened ? 341 : 360} width={30} height={23}/>
        {frame >= 20 ? <div style={{position: 'absolute', left: 365, top: 248 + hop(frame, 20, 48, 30),
          width: 70, textAlign: 'center', color: COLORS.pink, fontFamily: TYPE.font, fontWeight: 900, fontSize: 82,
          WebkitTextStroke: `3px ${COLORS.ink}`, paintOrder: 'stroke fill', transform: `rotate(${turn}deg)`}}>?</div> : null}
        <svg width={960} height={600} style={{position: 'absolute', inset: 0}}>
          <ChalkStroke d="M356 331Q328 289 351 264" frame={frame} start={30} color={COLORS.chalk}/>
          <ChalkStroke d="M349 270L351 264L344 264" frame={frame} start={42} color={COLORS.chalk}/>
        </svg>
        {frame >= 18 && frame < 48 ? <SfxWord word="퐁" frame={frame} start={18} x={446} y={315} size={44} color={COLORS.gold}/> : null}
      </div> : null}
      <XSprite x={frame >= returnFrame ? 328 + (frame - returnFrame) * 1.35 : 328}
        foot={foot} emotion="curious" showEmote={false} frame={frame} angle={frame >= returnFrame ? 0 : undefined}/>
    </Camera>
  </AbsoluteFill>;
};
