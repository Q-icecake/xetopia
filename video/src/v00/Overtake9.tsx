import {AbsoluteFill} from 'remotion';
import {X,font,ink} from '../shared/Comic';
import {Room,Core} from './Research';
import {Calendar7} from './Calendar7';
import {Baton7,Podium7} from './RelayArt7';
import {gammaFrame7} from './relay-script';
import {Air8,Burst8,Cube8,Panel8,Sfx8,Spark8,Svg8,Vignette8,m} from './Art8';
import {shake8} from './timing8';

import {LabScenery8,Overtake8} from './Research8';
export const Overtake9=({f}:{f:number})=>{
 if(f<309||f>350)return <Overtake8 f={f}/>;
 const enter=m(f,300,312),race=m(f,309,344),aiX= -100+race*941,passed=m(f,337,344),xf=350+m(f,300,344,0,180);
 const shake=shake8(f,345,5);
 return <AbsoluteFill style={{background:'#29233d',transform:`translateX(${shake}px)`}}>
 <Panel8 x={12} y={10} w={936} h={260} slide={(1-enter)*-970}>
 <AbsoluteFill style={{background:'linear-gradient(#132338,#2a3d59)'}}/>
 <svg width="936" height="260" style={{position:'absolute'}}>
 <path d="M5 207H936M5 233H936" stroke="#dbbc79" strokeWidth="4"/>
 {Array.from({length:21},(_,i)=><path key={i} d={`M${(i*68-f*2)%1000} 225h30`} stroke="#bfa77b" strokeWidth="3" opacity=".55"/>)}
 <path d="M848 0L740 203H934Z" fill={passed>.5?'#72d9ff':'#f6d696'} opacity=".13"/>
 <g transform="translate(853 188)"><Podium7 x={0} y={0} scale={.54} blue={f>=344}/></g>
 <g transform={`translate(836 37) scale(${Math.max(.05,Math.abs(1-m(f,337,351)*2))} 1)`}><rect x="-46" y="-27" width="92" height="52" rx="5" fill="#152940" stroke={f<344?'#ebcd83':'#87dcff'} strokeWidth="3"/><text textAnchor="middle" y="16" fill={f<344?'#ebcd83':'#87dcff'} fontSize="44">∎</text></g>
 <path d="M740 92V219M786 92V219" stroke="#dee4db" strokeWidth="4"/>
 {f<337?<path d="M740 142H786" stroke="#f4d3bf" strokeWidth="10"/>:[0,1].map(i=><path key={i} d={`M${740+i*46} 142q${(i?1:-1)*m(f,337,355,2,45)} ${-m(f,337,355,0,40)} ${(i?1:-1)*m(f,337,355,10,80)} ${Math.sin(f/6+i)*20}`} stroke="#f1d5c0" strokeWidth="8" fill="none" opacity={1-m(f,345,373)}/>)}
 <path d={`M${aiX-570} 135Q${aiX-180} 85 ${aiX} 141`} stroke="#72dfff" strokeWidth="29" opacity=".13" fill="none"/>
 {[0,1,2,3,4].map(i=><path key={i} d={`M${aiX-480-i*41} ${96+i*23}H${aiX-50}`} stroke="#9defff" strokeWidth={i===2?7:2} opacity={.26+i*.06}/>)}
 <Cube8 x={aiX} y={f<344?128:121+Math.sin(f/21)*3} size={.95} f={f}/>
 <Baton7 x={xf+37} y={139-Math.abs(Math.sin(f*.3))*10} angle={-15}/>
 {[0,1,2].map(i=><path key={i} d={`M${xf-80-i*13} ${66+i*11}q-10 16 0 15q8 -2 0 -15`} fill="#a1dfef" opacity={.45+.3*Math.sin(f*.2+i)**2}/>)}
 <Sfx8 f={f} start={324} text="휙—!" x={560} y={66} size={51} duration={24}/>
 </svg>
 <X x={xf} foot={206-Math.abs(Math.sin(f*.3))*13} size={1.8} angle={-.045*Math.sin(Math.PI*m(f,323,338))}/>
 </Panel8>
 <Panel8 x={12} y={282} w={456} h={238} slide={(1-enter)*-490}>
 <div style={{position:'absolute',width:960,height:600,transform:'translate(-20px,-54px) scale(.75)',transformOrigin:'0 0'}}><LabScenery8 f={300}/><X x={315} foot={350} size={2.05}/></div>
 <svg width="456" height="238" style={{position:'absolute'}}><path d="M355 24V192" stroke="#e4cdb1" strokeWidth="2" strokeDasharray="5 6"/><text x="368" y="63" fontFamily={font} fontSize="21" fill="#edcfa8">수십 년</text></svg>
 </Panel8>
 <Panel8 x={480} y={282} w={468} h={238} slide={(1-enter)*490}>
 <div style={{position:'absolute',width:344,height:430,transform:'translate(-7px,-20px) scale(.58)',transformOrigin:'0 0'}}><Core frame={m(f,300,gammaFrame7,50,76)}/></div>
 <div style={{position:'absolute',left:197,top:51,width:248,fontFamily:font,color:'#c2f5ff',fontSize:35,fontWeight:900,letterSpacing:2}}>00:40:00</div>
 <div style={{position:'absolute',left:200,top:119,width:235,height:17,background:'#28485e',border:'2px solid #68bbd6'}}><div data-progress8 style={{width:`${m(f,300,344,0,100)}%`,height:'100%',background:'#8ce5ff'}}/></div>
 <svg width="468" height="238" style={{position:'absolute'}}>{Array.from({length:14},(_,i)=><path key={i} d={`M${230+i*17} ${185+Math.sin(f/9+i)*10}v${-10-i%3*7}`} stroke="#66bedc" strokeWidth="3" opacity=".4"/>)}</svg>
 </Panel8>
 {f>=344?<div style={{position:'absolute',left:40,top:230,width:880,boxSizing:'border-box',padding:'10px 0',border:`5px solid ${ink}`,background:'#9cd8e9',fontFamily:font,fontSize:31,fontWeight:900,color:'#123348',textAlign:'center',transform:`translateX(${m(f,344,350,-970,0)}px) rotate(-1deg)`,boxShadow:'5px 7px 0 #151326'}}>PROOF COMPLETE: 00:40:00</div>:null}
 <Air8 f={f}/><Vignette8 opacity={.6}/>
 </AbsoluteFill>;
};
