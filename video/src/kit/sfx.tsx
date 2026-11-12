import {useCurrentFrame} from 'remotion';
import {COLORS, TYPE} from './tokens';
import {hop, progress} from './motion';
export const SFX_WORDS = ['탁!', '휙—!', '쨍!', '퐁', '쏙'] as const;
export type Sfx = typeof SFX_WORDS[number];
export const SfxWord = ({word, x = 0, y = 0, frame: supplied, start = 0, size = 56, color = COLORS.chalk}: {
  word: Sfx; x?: number; y?: number; frame?: number; start?: number; size?: number; color?: string;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <div data-sfx={word} style={{position: 'absolute', left: x, top: y, fontFamily: TYPE.font,
    fontSize: Math.min(TYPE.sfxMax, Math.max(TYPE.sfxMin, size)), fontWeight: 900, color,
    WebkitTextStroke: `4px ${COLORS.ink}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap',
    opacity: frame < start ? 0 : 1, transformOrigin: '50% 100%',
    transform: `translateY(${hop(frame, start, 14, 12)}px) rotate(-6deg) scale(${.8 + .2 * progress(frame, start, 4)})`}}>{word}</div>;
};
