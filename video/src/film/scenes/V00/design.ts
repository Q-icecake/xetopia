import shots from '../../../../../docs/design/shots-v4.json';
import {interpolate} from 'remotion';
import {clamp} from '../../../kit/motion';
import {SFX_WORDS} from '../../../kit/sfx';

export const v00Shots = shots.cuts.filter(c => c.sceneId === 'V00');
export const shotFor = (id: string) => {
  const shot = v00Shots.find(c => c.cutId === id);
  if (!shot) throw new Error(`Unknown V00 shot ${id}`);
  return shot;
};
export const mix = (f: number, a: number, b: number, x = 0, y = 1) => interpolate(f, [a, b], [x, y], clamp);
export const keys = (f: number, times: number[], values: number[]) => interpolate(f, times, values, clamp);
export const ageAt = (cut: number, f: number) => cut <= 2 ? 0 : cut === 3 ? mix(f, 0, 149, 0, .6)
  : cut === 4 ? mix(f, 0, 149, .6, .85) : 1;
// World anchor: all reality cameras pivot here. The inset is a clearly bordered detail, never a second X.
export const BLANK = {x: 441, y: 174, width: 66, height: 66, cx: 480, cy: 213} as const;
export const sfxFor = (id: string) => SFX_WORDS.find(word => shotFor(id).beats.includes(word));
export const aiPosition = (cut: number, f: number) => {
  if (cut === 6) return f < 35 ? {x: mix(f, 20, 35, 1100, 817), y: 135}
    : {x: 817, y: mix(f, 35, 120, 135, 354)};
  if (cut === 7) return {x: 817 + f * .18, y: 354 - f * 1.2};
  return {x: 841.3 + f * 19, y: 192 - f * 18};
};
export const pointOnArc = (f: number, start: number, end: number, from: readonly number[], to: readonly number[], lift: number) => {
  const t = mix(f, start, end);
  return {x: from[0] + (to[0] - from[0]) * t, y: from[1] + (to[1] - from[1]) * t - 4 * lift * t * (1 - t)};
};
