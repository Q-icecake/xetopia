import {WideFrame,X,Blank,AI,Books,Chalk,power,fatigue,type MomentProps} from './common';
export const I=({moment,frame}:MomentProps)=>{
  const p=power(moment,frame),loss=fatigue(moment,frame);
  return <WideFrame id="I" moment={moment} frame={frame}>
    <defs><filter id="I-glow"><feGaussianBlur stdDeviation={4} result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g filter="url(#I-glow)">
      <g fill="none" stroke="#ef5b9b" strokeWidth={1.7} opacity={(.48+.04*Math.sin(frame/23))*(1-p*.8)*(1-loss*.65)}>
        <path d="M88 447V65H872V447M88 355H872M88 355L25 468M872 355L935 468" strokeDasharray="1700" strokeDashoffset={Math.max(0,90-frame)*10}/>
        <path d="M167 298V112H795V298M167 112L88 65M795 112L872 65"/>
        {[0,1,2,3,4,5].map(i=><path key={i} d={`M${130+i*140} 355L${80+i*160} 468`}/>)}
        <path d={`M45 ${394+frame%18}H914M53 439H907`} opacity={.55}/>
      </g>
      {Array.from({length:7},(_,i)=><rect key={i} x={438-i*29-p*12} y={162-i*17} width={104+i*58+p*24} height={104+i*34} rx={i*7} fill="none" stroke="#409ff1" strokeWidth={1.5+i*.15} opacity={p*(1-i/8)*.55}/>)}
      <Books id="I" moment={moment} frame={frame}/>
      <Blank id="I" moment={moment} frame={frame}/>
      <g opacity={1-p*.45-loss*.35}><X id="I" moment={moment} frame={frame}/></g>
      {moment===3&&<AI id="I" frame={frame}/>}
      <Chalk id="I" moment={moment} frame={frame}/>
    </g>
  </WideFrame>;
};
