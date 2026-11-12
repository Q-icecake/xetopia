import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {Stadium10} from './Stadium10';
import {Research8} from './Research8';
import {Overtake9} from './Overtake9';
import {Break8,Vortex8,Fall8} from './Dream8';
import {Discover9} from './Discover9';
import {Typewriter8} from './Typewriter8';
import {Svg8,m} from './Art8';
const scenes8=[Stadium10,Research8,Overtake9,Break8,Vortex8,Fall8,Discover9];
const starts8=[0,200,300,390,470,540,630];
// Only the stadium/lamp transition is replaced; all other draft-8 transitions remain.
export const V00Draft10=()=>{
 const f=useCurrentFrame();
 if(f===959)return <Discover9 f={f}/>;
 const index=starts8.filter(start=>f>=start-6).length-1,Scene=scenes8[index],boundary=starts8[index],p=index?m(f,boundary-6,boundary+12):1,Previous=scenes8[Math.max(0,index-1)];
 if(f>=190&&f<=215){
  const stadium=f<=202,black=f===203||f===204;
  const x=stadium?m(f,198,202,447,310):310,y=337;
  const radius=stadium?(f<198?m(f,190,197,1150,115):m(f,198,202,115,28)):m(f,205,215,32,1150);
  return <AbsoluteFill style={{background:'#070b15',overflow:'hidden'}}>
   {!black?<AbsoluteFill style={{clipPath:`circle(${radius}px at ${x}px ${y}px)`}}>{stadium?<AbsoluteFill style={{transform:`translateX(${x-447}px)`}}><Stadium10 f={f}/></AbsoluteFill>:<Research8 f={f}/>}</AbsoluteFill>:null}
   <Typewriter8 frame={f} bubble={false} opacity={1}/>
  </AbsoluteFill>;
 }
 const iris=index===5;
 return <AbsoluteFill style={{background:'#151326',overflow:'hidden'}}>
 {p<1&&index>0?<AbsoluteFill style={{opacity:1-p*.7,transform:index===2||index===3?`translateX(${-p*55}px)`:undefined}}><Previous f={f}/></AbsoluteFill>:null}
 <AbsoluteFill style={{opacity:p,clipPath:iris?`circle(${70+p*1100}px at 525px 285px)`:undefined}}><Scene f={f}/></AbsoluteFill>
 {index===1&&p<1?<Svg8><ellipse cx={m(p,0,1,450,310)} cy="337" rx={m(p,0,1,150,80)} ry={m(p,0,1,90,34)} fill="#f4d995" opacity={Math.sin(Math.PI*p)*.12}/></Svg8>:null}
 <Typewriter8 frame={f} bubble={f>=630} opacity={f<630?m(f,0,6):1-m(f,930,959)}/>
 <AbsoluteFill style={{background:'#070b15',opacity:1-m(f,0,8)}}/>
 </AbsoluteFill>;
};
