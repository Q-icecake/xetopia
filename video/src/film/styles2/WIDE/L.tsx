import {WideFrame,X,Blank,AI,Books,Chalk,power,fatigue,type MomentProps} from './common';
export const L=({moment,frame}:MomentProps)=>{
  const p=power(moment,frame),loss=fatigue(moment,frame),colors=['#b17c2d','#77414d','#617341','#ca973f','#81533d'];
  const points=[{x:490,y:40},{x:660,y:73},{x:800,y:160},{x:850,y:300},{x:800,y:449},{x:640,y:467},{x:490,y:465},{x:310,y:467},{x:160,y:449},{x:122,y:300},{x:180,y:158},{x:315,y:73}];
  return <WideFrame id="L" moment={moment} frame={frame}>
    <defs><clipPath id="L-arch"><path d="M112 472V249Q112 72 490 20Q868 72 868 249V472Z"/></clipPath>
      <radialGradient id="L-light"><stop stopColor="#fff0a8" stopOpacity={.6}/><stop offset="1" stopColor="#e5c270" stopOpacity="0"/></radialGradient>
      <pattern id="L-glass" width={21} height={37} patternUnits="userSpaceOnUse" patternTransform={`translate(${frame*.23} 0)`}><path d="M1 6q13 -6 18 3M3 23q8 -5 16 -2" stroke="#fff0bd" strokeWidth={1} opacity={.14}/></pattern>
    </defs>
    <g clipPath="url(#L-arch)">
      <rect x={108} width={765} height={480} fill="#997038"/>
      {points.map((a,i)=>{const b=points[(i+1)%points.length],inner={x:490+(a.x-490)*.39,y:227+(a.y-227)*.39},inner2={x:490+(b.x-490)*.39,y:227+(b.y-227)*.39};return <g key={i}>
        <path d={`M${a.x} ${a.y}L${b.x} ${b.y} ${inner2.x} ${inner2.y} ${inner.x} ${inner.y}Z`} fill={colors[i%5]} stroke="#211f1a" strokeWidth={8}/>
        <path d={`M${inner.x} ${inner.y}L${inner2.x} ${inner2.y} 490 227Z`} fill={colors[(i+2)%5]} stroke="#211f1a" strokeWidth={6}/>
        <path d={`M${a.x} ${a.y}L${b.x} ${b.y} 490 227Z`} fill={p>0?'#3b91dc':'#f2ce76'} opacity={p>0?p*(.4+(i%3)*.1):(.045+.035*Math.sin(frame/20-i))*(1-loss*.8)}/>
      </g>;})}
      <rect x={108} width={765} height={480} fill="url(#L-glass)"/>
      <ellipse cx={490} cy={228} rx={310} ry={230} fill="url(#L-light)" opacity={(.54+.05*Math.sin(frame/27))*(1-p*.9)*(1-loss*.8)}/>
      <path d="M110 353H870M110 461H870" stroke="#211f1a" strokeWidth={10}/>
      <g opacity={1-loss*.3}><Books id="L" moment={moment} frame={frame}/><X id="L" moment={moment} frame={frame} size={1.05}/></g>
      <Blank id="L" moment={moment} frame={frame}/>
      {moment===3&&<AI id="L" frame={frame}/>}
      <Chalk id="L" moment={moment} frame={frame}/>
    </g>
    <path d="M112 472V249Q112 72 490 20Q868 72 868 249V472" fill="none" stroke="#211f1a" strokeWidth={18}/>
    <path d="M97 472V249Q97 57 490 5Q883 57 883 249V472" fill="none" stroke="#bd9a59" strokeWidth={4}/>
  </WideFrame>;
};
