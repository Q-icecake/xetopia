import {WideFrame, X, Blank, AI, Books, Chalk, power, fatigue, ease, type MomentProps} from './common';
export const F = ({moment,frame}:MomentProps) => {
  const p=power(moment,frame),loss=fatigue(moment,frame);
  return <WideFrame id="F" moment={moment} frame={frame}>
    <defs><filter id="F-wet"><feGaussianBlur stdDeviation={3}/></filter>
      <filter id="F-edge"><feTurbulence type="fractalNoise" baseFrequency=".018 .05" numOctaves={2} seed={11}/><feDisplacementMap in="SourceGraphic" scale={7}/></filter>
      <radialGradient id="F-bloom"><stop stopColor="#247cdb" stopOpacity={.75}/><stop offset=".7" stopColor="#6daee4" stopOpacity={.5}/><stop offset="1" stopColor="#7ab3df" stopOpacity="0"/></radialGradient>
    </defs>
    <g opacity={1-loss*.4} filter="url(#F-edge)">
      <path d="M84 391Q35 318 126 227T234 70Q388 24 543 61T847 116Q901 230 838 375Q607 464 377 446Z" fill="#d6a58d" opacity={.21}/>
      <path d="M129 360Q237 223 230 92Q439 35 747 115L816 355Q546 452 129 360" fill="#dcbfa1" opacity={.28}/>
      <path d="M101 414Q348 384 573 406T867 431L836 456Q456 470 98 440Z" fill="#989c73" opacity={.33}/>
      <path d="M190 337V113Q459 69 755 116V335" fill="none" stroke="#a78f70" strokeWidth={6} opacity={.22}/>
      {Array.from({length:18},(_,i)=><ellipse key={i} cx={103+(i*137)%760} cy={75+(i*59)%345} rx={30+i%4*19+Math.sin(frame/45+i)*3} ry={11+i%3*9} fill={i%2?'#e0ba94':'#aeb587'} opacity={.03+Math.sin(frame/49+i)*.014}/>)}
    </g>
    <ellipse cx={490} cy={240} rx={75+310*p} ry={70+210*p} fill="url(#F-bloom)" opacity={p*.87} filter="url(#F-edge)"/>
    <g opacity={1-p*.17-loss*.2}><Books id="F" moment={moment} frame={frame}/><X id="F" moment={moment} frame={frame} size={moment===0?.9:1}/></g>
    <g filter="url(#F-edge)"><Blank id="F" moment={moment} frame={frame}/></g>
    {moment===3&&<g opacity={ease(frame,0,12)} filter="url(#F-edge)"><AI id="F" frame={frame}/></g>}
    <Chalk id="F" moment={moment} frame={frame}/>
    <path d={`M152 ${452+Math.sin(frame/40)}Q428 440 784 454`} stroke="#9b9277" strokeWidth={2} opacity={.32} fill="none"/>
  </WideFrame>;
};
