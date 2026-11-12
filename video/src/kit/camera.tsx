import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {dampedShake, linear} from './motion';
import {MOTION} from './tokens';
type Point = {x: number; y: number};
export const Camera = ({children, background, foreground, frame: supplied, zoom = 1, focus = {x: 480, y: 300},
  move}: {children: ReactNode; background?: ReactNode; foreground?: ReactNode; frame?: number;
    zoom?: number; focus?: Point; move?: {from: Point; to: Point; start: number; end: number; zoomFrom?: number; zoomTo?: number}}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  const point = move ? {x: linear(frame, move.from.x, move.to.x, move.start, move.end),
    y: linear(frame, move.from.y, move.to.y, move.start, move.end)} : focus;
  const startZoom = move?.zoomFrom ?? zoom;
  const zoomLimit = move ? Math.abs(move.end - move.start) / MOTION.fps * MOTION.zoomPerSecond : 0;
  const endZoom = move ? startZoom + Math.max(-zoomLimit, Math.min(zoomLimit, (move.zoomTo ?? zoom) - startZoom)) : zoom;
  const scale = move ? linear(frame, startZoom, endZoom, move.start, move.end) : zoom;
  return <AbsoluteFill style={{overflow: 'hidden'}}>{[
    {node: background, depth: .35}, {node: children, depth: 1}, {node: foreground, depth: 1.5},
  ].map(({node, depth}, i) => {
    const layerScale = 1 + (scale - 1) * depth;
    return <AbsoluteFill key={i} data-camera-layer={i} style={{transformOrigin: '50% 50%',
      transform: `translate(${(480 - point.x) * depth * layerScale}px, ${(300 - point.y) * depth * layerScale}px) scale(${layerScale})`}}>{node}</AbsoluteFill>;
  })}</AbsoluteFill>;
};
export const Shake = ({children, frame: supplied, start = 0, pixels = 6}: {
  children: ReactNode; frame?: number; start?: number; pixels?: number;
}) => {
  const current = useCurrentFrame(), offset = dampedShake(supplied ?? current, start, pixels);
  return <AbsoluteFill style={{transform: `translate(${offset.x}px, ${offset.y}px)`}}>{children}</AbsoluteFill>;
};
