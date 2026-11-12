import {Anchor, Books, Cast, Chalk, Frame, Furniture, Machine, Particles, Room, camera, ease, impactLight, type MomentProps} from './common';

export const B2 = ({moment, frame}: MomentProps) => {
  const cool = impactLight(moment, frame), travel = moment === 1 ? -140 + frame * 2.45 : 65;
  const daylight = moment === 1 ? .27 + .48 * (1 + Math.cos(frame / 134 * Math.PI * 2)) / 2 : .48;
  const flash = moment === 3 ? Math.max(0, 1 - Math.abs(frame - 89) / 7) : 0;
  return <Frame frame={frame} color="#0b0c0d"><defs>
    <linearGradient id="b2moon"><stop stopColor="#b3b7ba" stopOpacity={daylight}/><stop offset="1" stopColor="#9fa4a7" stopOpacity=".08"/></linearGradient>
    <radialGradient id="b2warm"><stop stopColor="#e7aa50" stopOpacity=".32"/><stop offset="1" stopColor="#e7aa50" stopOpacity="0"/></radialGradient>
    <clipPath id="b2lamp"><ellipse cx="379" cy="393" rx="88" ry="108"/></clipPath>
    <clipPath id="b2beam"><path d={`M102 140L242 140L${670 + travel} 465H${160 + travel}Z`}/></clipPath>
  </defs><g transform={camera(moment, frame)}>
    <Room edge="#45484a" wall="#111315" floor="#202326"/>
    <path d="M101 87H243V269H101Z" fill={moment === 3 ? '#4aa8ff' : '#a4a8aa'} opacity={.16 + flash * .4}/>
    <g data-moon-travel={travel.toFixed(3)} data-daylight={daylight.toFixed(4)}>
      <path d={`M102 140L242 140L${670 + travel} 465H${160 + travel}Z`} fill="url(#b2moon)"/>
      <path d={`M102 140L242 140L${670 + travel} 465H${160 + travel}Z`} fill="#4aa8ff" opacity={cool * .52}/>
      <g stroke="#080a0c" fill="none"><path d={`M172 142L${416 + travel} 465`} strokeWidth="13"/><path d={`M126 260L${386 + travel * .4} 260M139 338L${505 + travel * .67} 338`} strokeWidth="9"/></g>
    </g>
    <path d="M98 84H246V272H98ZM171 85V271M98 177H245" stroke="#62686a" fill="none" strokeWidth="4"/>
    <Furniture window={false} fill="#080a0b" edge="#646362"/>
    <ellipse cx="369" cy="395" rx="126" ry="94" fill="url(#b2warm)" opacity={moment === 4 ? .4 : 1}/>
    <path d="M320 387V345M302 387H339M307 344L318 327H331L341 344Z" fill="#b58244" stroke="#ce9e59" strokeWidth="2"/>
    <Anchor moment={moment} frame={frame} gray/>
    <Books moment={moment} frame={frame} ink="#6b6b65" fill="#191b1c"/>
    <g clipPath="url(#b2lamp)"><Cast moment={moment} frame={frame}/>{moment < 4 && <Chalk moment={moment} frame={frame}/>}</g>
    {moment === 4 && <Chalk moment={moment} frame={frame} gray/>}
    <rect width="960" height="470" fill="#4aa8ff" opacity={cool * .07}/>
    {moment === 3 && <Machine look="noir" frame={frame} cx={771} cy={168} size={180}/>}
    <Particles frame={frame} color={cool ? '#9ecaf1' : '#c5c6c2'} clip="url(#b2beam)" opacity={.52}/>
  </g></Frame>;
};
