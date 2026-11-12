import {Anchor, Books, Cast, Chalk, Frame, Furniture, Grain, Machine, Particles, Room, camera, impactLight, type MomentProps} from './common';

export const B5 = ({moment, frame}: MomentProps) => {
  const sweep = moment === 1 ? frame * 1.7 - 150 : -26, cool = impactLight(moment, frame);
  return <Frame frame={frame} color="#070707" grain={false}><defs>
    <clipPath id="b5room"><rect x="60" y="35" width="850" height="435"/></clipPath>
    <linearGradient id="b5stripes"><stop stopColor="#eeeeee" stopOpacity=".53"/><stop offset="1" stopColor="#999999" stopOpacity=".08"/></linearGradient>
    <filter id="b5soft"><feGaussianBlur stdDeviation="8"/></filter>
  </defs><g transform={camera(moment, frame)}>
    <g style={{filter: 'grayscale(1)'}}><Room edge="#515151" wall="#111111" floor="#242424"/></g>
    <g clipPath="url(#b5room)" data-blind-travel={sweep.toFixed(4)}>
      {Array.from({length: 10}, (_, i) => <path key={i} d={`M-80 ${i * 58 - 150 + sweep}L1010 ${i * 58 + 65 + sweep}v22L-80 ${i * 58 - 128 + sweep}Z`} fill="url(#b5stripes)"/>)}
    </g>
    <g style={{filter: 'grayscale(1)'}}><Furniture edge="#969696" fill="#080808"/></g>
    <Books moment={moment} frame={frame} fill="#141414" ink="#8f8f8f"/>
    <g opacity=".14" filter="url(#b5soft)" stroke="#b4b4b4" fill="none">
      {[0,1,2].map(i => <path key={i} d={`M${150 + i * 80} 463Q${100 + i * 80 + Math.sin(frame / 30 + i) * 26} 355 ${170 + i * 80} 280T${130 + i * 80} 126`} strokeWidth={9 + i * 4}/>)}</g>
    <rect width="960" height="470" fill="#4aa8ff" opacity={cool * .18}/>
    <Anchor moment={moment} frame={frame} gray/><Cast moment={moment} frame={frame}/><Chalk moment={moment} frame={frame} gray/>
    {moment === 3 && <Machine look="noir" frame={frame} cx={771} cy={168} size={180}/>}
    <Particles frame={frame} color="#dddddd" opacity={.5}/>
  </g><Grain frame={frame} color="#ffffff" opacity={.14}/></Frame>;
};
