import {useCurrentFrame} from 'remotion';
import {COLORS, TYPE} from './tokens';
import {unit} from './motion';

export const ChalkStick = ({x = 0, y = 0, pieces = 0, length = 110, angle = -12, frame: supplied}: {
  x?: number; y?: number; pieces?: 0 | 1 | 2 | 3 | 4; length?: number; angle?: number; frame?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <svg width={length + 8} height={26} style={{position: 'absolute', left: x, top: y, overflow: 'visible',
    transform: `rotate(${angle}deg)`, filter: `drop-shadow(0 0 ${2 + Math.sin(frame / 19)}px ${COLORS.gold})`}}>
    <rect x={3} y={4} width={length} height={16} rx={3} fill={COLORS.x} stroke={COLORS.ink} strokeWidth={3}/>
    {[COLORS.pink, COLORS.teal, COLORS.gold, COLORS.purple].slice(0, pieces).map((color, i) =>
      <rect key={color} x={length - 17 * (i + 1)} y={5} width={13} height={14} rx={2} fill={color}/>)}
    <path d={`M8 8H${Math.max(10, length - 72)}`} stroke={COLORS.chalk} opacity={.7}/>
  </svg>;
};
export const Blank = ({x = 0, y = 0, width = 74, height = 66, frame: supplied}: {
  x?: number; y?: number; width?: number; height?: number; frame?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <svg width={width + 12} height={height + 12} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <rect x={6} y={6} width={width} height={height} rx={3} fill="none" stroke={COLORS.chalk}
      strokeWidth={3} strokeDasharray="7 6" strokeDashoffset={-frame / 4}
      style={{filter: `drop-shadow(0 0 ${4 + 2 * Math.sin(frame / 15)}px ${COLORS.gold})`}}/>
  </svg>;
};
export const ProofBlock = ({x = 0, y = 0, size = 54, frame: supplied}: {
  x?: number; y?: number; size?: number; frame?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <svg width={size} height={size} style={{position: 'absolute', left: x, top: y}}>
    <rect x={2} y={2} width={size - 4} height={size - 4} fill={COLORS.aiShade} stroke={COLORS.aiLight} strokeWidth={2}/>
    <text x={size / 2} y={size * .76} textAnchor="middle" fontFamily={TYPE.font} fontSize={size * .9}
      fill={COLORS.ai} opacity={.86 + .14 * Math.sin(frame / 14)}>∎</text>
  </svg>;
};
export const Podium = ({x = 0, y = 0, width = 140, name = '', frame: supplied}: {
  x?: number; y?: number; width?: number; name?: string; frame?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <svg width={width} height={116} style={{position: 'absolute', left: x, top: y}}>
    <path d={`M5 38L${width - 20} 38L${width - 5} 24H20Z`} fill={COLORS.gold} stroke={COLORS.ink} strokeWidth={3}/>
    <path d={`M5 38H${width - 20}V112H5Z`} fill="#b89962" stroke={COLORS.ink} strokeWidth={3}/>
    <path d={`M${width - 20} 38L${width - 5} 24V95L${width - 20} 112Z`} fill="#796344" stroke={COLORS.ink} strokeWidth={3}/>
    <rect x={20} y={57} width={width - 50} height={34} fill={COLORS.xBubble} stroke={COLORS.ink} strokeWidth={2}/>
    <text x={(width - 10) / 2} y={80} textAnchor="middle" fontFamily={TYPE.font} fontSize={18} fill={COLORS.ink}>{name}</text>
    <path d={`M20 34H${width - 25}`} stroke={COLORS.chalk} opacity={.5 + .2 * Math.sin(frame / 16)}/>
  </svg>;
};
export type ThoughtKind = 'spark' | 'coin' | 'nameplate' | 'doorplate';
export const ThoughtIcons = ({kind, x = 0, y = 0, size = 58, frame: supplied, label = ''}: {
  kind: ThoughtKind; x?: number; y?: number; size?: number; frame?: number; label?: string;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  return <svg width={size} height={size} viewBox="0 0 64 64" style={{position: 'absolute', left: x,
    top: y + Math.sin(frame / 18) * 3, overflow: 'visible'}}>
    <circle cx={31} cy={27} r={26} fill={COLORS.boardLight} stroke={COLORS.chalk} strokeWidth={2}/>
    <circle cx={13} cy={57} r={4} fill={COLORS.chalk}/><circle cx={6} cy={64} r={2} fill={COLORS.chalk}/>
    {kind === 'spark' ? <text x={31} y={43} textAnchor="middle" fill={COLORS.x} fontSize={42} fontWeight={900}>!</text>
      : kind === 'coin' ? <><circle cx={31} cy={27} r={16} fill={COLORS.x} stroke={COLORS.ink} strokeWidth={3}/><circle cx={31} cy={27} r={10} fill="none" stroke={COLORS.gold} strokeWidth={3}/></>
      : <><path d={kind === 'doorplate' ? 'M14 17H48V43H14ZM21 17L31 7L42 17' : 'M12 18H50V40H12Z'} fill={COLORS.gold} stroke={COLORS.ink} strokeWidth={2}/>
        {label ? <text x={31} y={34} textAnchor="middle" fontFamily={TYPE.font} fontSize={18} fill={COLORS.ink}>{label}</text>
          : <path d="M20 26H41M20 32H35" stroke={COLORS.ink} strokeWidth={2}/>}</>}
  </svg>;
};
export type RingCell = {brightness: number; showLabel: boolean; label?: string};
export const RingMap = ({cells, x = 0, y = 0, size = 210, frame: supplied}: {
  cells: readonly [RingCell, RingCell, RingCell, RingCell]; x?: number; y?: number; size?: number; frame?: number;
}) => {
  const current = useCurrentFrame(), frame = supplied ?? current;
  const colors = [COLORS.pink, COLORS.ai, COLORS.teal, COLORS.gold];
  return <svg data-ring-map width={size} height={size} viewBox="-130 -130 260 260"
    style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    {cells.map((cell, i) => {
      const a = -Math.PI / 2 + i * Math.PI / 2 + .06, b = a + Math.PI / 2 - .12;
      const point = (r: number, t: number) => `${Math.cos(t) * r} ${Math.sin(t) * r}`;
      const d = `M${point(96, a)}A96 96 0 0 1 ${point(96, b)}L${point(53, b)}A53 53 0 0 0 ${point(53, a)}Z`;
      const mid = (a + b) / 2;
      return <g key={i}><path d={d} fill={COLORS.ink} stroke={COLORS.chalk} strokeWidth={1}/>
        <path d={d} fill={colors[i]} opacity={unit(cell.brightness) * (.93 + .07 * Math.sin(frame / 25 + i))}/>
        {i === 1 ? <text x={Math.cos(mid) * 74} y={Math.sin(mid) * 74 + 8} textAnchor="middle"
          fontSize={27} fill={COLORS.aiLight}>∎</text> : null}
        {cell.showLabel ? <text x={Math.cos(mid) * 118} y={Math.sin(mid) * 118 + 5}
          textAnchor="middle" fontFamily={TYPE.font} fontSize={18} fill={COLORS.chalk}>{cell.label}</text> : null}
      </g>;
    })}
    <circle cx={Math.cos(frame / 40) * 103} cy={Math.sin(frame / 40) * 103} r={3} fill={COLORS.gold}/>
  </svg>;
};
