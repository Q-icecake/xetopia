import {Anchor, Books, Cast, Chalk, Frame, Furniture, Machine, Particles, Room, camera, ease, impactLight, type MomentProps} from './common';

export const B1 = ({moment, frame}: MomentProps) => {
  const cool = impactLight(moment, frame), dim = moment === 4 ? 1 - ease(frame, 76, 103) * .48 : 1;
  // Four soft lamp dips; never full-frame flashes. New books appear between dips.
  const flicker = moment === 1 ? 1 - .32 * Math.pow(Math.max(0, Math.cos((frame - 6) / 25 * Math.PI * 2)), 8) : .94 + Math.sin(frame / 19) * .035;
  return <Frame frame={frame}><defs>
    <linearGradient id="b1cone" x1="0" x2="0" y2="1"><stop stopColor="#efb96e" stopOpacity={.34}/><stop offset="1" stopColor="#c4934e" stopOpacity={.05}/></linearGradient>
    <radialGradient id="b1pool"><stop stopColor="#d9aa64" stopOpacity={.25}/><stop offset="1" stopColor="#c19154" stopOpacity="0"/></radialGradient>
    <linearGradient id="b1cold"><stop stopColor="#4aa8ff" stopOpacity=".04"/><stop offset="1" stopColor="#4aa8ff" stopOpacity=".4"/></linearGradient>
    <clipPath id="b1lit"><path d="M469 77L202 461H754L497 77Z"/></clipPath>
  </defs><g transform={camera(moment, frame)}>
    <Room edge="#51422f"/><Furniture edge="#6f5637"/>
    <g opacity={dim * flicker} data-lamp-strength={(dim * flicker).toFixed(4)}>
      <path d="M469 77L202 461H754L497 77Z" fill="url(#b1cone)"/>
      <ellipse cx="478" cy="443" rx="285" ry="47" fill="url(#b1pool)"/>
      <path d="M483 0V57M451 78L471 55H494L513 78Z" stroke="#8f734f" strokeWidth="2" fill="#17120c"/>
      <path d="M455 79H510" stroke="#f4cc8e" strokeWidth="3"/>
    </g>
    <rect width="960" height="470" fill="url(#b1cold)" opacity={cool}/>
    <Anchor moment={moment} frame={frame}/><Books moment={moment} frame={frame} mode="lamp"/>
    <Cast moment={moment} frame={frame}/><Chalk moment={moment} frame={frame}/>
    {moment === 3 && <Machine look="noir" frame={frame} cx={771} cy={168} size={180}/>}
    <Particles frame={frame} clip="url(#b1lit)" opacity={.55 * dim}/>
  </g>
  <g style={{filter: `blur(${4 + ease(frame, 20, 100) * 3}px)`}} fill="#030403" stroke="#453923" strokeWidth="2" opacity=".65">
    <path d="M-35 360L112 339L132 470H-35ZM893 385L977 367V470H874Z"/>
  </g></Frame>;
};
