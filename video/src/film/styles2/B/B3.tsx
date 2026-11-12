import {Anchor, Books, Cast, Chalk, Frame, Furniture, Machine, Particles, ageFor, camera, ease, impactLight, type MomentProps} from './common';

export const B3 = ({moment, frame}: MomentProps) => {
  const age = ageFor(moment, frame), cool = impactLight(moment, frame), shadow = moment === 3 ? 1 - ease(frame, 88, 104) : moment === 4 ? 0 : 1;
  return <Frame frame={frame} color="#090807"><defs>
    <radialGradient id="b3wall" cx="50%" cy="42%" r="68%"><stop stopColor="#c7aa77"/><stop offset=".62" stopColor="#8f7249"/><stop offset="1" stopColor="#211c14"/></radialGradient>
    <linearGradient id="b3erase"><stop stopColor="#4aa8ff" stopOpacity="0"/><stop offset="1" stopColor="#4aa8ff" stopOpacity=".65"/></linearGradient>
  </defs><g transform={camera(moment, frame)}>
    <path d="M72 35H889V400H72Z" fill="url(#b3wall)"/>
    <path d="M0 402H960V470H0Z" fill="#090807"/>
    <path d="M72 35H889V400H72Z" fill="none" stroke="#403526" strokeWidth="5"/>
    <g data-cast-shadow data-shadow-opacity={shadow.toFixed(4)} opacity={shadow * .87} fill="#080807">
      <g transform={`translate(327 375) skewX(${-7 - age * 14}) scale(${2 + age * .35} ${2.75 + age * .4}) translate(0 -45)`}>
        <rect x="-10" y="-52" width="20" height="104" transform="rotate(-41)"/>
        <rect x="-10" y="-52" width="20" height="104" transform={`rotate(${41 + age * 4})`}/>
      </g>
    </g>
    {moment > 0 && <g fill="#0b0907" opacity=".8" transform="translate(60 -2) skewX(-9)">
      {Array.from({length: 13}, (_, i) => <rect key={i} x={607 + Math.sin(i * 7) * 7} y={390 - i * 22} width={140} height={20} opacity={moment === 1 ? ease(frame, i * 7, i * 7 + 14) : 1}/>)}</g>}
    <path d="M897 66L197 400H897Z" fill="url(#b3erase)" opacity={cool}/>
    <rect x="72" y="35" width="817" height="365" fill="#4aa8ff" opacity={cool * .22}/>
    <Furniture window={false} edge="#332c20" fill="#050505"/>
    <Anchor moment={moment} frame={frame}/><Books moment={moment} frame={frame} fill="#030303" ink="#332d21"/>
    <Cast moment={moment} frame={frame} kind="shadow"/><Chalk moment={moment} frame={frame}/>
    {moment === 3 && <Machine look="noir" frame={frame} cx={771} cy={168} size={180}/>}
    <Particles frame={frame} color="#e6ce9e" opacity={.18}/>
    <path d="M0 440L108 398V470H0ZM860 470V427L960 402V470Z" fill="#030303"/>
  </g></Frame>;
};
