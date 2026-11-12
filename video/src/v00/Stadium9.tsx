import {AbsoluteFill,interpolate} from 'remotion';
import {X,font,ink} from '../shared/Comic';
import {Baton7,Podium7} from './RelayArt7';
import {Air8,Burst8,Runner8,Sfx8,Spark8,Svg8,Vignette8,colors8,m} from './Art8';
import {Stadium8} from './Stadium8';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const Stadium9=({f}:{f:number})=>{
 if(f<105)return <Stadium8 f={f}/>;
 const award=m(f,105,125),baton=140+m(f,0,102,0,1570),pan=interpolate(f,[0,100,125,200],[0,1010,1120,1133],clamp);
 const rise=interpolate(f,[108,120,126,132],[130,-12,5,0],clamp);
 const worldX=1580,spotX=worldX-pan;
 return <AbsoluteFill style={{background:'linear-gradient(#11172f,#363052 58%,#17172a)'}}>
 <Svg8><g transform={`translate(${-pan*.08} 0)`}>
 {Array.from({length:72},(_,i)=><Spark8 key={i} x={(i*137)%1180} y={18+(i*37)%168} r={i%9===0?4:1.6} opacity={.2+.28*(1+Math.sin(f/35+i))}/>)}
 <path d="M-100 222Q480 68 1100 222V276H-100Z" fill="#242746" stroke="#69718b" strokeWidth="4"/>
 {[0,1,2,3].map(row=><g key={row}>{Array.from({length:65},(_,i)=>{
 const x=16+i*17,y=210+row*18+Math.sin(i/7+f/13)*4;
 return <circle key={i} cx={x+(spotX-x)*award*.13} cy={y} r={2.3+(i%3)*.3} fill={award>.5?'#f1d994':colors8[i%4]} opacity={.4+.3*(1+Math.sin(i/5-f/9))/2}/>;})}</g>)}
 </g>
 {[72,879].map((x,i)=><g key={x}>
 <path d={`M${x-9} 253L${x} 72L${x+9} 253M${x-7} 213H${x+7}M${x-6} 174H${x+6}M${x-5} 130H${x+5}`} fill="none" stroke="#63758c" strokeWidth="5"/>
 <path d={`M${x} 70L${i?430:210} 390L${i?700:540} 390Z`} fill="#c6ddff" opacity={.055+.012*Math.sin(f/40+i)}/>
 <rect x={x-28} y="59" width="56" height="24" rx="4" fill="#a4c1d2" stroke={ink} strokeWidth="3"/>{[0,1,2,3].map(j=><rect key={j} x={x-22+j*12} y="65" width="8" height="11" fill="#e6e8cf"/>)}
 </g>)}
 </Svg8>
 <div style={{position:'absolute',width:2000,height:600,transform:`translate(${-pan}px,${-award*17}px)`}}>
 <svg width="2000" height="600" style={{position:'absolute'}}>
 <path d="M-80 310L1930 276L2090 508L-100 535Z" fill="#2e2948" stroke="#746281" strokeWidth="4"/>
 {[318,365,413,463,515].map((y,i)=><path key={i} d={`M-40 ${y}L2000 ${y-35}`} stroke="#90708f" strokeWidth={i===4?5:2} opacity=".7"/>)}
 {[0,1,2,3].map(i=>{const start=65+i*450,end=start+430,lit=Math.max(0,Math.min(430,baton-start)),off=i===1?1:1-m(f,126+i*13,141+i*13);return <g key={i}>
 <path d={`M${start} 390L${end} 382`} fill="none" stroke={colors8[i]} strokeWidth="13" strokeDasharray="16 17" opacity=".16"/>
 <path d={`M${start} 390L${start+lit} ${390-lit/430*8}`} fill="none" stroke={colors8[i]} strokeWidth="13" opacity={off*.85} style={{filter:`drop-shadow(0 0 8px ${colors8[i]}66)`}}/>
 <g opacity={f>=105&&i===3?0:1}><path d={`M${start+140} 268V191M${start+140} 193L${start+320} 187V234L${start+140} 240Z`} fill={colors8[i]} stroke={ink} strokeWidth="5"/>
 <text x={start+229} y="223" fontFamily={font} fontSize="28" fontWeight="900" textAnchor="middle" fill="#31263e">{['묻기','증명','잇기','풀어 주기'][i]}</text></g>
 </g>;})}
 {/* Landing puffs and velocity strokes follow each running symbol. */}
 {[0,1,2,3].map(i=>{const t=Math.max(i*26-10,Math.min(f,(i+1)*26+10)),x=140+t*15+(i%2?27:-27),p=((f+i*3)%11)/11;return <g key={i} opacity={1-award}>
 <ellipse cx={x-15-p*30} cy={397+p*8} rx={5+p*20} ry={3+p*7} fill={colors8[i]} opacity={(1-p)*.28}/>
 {[0,1,2].map(j=><path key={j} d={`M${x-110-j*13} ${332+j*16}h${40+j*9}`} stroke={colors8[i]} strokeWidth="3" opacity=".35"/>)}
 </g>;})}
 <g opacity={award}>
 <path d={`M${worldX} 8L${worldX-160} 390H${worldX+155}Z`} fill="#ffe6a0" opacity=".15"/>
 <rect x="1460" y="80" width="340" height="135" rx="12" fill="#131b2c" stroke="#917b66" strokeWidth="7"/>
 {[0,1,2,3].map(i=><g key={i}><rect x={1478+i*77} y="107" width="64" height="76" rx="4" fill={i===1?'#e5ba6555':'#33354a'} stroke={i===1?'#ffe4a0':'#565268'} strokeWidth="3"/>{i===1?<text x={1510+i*77} y="164" fill="#ffe5a1" fontSize="49" textAnchor="middle">∎</text>:null}</g>)}
 <g transform={`translate(0 ${rise})`}><Podium7 x={worldX} y={350} scale={1.08}/>
 <path d={`M${worldX-32+m(f,137,156,0,70)} 242l-16 52`} stroke="#fff7c7" strokeWidth="7" opacity={Math.sin(Math.PI*m(f,137,156))}/></g>
 {Array.from({length:28},(_,i)=>{const y=30+(f*1.4+i*31)%340,x=worldX+Math.sin(i*7+f/23)*Math.min(130,y*.36);return <rect key={i} x={x} y={y} width="5" height="12" fill={colors8[i%4]} transform={`rotate(${f*2+i*27} ${x} ${y})`} opacity=".62"/>;})}
 </g>
 {!award?<Baton7 x={baton+42} y={292-Math.abs(Math.sin(f*.29))*14} angle={-13}/>:null}
 {[26,52,78].map(start=><g key={start} opacity={1-award}><Burst8 f={f} start={start} x={140+start*15+42} y={285}/><Sfx8 f={f} start={start} text="탁!" x={140+start*15+42} y={230} size={48}/></g>)}
 </svg>
 {[0,1,2,3].map(i=>{const t=Math.max(i*26-10,Math.min(f,(i+1)*26+10)),x=140+t*15+(i%2?27:-27);return <div key={i} style={{opacity:1-award}}><Runner8 i={i} x={x} foot={392} f={f}/></div>;})}
 <div style={{opacity:award}}><div style={{filter:'drop-shadow(3px -2px 7px #f6ce7855)'}}><X x={worldX-180} foot={403} size={2.1} angle={-.035}/></div></div>
 {[0,2,3].map((i,j)=><div key={i} style={{opacity:award*(1-m(f,156,190))}}><Runner8 i={i} x={1370+j*155-m(f,125,190,0,150)} foot={405+j*8} f={f*.45} dim={m(f,114,142)}/></div>)}
 </div>
 <Svg8>{[145,165,181].map((start,i)=>{const t=m(f,start,start+6);return <Spark8 key={start} x={120+i*275} y={222-i*7} r={12*Math.sin(Math.PI*t)} opacity={.45*Math.sin(Math.PI*t)}/>;})}
 <g transform={`translate(${-pan*1.4%300} 0)`} opacity=".36" style={{filter:'blur(2px)'}}><path d="M-200 503L1300 477" stroke="#a17eab" strokeWidth="16"/>{Array.from({length:7},(_,i)=><path key={i} d={`M${i*240} 492V600`} stroke="#291e3c" strokeWidth="23"/>)}</g>
 </Svg8><Air8 f={f}/><Vignette8/>
 </AbsoluteFill>;
};
