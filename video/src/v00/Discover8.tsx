import {AbsoluteFill,Freeze,interpolate} from 'remotion';
import {X,font,ink} from '../shared/Comic';
import {Discover6} from './Discover6';
import {Gyaru} from './Gyaru';
import {Piece7,Slot7} from './RelayArt7';
import {Air8,Burst8,Panel8,Sfx8,Spark8,Svg8,Vignette8,m} from './Art8';
import {squash8} from './timing8';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const targets8=[[400,387],[816,83],[916,77]];
// Insets show the same locked chest in a drawn close-up. They do not alter map sprites/state.
const ChestInset8=({f,start,index}:{f:number;start:number;index:number})=>{
 const t=m(f,start,start+24),lid=Math.sin(Math.PI*m(f,start+15,start+28)),fade=m(f,start,start+4)*(1-m(f,start+31,start+35));
 if(f<start||f>=start+35)return null;
 return <Panel8 x={588} y={28} w={300} h={240} opacity={fade} slide={m(f,start,start+6,340,0)}>
 <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 66%,#784367,#30213e)'}}/>
 <svg width="300" height="240" style={{position:'absolute'}}>
 <path d="M15 202H285" stroke="#b17fa3" strokeWidth="7"/><ellipse cx="153" cy="198" rx="107" ry="14" fill="#160e29" opacity=".4"/>
 <path d="M75 145H235V196Q158 215 75 196Z" fill="#c961a1" stroke={ink} strokeWidth="5"/><path d="M92 147V198M214 147V198" stroke="#e7bc80" strokeWidth="9"/>
 <g transform={`translate(77 146) rotate(${-lid*19})`}><path d="M0 0V-30Q74 -66 158 -30V0Z" fill="#dd90bc" stroke={ink} strokeWidth="5"/><path d="M13 -31Q75 -50 146 -31" fill="none" stroke="#ffe0a1" strokeWidth="8"/><path d="M0 0H158" stroke="#e8c18a" strokeWidth="8"/></g>
 <rect x="142" y="151" width="27" height="27" rx="5" fill="#ead39b" stroke={ink} strokeWidth="3"/><circle cx="156" cy="163" r="4" fill={ink}/>
 {f<start+24?<g>
 {[1,2,3,4].map(j=><path key={j} d={`M${40+t*100-j*18} ${45+t*80-j*10}Q${80+t*80} ${40+t*40} ${155} ${141}`} fill="none" stroke="#ffa6d6" strokeWidth={8-j} opacity={(5-j)*.06}/>)}
 <Piece7 x={m(t,0,1,35,155)} y={m(t,0,1,40,140)-Math.sin(t*Math.PI)*17} color="#ffa7d5" angle={(1-t)*(index?100:-90)} scale={3.3-.7*t}/>
 </g>:null}
 <ellipse cx="155" cy="156" rx={90+m(f,start+23,start+34,0,22)} ry="51" fill="#ffd1e5" opacity={Math.sin(Math.PI*m(f,start+23,start+34))*.22}/>
 <Burst8 f={f} start={start+24} x={155} y={140} color="#ffb5dd"/><Sfx8 f={f} start={start+24} text="쏙" x={242} y={81} size={44} duration={11}/>
 {Array.from({length:8},(_,i)=><Spark8 key={i} x={27+i*35} y={29+(i*37+f*.65)%140} r={4} color="#ecb6d9" opacity={.25}/>) }
 </svg>
 </Panel8>;
};

export const Discover8=({f}:{f:number})=>{
 if(f===959)return <Freeze frame={209}><Discover6/></Freeze>;
 const restore=m(f,930,959),fx=1-restore;
 const zoom=interpolate(f,[630,700,718,740,790,820,930,959],[1,1.04,1.3,1.3,1.23,1.03,1.01,1],clamp);
 const focusX=interpolate(f,[630,700,718,740,790,820,872,900,930,959],[480,472,380,650,620,494,510,495,480,480],clamp);
 const focusY=interpolate(f,[630,700,718,740,790,820,930,959],[300,304,340,180,210,300,298,300],clamp);
 const squash=squash8(f,652),angle=f<680?Math.sin((f-630)/9)*.04:0;
 const path=m(f,700,721),head=84+path*226,smoke=m(f,720,738);
 return <AbsoluteFill style={{background:'#2d2340'}}>
 <div style={{position:'absolute',inset:12*fx,overflow:'hidden'}}>
 <AbsoluteFill style={{left:-12*fx,top:-12*fx,width:960,height:600}}><Gyaru zoom={zoom} focusX={focusX} focusY={focusY} mood={fx} angle={angle} land={squash}/>
 <AbsoluteFill style={{transformOrigin:'0 0',transform:`translate(${480-focusX*zoom}px,${300-focusY*zoom}px) scale(${zoom})`,opacity:fx}}>
 <Svg8>
 {f>=700?<>
 <path d="M84 550H310" fill="none" stroke="#ffe5a0" strokeWidth="6" pathLength="1" strokeDasharray="1" strokeDashoffset={1-path} style={{filter:'drop-shadow(0 0 6px #ffd186)'}} opacity={1-m(f,721,738)*.6}/>
 <path d="M330 550H620M93 470H422M185 400H605M175 184H690M730 96H880" stroke="#281b39" strokeWidth="11" fill="none" opacity={m(f,720,735)}/>
 <path d="M330 550H620M93 470H422M185 400H605M175 184H690M730 96H880" stroke="#8a729a" strokeWidth="4" strokeDasharray="12 13" fill="none" opacity={m(f,720,735)}/>
 <g opacity={1-m(f,720,728)}><path d={`M${head-58} 550H${head}`} stroke="#ffd993" strokeWidth="11" opacity=".35"/><ellipse cx={head} cy="550" rx="16" ry="10" fill="#ffefbb"/><Spark8 x={head} y={550} r={13}/></g>
 {f>=720&&f<744?[0,1,2].map(i=><circle key={i} cx={315+smoke*(i-1)*18} cy={544-smoke*35-i*6} r={5+smoke*9} fill="#bfaec6" opacity={(1-smoke)*.45}/>):null}
 <Slot7 opacity={m(f,721,735)*(.78+.16*Math.sin(f/18))}/>
 {[0,1].map(i=>{const start=740+i*35,t=m(f,start,start+24),[tx,ty]=targets8[i],px=m(t,0,1,tx-170,tx),py=m(t,0,1,ty-155,ty);return <g key={i} opacity={m(f,start,start+4)*(1-m(f,start+30,start+48))}>
 <path d={`M${tx-170} ${ty-155}Q${tx-80} ${ty-170} ${tx} ${ty}`} stroke="#ff9cd4" strokeWidth="4" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1-t} opacity=".55"/>
 {f<start+24?<Piece7 x={px} y={py-Math.sin(Math.PI*t)*35} color="#ffa4d7" angle={(1-t)*95} scale={1.8}/>:null}
 <ellipse cx={tx} cy={ty} rx="43" ry="34" fill="#ffbbdf" opacity={Math.sin(Math.PI*m(f,start+24,start+35))*.2}/>
 </g>;})}
 </>:null}
 {f>=810?targets8.map(([x,y],i)=>{const start=810+i*31,p=m(f,start,start+7)*(1-m(f,start+26,start+34));return <g key={i} opacity={p}><ellipse cx={x} cy={y} rx={40+Math.sin(f/11)*3} ry="34" stroke="#ffe8a6" strokeWidth="4" fill="#ffe6a015"/><path transform={`translate(${x} ${y-58-Math.abs(Math.sin(f/6))*7})`} d="M-13 -13H-5V-26H5V-13H13L0 0Z" fill="#ffe7a3" stroke={ink} strokeWidth="2"/></g>;}):null}
 {f>=886&&f<911?<g opacity={Math.sin(Math.PI*m(f,886,911))}>{Array.from({length:8},(_,i)=>{const a=-Math.PI+i*Math.PI/7;return <path key={i} d={`M${84+Math.cos(a)*35} ${535+Math.sin(a)*35}L${84+Math.cos(a)*78} ${535+Math.sin(a)*78}`} stroke="#ffe9b2" strokeWidth="3"/>;})}<Spark8 x={115} y={500} r={15}/></g>:null}
 </Svg8></AbsoluteFill></AbsoluteFill>
 </div>
 {/* Slowly drifting foreground bokeh provides depth without changing map geometry. */}
 <Svg8><g opacity={fx*.22}>{Array.from({length:15},(_,i)=>{const x=(i*93+f*.17)%1020-30,y=660-((i*77+f*.48)%730);return i%3===0?<path key={i} transform={`translate(${x} ${y}) scale(${.7+i%4*.18})`} d="M0 0C-30 -19 -19 -44 0 -27C19 -44 30 -19 0 0" fill="#efa1c9" style={{filter:'blur(3px)'}}/>:<Spark8 key={i} x={x} y={y} r={9+i%4*4} color="#edb4eb"/>;})}</g></Svg8>
 {f<704?<Panel8 x={32} y={24} w={320} h={320} slide={m(f,630,641,-380,0)} opacity={1-m(f,691,704)}>
 <Gyaru zoom={5} focusX={148} focusY={566} land={squash} angle={angle}/>
 <svg width="320" height="320" style={{position:'absolute'}}>{[0,1,2].map(i=>{const pop=m(f,638+i*5,646+i*5);return <text key={i} x={84+i*67} y={60-Math.sin(f/10+i)*6} fontFamily={font} fontSize={28+i*4} fontWeight="900" fill="#fff3bd" stroke={ink} strokeWidth="4" paintOrder="stroke" opacity={pop}>?</text>;})}
 {Array.from({length:8},(_,i)=><Spark8 key={i} x={35+(i*37)%260} y={80+(i*47+f*.4)%180} r={5+i%3*3} color="#ffdbea" opacity={.75}/>)}</svg>
 </Panel8>:null}
 {f>=720&&f<760?<Panel8 x={28} y={26} w={300} h={240} opacity={m(f,720,726)*(1-m(f,753,760))} slide={m(f,720,727,-350,0)}>
 <Gyaru zoom={3} focusX={1026} focusY={137} showX={false}/>
 <svg width="300" height="240" style={{position:'absolute'}}><g transform={`translate(145 125) scale(${1+.07*Math.sin((f-720)*Math.PI/10)})`}><rect x="-25" y="-65" width="50" height="105" rx="22" fill="#392747cc" stroke="#f2dc9a" strokeWidth="5"/><path d="M-10 -44V17M11 -44V17" stroke="#e2c892" strokeWidth="3"/><ellipse cy="-13" rx="62" ry="90" fill="none" stroke="#edcd8c" strokeWidth="3" opacity={.25+.15*Math.sin((f-720)*Math.PI/10)}/></g></svg>
 </Panel8>:null}
 <ChestInset8 f={f} start={740} index={0}/><ChestInset8 f={f} start={775} index={1}/>
 {/* Keep the first chest readable above the unchanged three-row bubble. */}
 {f>=810?targets8.map(([tx,ty],i)=>{
 const start=810+i*31,fade=m(f,start,start+6)*(1-m(f,start+28,start+38));
 if(fade<=0)return null;
 return <Panel8 key={i} x={576} y={24} w={336} h={272} opacity={fade} slide={m(f,start,start+6,370,0)}>
 <Gyaru zoom={2.5} focusX={tx+(480-168)/2.5} focusY={ty+(300-140)/2.5} showX={false}/>
 <svg width="336" height="272" style={{position:'absolute'}}>
 {i===2?<g transform={`translate(${168-tx*2.5} ${140-ty*2.5}) scale(2.5)`}><Slot7/></g>:null}
 <ellipse cx="168" cy="140" rx={70+Math.sin(f/11)*3} ry="61" fill="#ffe9b015" stroke="#ffe7a3" strokeWidth="4"/>
 <path transform={`translate(168 ${64-Math.abs(Math.sin(f/6))*8})`} d="M-16 -15H-6V-30H6V-15H16L0 0Z" fill="#ffe7a3" stroke={ink} strokeWidth="3"/>
 </svg></Panel8>;
 }):null}
 <Air8 f={f} dream opacity={fx}/><Vignette8 opacity={fx*.5}/>
 <AbsoluteFill style={{border:`${8*fx}px solid ${ink}`,boxSizing:'border-box',margin:12*fx}}/>
 </AbsoluteFill>;
};
