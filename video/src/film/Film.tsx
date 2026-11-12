import {AbsoluteFill, Freeze, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Animatic} from '../animatic/Animatic';
import {TYPE_DELAY} from '../animatic/timeline.mjs';
import {getScene, type StoryCut, type StoryScene} from '../kit/story';
import {StoryText} from '../kit/text';
import {registry} from './registry';
import {FrameEvidence} from './FrameEvidence';

const FilmCut = ({scene, cut, offset}: {scene: StoryScene; cut: StoryCut; offset: number}) => {
  const frame = useCurrentFrame(), entry = registry[cut.cutId];
  if (entry) {
    const Drawing = entry.component;
    return <AbsoluteFill data-film-cut={cut.cutId} data-film-mode="art">
      <Drawing cut={cut} frame={frame} durationInFrames={cut.frames}/>
      <StoryText cut={cut} frame={frame} layout={entry.textLayout}/>
    </AbsoluteFill>;
  }
  // Cut is private in the preserved Animatic module. Select its frame through its public scene API.
  // Advance the inherited six-frame text delay, clamping at THIS cut's end to prevent a premature next cut.
  return <AbsoluteFill data-film-cut={cut.cutId} data-film-mode="animatic">
    <Freeze frame={offset + Math.min(cut.frames - 1, Math.max(0, frame + TYPE_DELAY))}>
      <Animatic sceneIds={[scene.sceneId]}/>
    </Freeze>
  </AbsoluteFill>;
};
export const Film = ({sceneIds}: {sceneIds: string[]}) => {
  const {fps} = useVideoConfig();
  let cursor = 0;
  return <AbsoluteFill data-film-root>{sceneIds.flatMap(id => {
    const scene = getScene(id);
    let offset = 0;
    return scene.cuts.map(cut => {
      const from = cursor, local = offset;
      cursor += cut.frames; offset += cut.frames;
      return <Sequence key={`${from}-${cut.cutId}`} name={cut.cutId} from={from}
        durationInFrames={cut.frames} premountFor={fps}>
        <FilmCut scene={scene} cut={cut} offset={local}/>
      </Sequence>;
    });
  })}<FrameEvidence/></AbsoluteFill>;
};
