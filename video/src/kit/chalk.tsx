import {useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {COLORS, TYPE} from './tokens';
import {progress, unit} from './motion';

export const Dust = ({frame: supplied, count = 32, width = 960, height = 600, color = COLORS.chalk,
  opacity = .35}: {frame?: number; count?: number; width?: number; height?: number; color?: string; opacity?: number}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <svg width={width} height={height} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {Array.from({length: count}, (_, i) => <circle key={i}
      cx={((i * 137.31 + frame * (.28 + i % 5 * .07)) % width + width) % width}
      cy={((i * 71.67 - frame * (.19 + i % 4 * .06)) % height + height) % height}
      r={1 + i % 3 * .6} fill={color} opacity={opacity * (.65 + .35 * Math.sin(frame / 19 + i))}/>)}</svg>;
};
export const ChalkStroke = ({d, frame: supplied, start = 0, duration = 16, progress: suppliedProgress,
  color = COLORS.chalk, width = 3, dashed = false}: {d: string; frame?: number; start?: number;
  duration?: number; progress?: number; color?: string; width?: number; dashed?: boolean}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  const p = unit(suppliedProgress ?? progress(frame, start, Math.min(20, Math.max(12, duration))));
  const ref = useRef<SVGPathElement>(null);
  const [tip, setTip] = useState({x: 0, y: 0});
  const [handle] = useState(() => delayRender('Chalk path geometry'));
  useLayoutEffect(() => {
    if (ref.current) {
      const point = ref.current.getPointAtLength(ref.current.getTotalLength() * p);
      setTip({x: point.x, y: point.y});
    }
    continueRender(handle);
  }, [d, p, handle]);
  return <g data-chalk-stroke>
    <path ref={ref} d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
      strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p}/>
    {dashed && p < 1 ? <path d={d} fill="none" stroke={color} strokeWidth={width / 2} strokeDasharray="4 9" opacity={.2}/> : null}
    {p > 0 && p < 1 ? Array.from({length: 7}, (_, i) => {
      const t = (frame + i * 3) % 18;
      return <circle key={i} cx={tip.x + Math.sin(i * 2.4) * t * .45} cy={tip.y + t * .8}
        r={1 + i % 2} fill={color} opacity={(1 - t / 18) * .7}/>;
    }) : null}
  </g>;
};
export const ChalkLabel = ({text, x = 0, y = 0, size = 20, color = COLORS.chalk, frame: supplied,
  start = 0}: {text: string; x?: number; y?: number; size?: number; color?: string; frame?: number; start?: number}) => {
  const current = useCurrentFrame(), p = progress(supplied ?? current, start, 16);
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: TYPE.font,
    fontSize: Math.min(TYPE.labelMax, Math.max(TYPE.labelMin, size)), color, whiteSpace: 'pre-wrap',
    clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, textShadow: `0 0 1px ${color}`}}>{text}</div>;
};
export const ChalkBoard = ({children, x = 0, y = 0, width = 360, height = 220, frame: supplied, start = 0}: {
  children?: ReactNode; x?: number; y?: number; width?: number; height?: number; frame?: number; start?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <div style={{position: 'absolute', left: x, top: y, width, height, overflow: 'hidden',
    background: COLORS.boardLight, opacity: progress(frame, start, 12)}}>
    <svg width={width} height={height} style={{position: 'absolute'}}>
      <ChalkStroke d={`M8 8H${width - 8}V${height - 8}H8Z`} frame={frame} start={start}/>
    </svg>{children}<Dust frame={frame} width={width} height={height} count={12}/>
  </div>;
};
export const ChalkPath = ({d, frame: supplied, start = 0, duration = 20, width = 960, height = 600}: {
  d: string; frame?: number; start?: number; duration?: number; width?: number; height?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <AbsoluteFill><svg width={width} height={height}>
    <ChalkStroke d={d} frame={frame} start={start} duration={duration} color={COLORS.x} width={4} dashed/>
  </svg></AbsoluteFill>;
};
