import {AbsoluteFill,interpolate} from 'remotion';
import {X,font,ink} from '../shared/Comic';
import {Baton7,Piece7,pieceColors7} from './RelayArt7';
import {LabScenery8} from './Research8';
import {Gyaru} from './Gyaru';
import {Air8,Burst8,Sfx8,Spark8,Svg8,Vignette8,m} from './Art8';
import {squash8,shake8} from './timing8';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const positions8=[[180,235],[600,250],[330,405],[760,405]];
export const Break8=({f}:{f:number})=>{
 const fall=m(f,394,418),scatter=m(f,418,444),grey=m(f,418,460),camera=m(f,390,426,0,-54);
 return <AbsoluteFill style={{background:'#252437'}}><div style={{position:'absolute',inset:0,transform:`translateY(${camera}px) scale(${m(f,390,430,1,1.1)})`,transformOrigin:'345px 370px'}}>
 <LabScenery8 f={300+f-390} collapse={grey}/><X x={315} foot={350} size={3.6} angle={Math.sin(f/26)*.025}/>
 <Svg8><text x="400" y="240" fontFamily={font} fontSize="38" fill="#ddd2d8">…</text>
 {f<418?<>{[3,2,1,0].map(i=>{const t=Math.max(0,fall-i*.09);return <Baton7 key={i} x={382-t*28} y={316+t*t*110} angle={-23+t*130} opacity={i===0?1:.08+(3-i)*.045}/>;})}
 {f>=414?<path d={`M350 ${316+fall*fall*110-8}l10 9l-6 6l11 8`} fill="none" stroke="#ffefd1" strokeWidth="4"/>:null}</>:null}
 {f>=418?<>
 <circle cx="356" cy="426" r={10+m(f,418,434,0,110)} fill="none" stroke="#f8d38e" strokeWidth={5*(1-m(f,418,434))} opacity={1-m(f,418,434)}/>
 {positions8.map(([x,y],i)=>{const px=356+(x-356)*scatter,py=426+(y-426)*scatter-Math.sin(Math.PI*scatter)*85+Math.sin((f-444)/18+i)*5;return <g key={i}>
 <path d={`M356 426Q${px-30} ${py+70} ${px} ${py}`} stroke={pieceColors7[i]} strokeWidth="6" fill="none" opacity={(1-scatter)*.5}/>
 <Piece7 x={px} y={py} color={pieceColors7[i]} angle={i*66+(f-418)*1.6} scale={1+scatter*(i%2?3.1:2.1)}/></g>;})}
 <Burst8 f={f} start={418} x={356} y={410}/><Sfx8 f={f} start={418} text="쨍!" x={490} y={340} size={76} duration={22}/>
 </>:null}</Svg8></div><Air8 f={f}/><Vignette8/>
 </AbsoluteFill>;
};

export const Vortex8=({f}:{f:number})=>{
 const opening=m(f,491,532),suck=m(f,503,539),cx=525,cy=285;
 return <AbsoluteFill style={{background:'radial-gradient(ellipse at 55% 48%,#643470,#211b39 72%)'}}>
 <div style={{position:'absolute',inset:0,transformOrigin:`${cx}px ${cy}px`,transform:`rotate(${-suck*42}deg) scale(${1-suck*.95})`,opacity:1-suck}}><LabScenery8 f={300} collapse={1} sleep={f-470}/></div>
 <Svg8>
 <g transform={`translate(${cx} ${cy+45})`} opacity={1-m(f,499,518)}><path d="M-110 -45L85 -52L114 42L-95 50Z" fill="#efe0c8" stroke={ink} strokeWidth="5"/><text x="-76" y="10" fill="#4b3d55" fontFamily="serif" fontSize="38">f(<tspan fill="#ffe36c" stroke="#b6863e" strokeWidth="1">x</tspan>) = ?</text></g>
 <g transform={`translate(${cx} ${cy}) scale(${.04+opening*1.2})`} opacity={opening}>
 <ellipse rx="270" ry="190" fill="#251833" stroke="#b27adc" strokeWidth="10"/>
 {Array.from({length:9},(_,i)=><ellipse key={i} rx={252-i*25} ry={176-i*17} fill="none" stroke={i%2?'#b678cf':'#8055b1'} strokeWidth={9-i*.6} strokeDasharray={`${100-i*7} 45`} transform={`rotate(${f*2.6+i*26})`}/>)}
 {Array.from({length:30},(_,i)=>{const a=i*2.4+f*.022,r=25+i*7;return <Spark8 key={i} x={Math.cos(a)*r} y={Math.sin(a)*r*.7} r={2+i%4} color="#e0c5f2" opacity={.8}/>;})}
 </g>
 {Array.from({length:16},(_,i)=>{
 const t=m(f,494+i*.9,538),a=i*2.4+t*5,r=(1-t)*(290+i%3*70),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.55;
 return <g key={i} transform={`translate(${x} ${y}) rotate(${a*57}) scale(${(1-t)*(i%3===0?1.1:.8)+.04})`} opacity={m(f,490,503)*(1-m(t,.88,1))}>
 {i%4===0?<><path d="M-19 -26H20L16 23H-16Z M20 -16Q45 -12 19 14" fill="#b88e91" stroke={ink} strokeWidth="4"/><ellipse cy="-26" rx="19" ry="5" fill="#483447"/></>:i%4===1?<><rect x="-32" y="-42" width="64" height="84" rx="4" fill="#8d9fbc" stroke={ink} strokeWidth="4"/><path d="M-21 -39V39M-12 -17H19" stroke="#e6d3b8" strokeWidth="3"/></>:<><rect x="-35" y="-40" width="70" height="80" fill="#e7d6bc" stroke={ink} strokeWidth="3"/><path d="M-23 -20H22M-23 0H22M-23 20H9" stroke="#b18c83" strokeWidth="3"/>{i%4===2?<path d="M-22 -37V-48M22 -37V-48" stroke={ink} strokeWidth="5"/>:null}</>}
 </g>;
 })}
 {pieceColors7.map((color,i)=>{const t=m(f,505+i*2,539),a=i*Math.PI/2+t*5,r=260*(1-t)+20,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.65;return <g key={color} opacity={1-m(t,.92,1)}>
 {[1,2,3,4].map(j=><path key={j} d={`M${cx+Math.cos(a-j*.14)*r} ${cy+Math.sin(a-j*.14)*r*.65}L${x} ${y}`} stroke={color} strokeWidth={9-j} opacity={.12}/>) }
 <Piece7 x={x} y={y} color={color} angle={a*57} scale={2.6*(1-t)+.15}/></g>;})}
 </Svg8>
 <X x={m(f,509,539,315,cx)} foot={m(f,509,539,365,cy)} size={m(f,509,539,3.4,.2)} angle={m(f,470,486,0,.45)-suck*.55}/>
 <Svg8>{[480,486,492].map((s,i)=>{const t=m(f,s,s+28);return <text key={s} x={377+i*24} y={250-t*46-i*17} fontFamily={font} fontWeight="900" fontSize={24+i*5} fill="#e6d5ee" opacity={Math.sin(Math.PI*t)} stroke={ink} strokeWidth="3" paintOrder="stroke">z</text>;})}</Svg8>
 <Air8 f={f} dream/><Vignette8/>
 </AbsoluteFill>;
};

export const Fall8=({f}:{f:number})=>{
 const map=m(f,581,600),x=interpolate(f,[540,575,590,600],[525,275,145,84],clamp),foot=interpolate(f,[540,560,575,590,600],[285,265,320,365,558],clamp),size=interpolate(f,[540,555,575,600],[.2,2.8,2.6,1],clamp);
 return <AbsoluteFill style={{background:'#342044',transform:`translateX(${shake8(f,600,4)}px)`}}>
 <Gyaru zoom={1} focusX={480} focusY={300} showX={false}/>
 <AbsoluteFill style={{opacity:1-map,background:'radial-gradient(ellipse at 43% 48%,#6b477f,#26213f 82%)'}}>
 <Svg8>{[0,1,2].map(layer=><g key={layer} opacity={.22+layer*.07}>
 {Array.from({length:6},(_,i)=>{const y=680-((f*(1.4+layer*1.1)+i*139)%850);return <g key={i} transform={`translate(${i%2?850-layer*20:90+layer*40} ${y})`}><ellipse rx={230-layer*26} ry={68+layer*9} fill={layer%2?'#b176ba':'#8d72b3'}/><ellipse cx="56" cy="-28" rx="110" ry="71" fill={layer%2?'#b176ba':'#8d72b3'}/></g>;})}</g>)}
 {Array.from({length:42},(_,i)=>{const px=(i*137)%960,py=680-((f-540)*(7+i%4*2)+i*43)%820;return <path key={i} d={`M${px} ${py}v${20+i%5*13}`} stroke={i%2?'#f2c7e8':'#c5c5f2'} strokeWidth={i%3===0?3:1} opacity=".3"/>;})}
 {Array.from({length:16},(_,i)=>{const px=60+i*61%870,py=620-((f-540)*3.6+i*67)%750,t=m(f,550+i,578+i);return <g key={i} transform={`translate(${px} ${py}) rotate(${f/3+i})`}><text fontSize="34" fontFamily="serif" fill="#dbbee1" opacity={1-t}>{['∫','Σ','π','√','∞'][i%5]}</text><Spark8 x={0} y={0} r={14} color="#ffb5dd" opacity={t}/></g>;})}</Svg8>
 </AbsoluteFill>
 <X x={x} foot={foot} size={size} angle={f<600?Math.sin((f-540)/15)*.045:0} land={squash8(f,600)}/>
 <Svg8>
 {f<578?<text x={x+m(f,563,575,130,0)} y={foot-4*size} textAnchor="middle" fontFamily="Georgia,serif" fontWeight="900" fontStyle="italic" fontSize={76*size} fill="#ffe36c" stroke={ink} strokeWidth={2*size} paintOrder="stroke" opacity={1-m(f,575,578)}>x</text>:null}
 {f>=575&&f<588?<circle cx={x} cy={foot-20*size} r={35+m(f,575,588,0,95)} fill="none" stroke="#f4d996" strokeWidth={5*(1-m(f,575,588))} opacity={1-m(f,575,588)}/>:null}
 <Burst8 f={f} start={575} x={275} y={270}/>
 {pieceColors7.map((color,i)=>{const t=m(f,594,625),px=m(t,0,1,x+(i-1.5)*90,180+i*205),py=m(t,0,1,foot-125,50+i*18);return <g key={i} opacity={1-m(f,618,630)}><path d={`M${px-45*(i-1.5)} ${py+75}Q${px-20} ${py+30} ${px} ${py}`} stroke={color} strokeWidth="5" fill="none" opacity=".45"/><Piece7 x={px} y={py} color={color} angle={f*2+i*60} scale={1.7}/><Spark8 x={px-14} y={py+40} r={6} color={color}/></g>;})}
 {f>=600?<g opacity={1-m(f,600,624)}><ellipse cx="84" cy="556" rx={18+m(f,600,624,0,95)} ry={5+m(f,600,624,0,23)} fill="none" stroke="#dfc5ce" strokeWidth="7"/>{[0,1,2,3,4].map(i=><circle key={i} cx={84+(i-2)*m(f,600,624,5,35)} cy={548-m(f,600,624,0,25)-i%2*7} r={m(f,600,624,4,15)} fill="#e3bed4" opacity=".4"/>)}</g>:null}
 <Sfx8 f={f} start={600} text="퐁" x={126} y={340} size={84} duration={24}/>
 </Svg8><Air8 f={f} dream/><Vignette8/>
 </AbsoluteFill>;
};
