import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bubble, ComicLayout, Panel} from '../shared/Comic';
import {Gyaru} from './Gyaru';
import {v00} from './story';
import {Research, SleepFallLand} from './Research';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const Discover = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 26, 52, 76, 100, 119], [1.16, 1.16, 1.16, 1.16, 1.16, 1], clamp);
  const focusX = interpolate(frame, [0, 26, 52, 76, 100, 119], [420, 423, 426, 423, 420, 480], clamp);
  const focusY = interpolate(frame, [0, 26, 52, 76, 100, 119], [335, 330, 325, 330, 335, 300], clamp);
  const open = interpolate(frame, [18, 92], [0, 1], clamp);
  const detailOpen = interpolate(frame, [72, 92], [0, 1], clamp);
  const x = 480 + (84 - focusX) * zoom;
  const xTop = 300 + (518 - focusY) * zoom;
  const bubbleOpacity = interpolate(frame, [0, 6, 98, 104], [0, 1, 1, 0], clamp);
  return <ComicLayout>
    <Panel x={12 * (1 - open)} y={12 * (1 - open)} width={936 + 24 * open} height={576 + 24 * open}
      border={8 * (1 - open)} screenAligned>
      <Gyaru zoom={zoom} focusX={focusX} focusY={focusY}
        mood={interpolate(frame, [105, 119], [1, 0], clamp)}
        angle={interpolate(frame, [0, 7, 14, 21, 28, 119], [0, -.045, .045, -.025, 0, 0], clamp)}/>
    </Panel>
    {/* Chest 1 -> chest 2 -> exit, then the detail panel opens into the world. */}
    {detailOpen < 1 ? <Panel x={520 + 440 * detailOpen} y={24} width={416} height={252} opacity={1 - detailOpen}>
      <Gyaru zoom={2} showX={false}
        focusX={interpolate(frame, [0, 24, 50, 70, 92], [536, 536, 952, 1052, 1052], clamp)}
        focusY={interpolate(frame, [0, 24, 50, 70, 92], [464, 464, 160, 160, 160], clamp)}/>
    </Panel> : null}
    <Bubble x={x} top={xTop - 120} opacity={bubbleOpacity}>{v00.cuts[2].dialogue[0].text}</Bubble>
  </ComicLayout>;
};

// Render-only QA inputs; no additional compositions or game behavior.
export const V00Draft = ({reference = ''}: {reference?: string}) => {
  const {fps} = useVideoConfig();
  if (reference === 'background') return <Img src={staticFile('art/v00/gyaru-background-v1.png')} style={{width: 960, height: 600}}/>;
  if (reference === 'world') return <Gyaru zoom={1} focusX={480} focusY={300} mood={0}/>;
  return <AbsoluteFill style={{background: '#080b15'}}>
    <Sequence name="V00_C01" from={0} durationInFrames={4 * fps} premountFor={fps}><Research/></Sequence>
    <Sequence name="V00_C02" from={4 * fps} durationInFrames={4 * fps} premountFor={fps}><SleepFallLand/></Sequence>
    <Sequence name="V00_C03" from={8 * fps} durationInFrames={4 * fps} premountFor={fps}><Discover/></Sequence>
  </AbsoluteFill>;
};
