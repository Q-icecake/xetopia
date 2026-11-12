import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {X,font,ink} from '../shared/Comic';
import {mix7} from './RelayArt7';
export const m=mix7;
export const colors8=['#ff9bce','#ffe36c','#77e6cf','#fff2bb'];
export const Svg8=({children,height=600}:{children:ReactNode;height?:number})=><svg width="960" height={height} viewBox={`0 0 960 ${height}`} style={{position:'absolute',inset:0,overflow:'visible'}}>{children}</svg>;
export const Spark8=({x,y,r=10,color='#ffeab4',opacity=1}:{x:number;y:number;r?:number;color?:string;opacity?:number})=><path transform={`translate(${x} ${y}) scale(${r/10})`} d="M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z" fill={color} opacity={opacity}/>;
export const Burst8=({f,start,x,y,color='#ffeab4'}:{f:number;start:number;x:number;y:number;color?:string})=>{const t=m(f,start,start+14);return f<start||t>=1?null:<g opacity={1-t}>{Array.from({length:9},(_,i)=>{const a=i*Math.PI*2/9;return <Spark8 key={i} x={x+Math.cos(a)*(18+t*70)} y={y+Math.sin(a)*(18+t*70)} r={10*(1-t)+2} color={color}/>;})}</g>;};
export const Sfx8=({f,start,text,x,y,size=46,duration=17}:{f:number;start:number;text:'탁!'|'휙—!'|'쨍!'|'퐁'|'쏙';x:number;y:number;size?:number;duration?:number})=>{
 const t=f-start;if(t<0||t>=duration)return null;const scale=m(t,0,4,.4,1.1)-m(t,4,8,0,.1);
 return <g data-sfx8={text} transform={`translate(${x} ${y}) rotate(-9) scale(${scale})`} opacity={1-m(t,duration-6,duration)}><text textAnchor="middle" fontFamily={font} fontWeight="900" fontSize={size} fill="#fff0bd" stroke={ink} strokeWidth="7" paintOrder="stroke" strokeLinejoin="round">{text}</text></g>;
};
export const Air8=({f,dream=false,opacity=1}:{f:number;dream?:boolean;opacity?:number})=><Svg8><g opacity={opacity}>
 {Array.from({length:38},(_,i)=>{const layer=i%3+1,x=(i*113+f*.13*layer)%1020-30,y=600-((i*79+f*.27*layer)%660);return i%5===0?<Spark8 key={i} x={x} y={y} r={3+layer*2} color={dream?'#f3b6eb':'#ffe2a5'} opacity={.15+.18*(1+Math.sin(f/31+i))/2}/>:<circle key={i} cx={x} cy={y} r={layer*.9} fill={dream?'#f7b9ec':'#f4d7ac'} opacity={.15+layer*.055}/>;})}
 </g></Svg8>;
export const Vignette8=({opacity=1}:{opacity?:number})=><AbsoluteFill style={{pointerEvents:'none',opacity,background:'radial-gradient(ellipse at 50% 40%,transparent 35%,rgba(10,7,26,.55) 100%)'}}/>;
export const Panel8=({children,x=12,y=12,w=936,h=576,opacity=1,slide=0}:{children:ReactNode;x?:number;y?:number;w?:number;h?:number;opacity?:number;slide?:number})=><div style={{position:'absolute',left:x+slide,top:y,width:w,height:h,overflow:'hidden',background:'#151326',opacity,boxShadow:'5px 7px 0 #100a25',border:`6px solid ${ink}`,boxSizing:'border-box'}}>{children}</div>;
export const Runner8=({i,x,foot,f,size=1,dim=0}:{i:number;x:number;foot:number;f:number;size?:number;dim?:number})=>{
 const hop=Math.abs(Math.sin(f*.29+i)) * 18,angle=Math.sin(f*.29+i)*.04;
 if(i===1)return <X x={x} foot={foot-hop} size={2*size} angle={angle}/>;
 const elastic=1+Math.sin(f*.58+i)*.09;
 return <div style={{position:'absolute',left:x-48,top:foot-hop-86,width:96,height:88,transform:`rotate(${angle}rad) scale(${size/elastic},${size*elastic})`,transformOrigin:'50% 100%',filter:`grayscale(${dim})`,opacity:1-dim*.55}}><svg width="96" height="88">
 {i===3?<path d="M14 12Q4 12 4 36Q4 63 27 63H40L31 81L57 63H71Q92 63 92 36Q92 12 71 12Z" fill={colors8[i]} stroke={ink} strokeWidth="5"/>:<text x="48" y="72" textAnchor="middle" fill={colors8[i]} stroke={ink} strokeWidth="6" paintOrder="stroke" fontWeight="900" fontFamily={i===2?'serif':font} fontSize={i===2?94:86}>{i===0?'?':'∞'}</text>}
 </svg></div>;
};
export const Cube8=({x,y,size=1,f}:{x:number;y:number;size?:number;f:number})=><g transform={`translate(${x} ${y}) rotate(${Math.sin(f/17)*4}) scale(${size})`} style={{filter:'drop-shadow(0 0 9px #50cfff88)'}}>
 <path d="M0 -70L62 -37V34L0 70L-62 34V-37Z" fill="#175488" stroke="#a7f3ff" strokeWidth="4"/><path d="M0 -70L62 -37L0 0L-62 -37Z" fill="#46aadb"/><path d="M0 0V70L62 34V-37Z" fill="#227db5"/><path d="M-62 -37L0 0L62 -37M0 0V70" stroke="#c3f8ff" strokeWidth="3" fill="none"/>
 <path d="M-44 -17L-21 -5V24L-9 31M18 1V35L44 20V-11M-30 -39L0 -54L29 -38L6 -24" fill="none" stroke="#9bf0ff" strokeWidth="3"/>{[[-21,24],[18,35],[44,-11]].map(([a,b],i)=><circle key={i} cx={a} cy={b} r="4" fill="#d4fbff"/>)}
</g>;
