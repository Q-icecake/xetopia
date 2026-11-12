import {Anchor, Books, Cast, Chalk, Frame, Machine, Particles, Room, ageFor, camera, ease, impactLight, type MomentProps} from './common';

export const B6 = ({moment, frame}: MomentProps) => {
  const age = ageFor(moment, frame), cool = impactLight(moment, frame);
  const strength = (1 - age * .62) * (moment === 4 ? 1 - ease(frame, 76, 103) : 1);
  const radius = 315 - age * 134, breath = .94 + Math.sin(frame / 23) * .04;
  return <Frame frame={frame} color="#08090c"><defs>
    <radialGradient id="b6self"><stop stopColor="#f6cf3a" stopOpacity=".42"/><stop offset=".38" stopColor="#dbb248" stopOpacity=".16"/><stop offset="1" stopColor="#ce9c38" stopOpacity="0"/></radialGradient>
    <radialGradient id="b6cold"><stop stopColor="#4aa8ff" stopOpacity=".72"/><stop offset="1" stopColor="#4aa8ff" stopOpacity="0"/></radialGradient>
    <filter id="b6blur"><feGaussianBlur stdDeviation="5"/></filter>
  </defs><g transform={camera(moment, frame)}>
    <g opacity={.3 + strength * .4}><Room edge="#302e25" wall="#0c0d10" floor="#0e0e10"/></g>
    <ellipse data-light-radius={radius.toFixed(4)} cx={moment === 0 ? 397 : 384} cy="389" rx={radius} ry={radius * .8} fill="url(#b6self)" opacity={strength * breath}/>
    <ellipse cx="760" cy="200" rx="650" ry="460" fill="url(#b6cold)" opacity={cool}/>
    <Books moment={moment} frame={frame} ink="#746442" fill="#12120f" opacity={.15 + strength * .8}/>
    <Anchor moment={moment} frame={frame} opacity={moment >= 3 ? 1 : .45 + strength * .45}/>
    <g filter="url(#b6blur)" opacity={strength * .6} fill="#e9ca77">
      {Array.from({length: 15}, (_, i) => <circle key={i} cx={210 + (i * 47 + frame * .35) % 410} cy={140 + (i * 31 + frame * .19) % 320} r={3 + i % 5 * 1.5} opacity={.12 + i % 3 * .07}/>)}</g>
    <Cast moment={moment} frame={frame} kind="glow" strength={strength}/>
    <g style={strength > 0 ? {filter: `drop-shadow(0 0 ${3 + strength * 7}px #f6cf3a)`} : undefined}><Chalk moment={moment} frame={frame} opacity={.35 + strength * .65}/></g>
    {moment === 3 && <Machine look="noir" frame={frame} cx={771} cy={168} size={180}/>}
    <Particles frame={frame} color={moment >= 3 ? '#89b6d9' : '#d6bb7c'} opacity={moment >= 3 ? .32 : .2 + strength * .32}/>
  </g></Frame>;
};
