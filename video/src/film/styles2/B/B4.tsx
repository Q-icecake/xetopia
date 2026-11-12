import {Anchor, Books, Cast, Chalk, Frame, Furniture, Machine, Particles, camera, ease, impactLight, type MomentProps} from './common';

export const B4 = ({moment, frame}: MomentProps) => {
  const cool = impactLight(moment, frame), angle = moment === 1 ? -16 + frame / 134 * 34 : 7;
  const warm = moment === 4 ? 1 - ease(frame, 76, 104) * .5 : 1;
  return <Frame frame={frame} color="#151009"><defs>
    <radialGradient id="b4light"><stop stopColor="#caa05d" stopOpacity=".5"/><stop offset=".45" stopColor="#aa8148" stopOpacity=".26"/><stop offset="1" stopColor="#70502b" stopOpacity="0"/></radialGradient>
    <radialGradient id="b4vignette"><stop offset=".35" stopColor="#0b0805" stopOpacity="0"/><stop offset="1" stopColor="#070503" stopOpacity=".9"/></radialGradient>
  </defs><g transform={camera(moment, frame)}>
    <path d="M70 32H887V402L960 470H0L70 402Z" fill="#2d2418"/>
    <path d="M174 88Q491 76 775 93L765 318Q480 310 180 322Z" fill="#1a1810" stroke="#7f6239" strokeWidth="5"/>
    <g opacity={warm} transform={`rotate(${angle} 50 210)`} data-light-angle={angle.toFixed(4)}><ellipse cx="260" cy="210" rx="650" ry="195" fill="url(#b4light)"/></g>
    <g strokeLinecap="round">
      {Array.from({length: 135}, (_, i) => {
        const x = (i * 137) % 1020 - 30, y = 38 + (i * 67) % 420;
        return <path key={i} d={`M${x} ${y}q${36 + i % 29} ${-8 + i % 17} ${63 + i % 63} ${i % 11 - 5}`} stroke={['#b99556','#68502e','#e0b66b','#342417'][i % 4]} strokeWidth={3 + i % 9} opacity={.045 + i % 4 * .018}/>;
      })}
    </g>
    <Furniture window={false} fill="#17110b" edge="#765732"/>
    <Books moment={moment} frame={frame} mode="paint" fill="#2a2014" ink="#a38b58"/>
    <g data-blue-paint opacity={cool} strokeLinecap="round">
      {Array.from({length: 24}, (_, i) => <path key={i} d={`M${1040 - cool * (300 + i % 6 * 74)} ${45 + i * 17}Q720 ${14 + i * 17} 1010 ${65 + i * 17}`} stroke={i % 2 ? '#4aa8ff' : '#1f5fd1'} strokeWidth={17 + i % 6} opacity={.16 + i % 3 * .08}/>)}</g>
    <Anchor moment={moment} frame={frame}/><Cast moment={moment} frame={frame} kind="paint"/><Chalk moment={moment} frame={frame}/>
    {moment === 3 && <Machine look="noir" frame={frame} cx={771} cy={168} size={180}/>}
    <Particles frame={frame} opacity={.38}/>
    <rect width="960" height="470" fill="url(#b4vignette)"/>
  </g></Frame>;
};
