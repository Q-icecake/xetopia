import {WideFrame,X,Blank,AI,Books,Chalk,power,fatigue,quant,type MomentProps} from './common';
export const G=({moment,frame:raw}:MomentProps)=>{
  const frame=quant(raw),p=power(moment,frame),loss=fatigue(moment,frame),shift=(frame/4%3)-1;
  return <WideFrame id="G" moment={moment} frame={frame}>
    <defs><filter id="G-carve"><feTurbulence baseFrequency=".075 .025" numOctaves={2} seed={13}/><feDisplacementMap in="SourceGraphic" scale={2.8}/></filter><pattern id="G-cut" width={13} height={17} patternUnits="userSpaceOnUse" patternTransform={`translate(${shift} ${shift})`}><path d="M2 0l-1 13M7 4l1 13M12 1l-2 7" stroke="#e9dbb6" strokeWidth={1.1} opacity={.34}/></pattern></defs>
    <g filter="url(#G-carve)">
    <path d="M48 40L910 32 922 466 42 466Z" fill="#24211c"/>
    <path d="M68 54L885 48 899 451 64 451Z" fill="url(#G-cut)"/>
    <path d="M119 98L813 79 841 347 104 363Z" fill="#e9dbb6"/>
    <path d="M132 113L799 96 825 331 120 348Z" stroke="#24211c" strokeWidth={6} fill="none"/>
    <path d={`M118 ${362+shift}L840 345M84 440L885 427`} stroke="#d5ad35" strokeWidth={8} opacity={1-loss*.6}/>
    {Array.from({length:26},(_,i)=><path key={i} d={`M${70+i*32} 463l${(i-13)*-2} -93`} stroke="#e9dbb6" strokeWidth={i%3===0?2.4:1} opacity={.4}/>)}
    <g opacity={p*.8} transform={`translate(${shift*2} ${-shift})`}>
      <path d="M60 54L890 43 901 450 64 449Z" fill="#2269b1"/>
      {Array.from({length:33},(_,i)=><path key={i} d={`M${63+i*26} 54l-6 393`} stroke="#9fcded" opacity={.3} strokeWidth={2}/>)}
    </g>
    <Books id="G" moment={moment} frame={frame}/>
    <Blank id="G" moment={moment} frame={frame}/>
    <X id="G" moment={moment} frame={frame} size={moment===0?.95:1.05}/>
    {moment===3&&<AI id="G" frame={frame}/>}
    <Chalk id="G" moment={moment} frame={frame}/>
    <path d="M32 24H928V480H32Z" fill="none" stroke="#24211c" strokeWidth={4}/>
    </g>
  </WideFrame>;
};
