import {interpolate} from 'remotion';
import {MOTION} from './tokens';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const unit = (v: number) => Math.max(0, Math.min(1, v));
export const progress = (frame: number, start: number, duration: number) =>
  interpolate(frame, [start, start + Math.max(1, duration)], [0, 1], clamp);
export const hop = (frame: number, start = 0, duration = 24, height = 24) => {
  const p = progress(frame, start, duration);
  return -4 * height * p * (1 - p);
};
export const landing = (frame: number, at = 24) =>
  interpolate(frame, [at - 1, at, at + 3, at + 8], [0, 1, .6, 0], clamp);
export const breathing = (frame: number, period = 90, amount = .01) =>
  1 + Math.sin(frame * Math.PI * 2 / period) * amount;
export const linear = (frame: number, from: number, to: number, start: number, end: number) =>
  interpolate(frame, [start, end], [from, to], clamp);
export const dampedShake = (frame: number, start = 0, pixels: number = MOTION.shakePixels) => {
  const t = frame - start;
  if (t < 0 || t >= MOTION.shakeFrames) return {x: 0, y: 0};
  const strength = Math.min(MOTION.shakePixels, Math.max(0, pixels)) * (1 - t / MOTION.shakeFrames);
  return {x: Math.sin(t * 2.7) * strength, y: Math.cos(t * 3.1) * strength * .5};
};
