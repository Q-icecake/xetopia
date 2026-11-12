import {AbsoluteFill} from 'remotion';
import {X,font,ink} from '../shared/Comic';
import {Room,Core} from './Research';
import {Calendar7} from './Calendar7';
import {Baton7,Podium7} from './RelayArt7';
import {gammaFrame7} from './relay-script';
import {Air8,Burst8,Cube8,Panel8,Sfx8,Spark8,Svg8,Vignette8,m} from './Art8';
import {shake8} from './timing8';

// Continuous day/night lighting and growing details replace the earlier step changes.
export const LabScenery8=({f,collapse=0,sleep=0}:{f:number;collapse?:number;sleep?:number})=>{
 const age=m(f,200,294),clock=(Math.min(f,300)-200)*.24,day=(1+Math.sin(clock))/2,off=m(sleep,0,20);
 return <AbsoluteFill style={{filter:`saturate(${1-collapse*.8})`}}>
 <Room frame={sleep>0?sleep:m(f,200,295,0,55)} sleep={sleep>0} fatigue={collapse}/>
 <Svg8>
 <defs><clipPath id="window8"><rect x="34" y="39" width="122" height="152"/></clipPath></defs>
 <g clipPath="url(#window8)"><rect x="34" y="39" width="122" height="152" fill="#152645"/><rect x="34" y="39" width="122" height="152" fill="#e8b878" opacity={day}/>
 <circle cx={95+Math.cos(clock)*63} cy={150-Math.sin(clock)*78} r="20" fill="#ffe9a5"/>
 <path transform={`translate(${95-Math.cos(clock)*63} ${150+Math.sin(clock)*78})`} d="M0 -17A18 18 0 1 0 10 15A20 20 0 0 1 0 -17" fill="#b8ccf0"/>
 </g><path d="M95 38V194M30 126H160" stroke={ink} strokeWidth="7"/>
 <rect x="195" y="41" width="282" height="160" rx="3" fill="#213b3b"/>
 {['∫ f → g','∀ x ∈ X','Σ a · b','lim f(x)','∴ ∞','√ x + y','f ∘ g','∃ ε > 0','π → ?'].map((txt,i)=><text key={txt} x={211+(i%3)*86} y={74+Math.floor(i/3)*46} fill="#d2d9b8" fontFamily="serif" fontStyle="italic" fontSize="20" opacity={m(age,i*.085,i*.085+.1)}>{txt}</text>)}
 <g transform="translate(555 193)"><circle r="32" fill="#e4d3b7" stroke={ink} strokeWidth="6"/>{Array.from({length:12},(_,i)=><path key={i} d="M0 -24V-20" transform={`rotate(${i*30})`} stroke="#584354" strokeWidth="2"/>)}<path d="M0 0V-23" transform={`rotate(${(f-200)*28})`} stroke="#584354" strokeWidth="3"/><path d="M0 0V-15" transform={`rotate(${(f-200)*4})`} stroke="#584354" strokeWidth="4"/></g>
 <g transform="translate(92 218)"><path d="M-21 -15H21L15 12H-15Z" fill="#b4797f" stroke={ink} strokeWidth="4"/><g transform={`scale(1 ${.3+age*.9})`}><path d="M0 -15Q-14 -48 2 -77" stroke="#639e86" strokeWidth="5" fill="none"/>{[0,1,2,3].map(i=><ellipse key={i} cx={i%2?12:-10} cy={-30-i*13} rx="15" ry="7" fill={i%2?'#94baa0':'#699c86'} transform={`rotate(${i%2?-30:30} ${i%2?12:-10} ${-30-i*13})`}/>)}</g></g>
 {/* Lamp circle is also the destination of the stadium match transition. */}
 <ellipse cx="310" cy="337" rx="158" ry="44" fill="#fbd589" opacity={.12*(1-off)}/>
 <path d="M210 246L110 365H420L230 246Z" fill="#ffe4a0" opacity={.1*(1-off)}/>
 <rect width="960" height="576" fill="#e6a26b" opacity={day*.07*(1-off)}/><rect width="960" height="576" fill="#162a64" opacity={(1-day)*.11+off*.12}/>
 <path d={`M28 196L${390+Math.cos(clock)*90} 425H${670+Math.cos(clock)*90}L159 196Z`} fill="#0c102c" opacity=".13"/>
 </Svg8>
 <div style={{position:'absolute',inset:0,transformOrigin:'112px 363px',transform:`translate(${collapse*-85}px,${collapse*43}px) rotate(${-collapse*26}deg) scaleY(${.2+age*.9})`}}><Calendar7 frame={140+f/5}/></div>
 <Svg8>{Array.from({length:14},(_,i)=>{const p=((f-200+i*9)%36+36)%36/36,x=535-p*(580+i%3*110),y=80+p*370;return <g key={i} transform={`translate(${x} ${y}) rotate(${-p*110+i*18}) scale(${.25+p*.85})`} opacity={(f<301||collapse>0)?Math.sin(Math.PI*p)*.7:0}>
 <rect x="-41" y="-46" width="82" height="92" fill="#f0dbb3" stroke={ink} strokeWidth="3"/><path d="M-28 -20H28M-28 -3H28M-28 14H16M-22 -43V-53M21 -43V-53" stroke="#ab7e73" strokeWidth="4"/>
 </g>;})}</Svg8>
 </AbsoluteFill>;
};

export const Research8=({f}:{f:number})=>{
 const push=m(f,200,300,1,1.035),move=f-200;
 return <AbsoluteFill style={{background:'#302439'}}><div style={{position:'absolute',inset:0,transform:`translate(${-move*.08}px,0) scale(${push})`,transformOrigin:'300px 330px'}}>
 <LabScenery8 f={f}/><X x={315} foot={350} size={2.8} angle={Math.sin(f*.38)*.035}/><Svg8><Baton7 x={384} y={330} angle={-23}/>
 <path d={`M347 337l${Math.sin(f*1.2)*10+12} -22`} stroke="#f2d7ac" strokeWidth="4"/>{[0,1,2].map(i=><path key={i} d={`M${357+i*10} 319q8 -12 0 -17`} stroke="#f6c586" strokeWidth="2" opacity={.4+Math.sin(f*.5+i)*.15} fill="none"/>)}</Svg8></div>
 <Panel8 x={638} y={22} w={294} h={214} slide={m(f,200,212,330,0)}>
 <AbsoluteFill style={{background:'linear-gradient(#14182e,#49304d)'}}/>
 <svg width="294" height="214" style={{position:'absolute'}}><path d="M0 155L294 143M0 183L294 157" stroke="#c7a570" strokeWidth="3"/>
 {Array.from({length:8},(_,i)=><path key={i} d={`M${(i*64-f*5)%360} 171h28`} stroke="#e5ba71" strokeWidth="4"/>)}<g transform="translate(230 129)"><Podium7 x={0} y={0} scale={.35}/></g><text x="13" y="28" fontFamily={font} fontSize="20" fill="#ffe2a3">증명</text></svg>
 <X x={92} foot={160-Math.abs(Math.sin(f*.28))*15} size={1.5} angle={Math.sin(f*.2)*.04}/>
 </Panel8><Air8 f={f}/><Vignette8/>
 </AbsoluteFill>;
};

export const Overtake8=({f}:{f:number})=>{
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
 {[0,1,2].map(i=><path key={i} d={`M${xf-30-i*13} ${95+i*11}q-10 16 0 15q8 -2 0 -15`} fill="#a1dfef" opacity={.45+.3*Math.sin(f*.2+i)**2}/>)}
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
