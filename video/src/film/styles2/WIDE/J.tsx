import {WideFrame,X,Blank,AI,Books,Chalk,power,fatigue,ease,type MomentProps} from './common';
export const J=({moment,frame}:MomentProps)=>{
  const p=power(moment,frame),loss=fatigue(moment,frame),page=moment===1?(frame%32)/32:0;
  return <WideFrame id="J" moment={moment} frame={frame}>
    <rect x={42} y={19} width={880} height={461} fill="#ddd6c7"/>
    <path d="M66 20L908 28 893 482 60 472Z" fill="#f3efe4"/>
    {Array.from({length:19},(_,i)=><path key={i} d={`M71 ${39+i*23}L900 ${47+i*23}`} stroke="#b6afa1" opacity={.35} strokeWidth={1}/>)}
    <path d="M132 24L126 474" stroke="#a98179" strokeWidth={1.5} opacity={.65}/>
    {Array.from({length:10},(_,i)=><g key={i}><ellipse cx={81} cy={43+i*44} rx={7} ry={4} fill="#b7ae9c"/><path d={`M84 ${42+i*44}q-35 -19 -43 3`} stroke="#6d6960" strokeWidth={3} fill="none"/></g>)}
    <g fill="none" stroke="#625e56" strokeWidth={1.3} strokeLinecap="round" opacity={.6*(1-loss*.35)}>
      {[0,1,2].map(i=><path key={i} d={`M181 ${346+i*3}L${187+i*2} 98 790 ${105+i*2} 780 348Z`} strokeDasharray="1800" strokeDashoffset={Math.max(0,70-frame)*10}/ >)}
      <path d="M151 441Q430 430 819 449M207 407L327 405 335 419 204 421ZM220 421l-4 34M321 421l8 34"/>
      {Array.from({length:18},(_,i)=><path key={i} d={`M${196+i*30} 119l-8 8M${201+i*30} 321l-6 6`} opacity={.55}/>)}
      <path d="M143 75q17 -20 30 -5t34 -7M748 389q17 -20 30 -5t34 -7M149 290q17 -20 30 -5"/>
      <ellipse cx={765} cy={66} rx={42} ry={16} transform="rotate(-9 765 66)"/>
    </g>
    <g opacity={p*.65} stroke="#3689d3" fill="none" strokeWidth={2.5}>
      {Array.from({length:23},(_,i)=><path key={i} d={`M155 ${122+i*12}Q${325+i*3} ${100+i*12} 845 ${138+i*12}`} strokeDasharray="760" strokeDashoffset={(1-p)*760}/ >)}
    </g>
    <Books id="J" moment={moment} frame={frame}/><Blank id="J" moment={moment} frame={frame}/><X id="J" moment={moment} frame={frame}/>
    {moment===3&&<AI id="J" frame={frame}/>}
    <g opacity={loss*.7}><ellipse cx={424} cy={438} rx={120} ry={22} fill="#f3efe4"/><path d="M318 448L532 429M334 452L538 438" stroke="#d8d1c0" strokeWidth={8} opacity={.7}/></g>
    <Chalk id="J" moment={moment} frame={frame}/>
    {moment===1&&<path d={`M${894-page*95} 434Q${868-page*84} ${401-page*28} 896 380L894 473Z`} fill="#e6e0d1" stroke="#b4aa97" opacity={ease(page,0,.15)*(1-ease(page,.8,1))}/>}
  </WideFrame>;
};
