import {WideFrame,X,Blank,AI,Books,Chalk,power,fatigue,quietFrame,type MomentProps} from './common';

// Orthographic 3D-to-SVG projection. Changing yaw alters wall widths, floor vanishing
// directions and prop positions; this is an orbit, not a rotation of the flat picture.
export const H=({moment,frame}:MomentProps)=>{
  const light=power(moment,frame),q=quietFrame(moment,frame);
  const yaw=Math.PI/4+(q/134-.5)*.09,c=Math.cos(yaw),s=Math.sin(yaw);
  const anchorX=(200*c-200*s)*.88,anchorY=(200*s+200*c)*.37-100;
  const p=(u:number,v:number,z=0):[number,number]=>[490+(u*c-v*s)*.88-anchorX,214+(u*s+v*c)*.37-z-anchorY];
  const path=(pts:number[][])=>pts.map((v,i)=>`${i?'L':'M'}${p(v[0],v[1],v[2]??0).join(' ')}`).join(' ')+'Z';
  const edge=(a:number[],b:number[])=>`M${p(a[0],a[1],a[2]??0).join(' ')}L${p(b[0],b[1],b[2]??0).join(' ')}`;
  const floor=path([[0,0],[500,0],[500,500],[0,500]]);
  const actor=p(230,380),books=p(440,280),chalk=p(302,395);
  return <WideFrame id="H" moment={moment} frame={frame}>
    <defs>
      <filter id="H-shadow"><feGaussianBlur stdDeviation={4}/></filter>
      <filter id="H-back-focus"><feGaussianBlur stdDeviation={.65}/></filter>
      <filter id="H-front-focus"><feGaussianBlur stdDeviation={1.5}/></filter>
      <radialGradient id="H-cold"><stop stopColor="#42a3f4" stopOpacity={.88}/><stop offset="1" stopColor="#42a3f4" stopOpacity="0"/></radialGradient>
      <clipPath id="H-box"><path d={path([[0,0,180],[500,0,180],[500,0],[500,500],[0,500],[0,500,180]])}/></clipPath>
    </defs>
    <ellipse cx={490} cy={466} rx={324} ry={23} fill="#776141" opacity={.23} filter="url(#H-shadow)"/>
    <g data-camera-yaw={yaw.toFixed(6)}>
      <g filter="url(#H-back-focus)">
        <path d={path([[0,0],[0,500],[0,500,180],[0,0,180]])} fill="#b98b5f" stroke="#67482e" strokeWidth={5}/>
        <path d={path([[0,0],[500,0],[500,0,180],[0,0,180]])} fill="#e4c99e" stroke="#67482e" strokeWidth={5}/>
        <path d={path([[0,225,90],[0,370,90],[0,370,162],[0,225,162]])} fill="#ecdab4" stroke="#765738" strokeWidth={5}/>
        <path d={edge([0,297,90],[0,297,162])+edge([0,225,126],[0,370,126])} stroke="#b29162" strokeWidth={3}/>
      </g>
      <path data-room-geometry d={floor} fill="#cfab77" stroke="#775334" strokeWidth={3}/>
      {Array.from({length:10},(_,i)=><path key={i} d={edge([i*50,0],[i*50,500])} stroke="#a47d50" opacity={.65} strokeWidth={1.2}/>)}
      <g filter="url(#H-front-focus)">
        <path d={path([[500,0],[500,500],[500,500,-15],[500,0,-15]])} fill="#775334"/>
        <path d={path([[0,500],[500,500],[500,500,-15],[0,500,-15]])} fill="#8c603d"/>
      </g>
      <path d={path([[60,300,47],[150,300,47],[150,390,47],[60,390,47]])} fill="#edce95" stroke="#835b35" strokeWidth={3}/>
      <path d={edge([65,305,47],[65,305])+edge([145,305,47],[145,305])+edge([145,385,47],[145,385])} stroke="#77502f" strokeWidth={7}/>
      <path d={path([[150,250,45],[250,150,45],[250,150,155],[150,250,155]])} fill="#e9d5ae" stroke="#8f643c" strokeWidth={4}/>
      <ellipse cx={518} cy={267} rx={340} ry={194} fill="url(#H-cold)" opacity={light} clipPath="url(#H-box)"/>
      <g transform={`translate(${books[0]} ${books[1]}) scale(.83)`}><Books id="H" moment={moment} frame={frame} x={0} y={0}/></g>
      <X id="H" moment={moment} frame={frame} x={actor[0]} foot={actor[1]} size={moment===0?.62:.8}/>
      <Blank id="H" moment={moment} frame={frame} size={89}/>
      {moment===3&&<AI id="H" frame={frame} cy={218} base={671} size={115}/>}
      <Chalk id="H" moment={moment} frame={frame} x={chalk[0]} floor={chalk[1]}/>
      <path d={edge([0,500],[500,500])+edge([500,500],[500,0])} fill="none" stroke="#eed6aa" strokeWidth={4} opacity={1-fatigue(moment,frame)*.6} filter="url(#H-front-focus)"/>
    </g>
  </WideFrame>;
};
