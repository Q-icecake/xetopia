import {useLayoutEffect, useRef, useState, type CSSProperties} from 'react';
import {AbsoluteFill, Composition, Sequence, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import story from '../story/story-v4.json';
import {X, font} from '../shared/Comic';
import {FRAMES_PER_CHARACTER, TYPE_DELAY, makeTimeline, type StoryCut, type StoryScene} from './timeline.mjs';

const scenes: StoryScene[] = story.scenes;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const background = (sceneId: string) => {
  const n = Number(sceneId.slice(1));
  return n === 0 ? '#202a39' : n <= 4 ? '#46323e' : n <= 9 ? '#233e40' : n <= 14 ? '#304456' : n <= 19 ? '#3b3049' : n <= 21 ? '#2e233d' : '#373a3e';
};

// Fit the complete string before revealing glyphs so line breaks never move.
const FitText = ({text, visible = Infinity, style}: {text: string; visible?: number; style: CSSProperties}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [handle] = useState(() => delayRender('Fit JSON text'));
  useLayoutEffect(() => {
    const el = ref.current;
    // Metadata collection mounts compositions in zero-size containers.
    if (el && el.clientWidth > 0 && el.clientHeight > 0) {
      let size = Number(style.fontSize ?? 30);
      while ((el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth) && size > 12) {
        size -= 1;
        el.style.fontSize = `${size}px`;
      }
      if (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth) throw new Error('JSON text exceeds its fitted box');
      el.dataset.fittedSize = String(size);
    }
    continueRender(handle);
  }, [handle, text, style.fontSize]);
  return <div ref={ref} data-fitted-text style={{lineHeight: 1.4, overflowWrap: 'anywhere', wordBreak: 'keep-all', whiteSpace: 'pre-wrap', ...style}}>
    {Array.from(text).map((char, index) => <span key={index} style={{visibility: index < visible ? 'visible' : 'hidden'}}>{char}</span>)}
  </div>;
};

const Cut = ({scene, cut, sceneOffset}: {scene: StoryScene; cut: StoryCut; sceneOffset: number}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let offset = 0;
  return <AbsoluteFill style={{backgroundColor: background(scene.sceneId), color: '#f1f2f5', fontFamily: font}}>
    <div style={{position: 'absolute', left: 32, top: 24, width: 710, fontSize: 17, lineHeight: 1.45}}>
      {scene.sceneId} · {cut.cutId} · {scene.gameTransition} · {(cut.frames / fps).toFixed(1)}초
    </div>
    {scene.firstViewRequired ? <div style={{position: 'absolute', right: 28, top: 22, padding: '6px 12px', border: '1px solid #b4a887', borderRadius: 5, fontSize: 17, color: '#f1dca7'}}>첫 시청 필수</div> : null}
    <div style={{position: 'absolute', left: 42, right: 42, top: 102, height: cut.lines.length ? 246 : 410, border: '2px dashed #9ba4b0', backgroundColor: '#30353d', borderRadius: 8, boxSizing: 'border-box', padding: 26, display: 'flex', alignItems: 'center'}}>
      <FitText text={cut.visualAction} style={{fontSize: 30, textAlign: 'center', width: '100%', height: '100%'}} />
    </div>
    {cut.lines.map((line, index) => {
      const chars = Array.from(line.text).length;
      const visible = Math.max(0, Math.min(chars, Math.floor((frame - TYPE_DELAY) / FRAMES_PER_CHARACTER) + 1 - offset));
      offset += chars;
      const boss = line.speaker === 'boss';
      const bubble = line.speaker !== 'narration';
      return <div key={index}>
        {line.speaker === 'char_x' ? <X x={78} foot={509} size={1.7} /> : null}
        {boss ? <div style={{position: 'absolute', left: 42, top: 435, width: 72, height: 72, borderRadius: 12, background: '#9170ad', border: '3px solid #c6afd6'}} /> : null}
        <div style={{position: 'absolute', left: bubble ? 150 : 42, right: 42, top: 390 + index * 74, height: 142, boxSizing: 'border-box', padding: '18px 24px', border: bubble ? `3px solid ${boss ? '#c6afd6' : '#b7a674'}` : undefined, borderRadius: bubble ? 24 : 4, background: bubble ? boss ? '#534163' : '#fff4d7' : '#141922', color: bubble && !boss ? '#32283b' : '#f2eff8'}}>
          <FitText text={line.text} visible={visible} style={{fontSize: 28, fontWeight: bubble ? 700 : 400, height: '100%', textAlign: bubble ? 'left' : 'center'}} />
          {bubble ? <svg width="28" height="24" style={{position: 'absolute', left: -26, bottom: 24}}><path d="M28 0 L2 18 L28 22" fill={boss ? '#534163' : '#fff4d7'} stroke={boss ? '#c6afd6' : '#b7a674'} strokeWidth="3" /></svg> : null}
        </div>
      </div>;
    })}
    <div style={{position: 'absolute', left: 32, right: 32, bottom: 28, height: 9, backgroundColor: '#111722'}}>
      <div style={{height: '100%', backgroundColor: '#a6b8c8', width: `${interpolate(sceneOffset + frame + 1, [0, scene.frames], [0, 100], clamp)}%`}} />
    </div>
    <div style={{position: 'absolute', left: 32, right: 32, bottom: 12, height: 6, backgroundColor: '#111722'}}>
      <div style={{height: '100%', backgroundColor: '#e1c66e', width: `${interpolate(frame + 1, [0, cut.frames], [0, 100], clamp)}%`}} />
    </div>
  </AbsoluteFill>;
};

export const Animatic = ({sceneIds}: {sceneIds: string[]}) => {
  const {fps} = useVideoConfig();
  let cursor = 0;
  return <AbsoluteFill>{scenes.filter(scene => sceneIds.includes(scene.sceneId)).flatMap(scene => {
    let sceneOffset = 0;
    return scene.cuts.map(cut => {
      const from = cursor;
      const offset = sceneOffset;
      cursor += cut.frames;
      sceneOffset += cut.frames;
      return <Sequence key={cut.cutId} name={cut.cutId} from={from} durationInFrames={cut.frames} premountFor={fps}>
        <Cut scene={scene} cut={cut} sceneOffset={offset} />
      </Sequence>;
    });
  })}</AbsoluteFill>;
};

export const AnimaticCompositions = () => <>
  <Composition id="A4-ALL" component={Animatic} durationInFrames={makeTimeline(story).at(-1)!.endFrame + 1} fps={story.fps} width={960} height={600} defaultProps={{sceneIds: scenes.map(scene => scene.sceneId)}} />
  {scenes.map(scene => <Composition key={scene.sceneId} id={`A4-${scene.sceneId}`} component={Animatic} durationInFrames={scene.frames} fps={story.fps} width={960} height={600} defaultProps={{sceneIds: [scene.sceneId]}} />)}
</>;
