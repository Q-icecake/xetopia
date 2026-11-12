import type {CSSProperties} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, MOTION, TYPE} from './tokens';
import {clamp} from './motion';
import {lineTiming, type StoryCut} from './story';

type TextProps = {text: string; frame?: number; characterOffset?: number; style?: CSSProperties};
// The full string participates in layout from frame zero. Hidden spans keep its line breaks stable.
const Glyphs = ({text, frame = 0, characterOffset = 0}: TextProps) => <>
  {Array.from(text).map((char, i) => <span key={i} data-glyph-index={i}
    style={{visibility: frame >= Math.ceil((i + characterOffset) * MOTION.framesPerGlyph) ? 'visible' : 'hidden'}}>{char}</span>)}
</>;
export const Subtitle = ({text, frame: supplied, characterOffset = 0, style}: TextProps) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <div data-kit-text="subtitle" style={{position: 'absolute', left: 48, right: 48, bottom: 24,
    padding: '12px 20px', background: COLORS.subtitle, color: COLORS.subtitleText,
    fontFamily: TYPE.font, fontSize: TYPE.subtitle, lineHeight: 1.4, textAlign: 'center',
    whiteSpace: 'pre-wrap', wordBreak: 'keep-all', overflowWrap: 'anywhere', ...style}}>
    <Glyphs text={text} frame={frame} characterOffset={characterOffset}/>
  </div>;
};
export type BubblePlacement = {x?: number; y?: number; width?: number; tailX?: number};
type BubbleProps = TextProps & BubblePlacement;
const SpeechBubble = ({text, frame: supplied, characterOffset = 0, x = 150, y = 402,
  width = 760, tailX = 48, style, boss = false}: BubbleProps & {boss?: boolean}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  const fill = boss ? COLORS.bossBubble : COLORS.xBubble;
  return <div data-kit-text={boss ? 'boss' : 'char_x'} style={{position: 'absolute', left: x, top: y,
    width, boxSizing: 'border-box', padding: '14px 22px', border: `3px solid ${COLORS.ink}`, borderRadius: 26,
    background: fill, color: boss ? COLORS.bossText : COLORS.ink, fontFamily: TYPE.font,
    fontWeight: 700, fontSize: TYPE.bubble, lineHeight: 1.4, whiteSpace: 'pre-wrap',
    wordBreak: 'keep-all', overflowWrap: 'anywhere', transformOrigin: `${tailX}px 100%`,
    transform: `scale(${interpolate(frame, [0, MOTION.bubbleAppear], [.84, 1], clamp)})`, ...style}}>
    <Glyphs text={text} frame={frame} characterOffset={characterOffset}/>
    <svg width={28} height={20} style={{position: 'absolute', bottom: -18, left: tailX, overflow: 'visible'}}>
      <path d="M0 0L12 17L28 0" fill={fill} stroke={COLORS.ink} strokeWidth={3}/>
    </svg>
  </div>;
};
export const XBubble = (props: BubbleProps) => <SpeechBubble {...props}/>;
export const BossBubble = (props: BubbleProps) => <SpeechBubble {...props} boss/>;
export type StoryTextLayout = {char_x?: BubblePlacement; boss?: BubblePlacement; subtitle?: CSSProperties};
export const StoryText = ({cut, frame, layout = {}}: {cut: StoryCut; frame?: number; layout?: StoryTextLayout}) => {
  const current = useCurrentFrame(), local = frame ?? current;
  return <>{lineTiming(cut).map(({line, characterOffset}, i) => {
    const props = {text: line.text, frame: local, characterOffset};
    if (line.speaker === 'narration') return <Subtitle key={i} {...props} style={{bottom: 24 + i * 85, ...layout.subtitle}}/>;
    const Component = line.speaker === 'boss' ? BossBubble : XBubble;
    return <Component key={i} {...props} y={402 + i * 82} {...layout[line.speaker]}/>;
  })}</>;
};
