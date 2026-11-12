import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {Stadium8} from './Stadium8';
import {Research8,Overtake8} from './Research8';
import {Break8,Vortex8,Fall8} from './Dream8';
import {Discover8} from './Discover8';
import {Typewriter8} from './Typewriter8';
import {Svg8,m} from './Art8';
const scenes8=[Stadium8,Research8,Overtake8,Break8,Vortex8,Fall8,Discover8];
const starts8=[0,200,300,390,470,540,630];
// Overlap inside the fixed timeline: no duration subtraction, no hard cut.
export const V00Draft8=()=>{
 const f=useCurrentFrame();
 if(f===959)return <Discover8 f={f}/>;
 const index=starts8.filter(start=>f>=start-6).length-1,Scene=scenes8[index],boundary=starts8[index],p=index?m(f,boundary-6,boundary+12):1,Previous=scenes8[Math.max(0,index-1)];
 const iris=index===1||index===5;
 return <AbsoluteFill style={{background:'#151326',overflow:'hidden'}}>
 {p<1&&index>0?<AbsoluteFill style={{opacity:1-p*.7,transform:index===2||index===3?`translateX(${-p*55}px)`:undefined}}><Previous f={f}/></AbsoluteFill>:null}
 <AbsoluteFill style={{opacity:p,clipPath:iris?`circle(${70+p*1100}px at ${index===1?310:525}px ${index===1?337:285}px)`:undefined}}><Scene f={f}/></AbsoluteFill>
 {index===1&&p<1?<Svg8><ellipse cx={m(p,0,1,450,310)} cy="337" rx={m(p,0,1,150,80)} ry={m(p,0,1,90,34)} fill="#f4d995" opacity={Math.sin(Math.PI*p)*.12}/></Svg8>:null}
 <Typewriter8 frame={f} bubble={f>=630} opacity={f<630?m(f,0,6):1-m(f,930,959)}/>
 <AbsoluteFill style={{background:'#070b15',opacity:1-m(f,0,8)}}/>
 </AbsoluteFill>;
};
