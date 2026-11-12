import {interpolate} from 'remotion';
import {X,font,ink} from '../shared/Comic';
export const clamp7={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const mix7=(f:number,a:number,b:number,x=0,y=1)=>interpolate(f,[a,b],[x,y],clamp7);
export const pieceColors7=['#ff9bce','#77e6cf','#fff2bb','#bc8df0'];
export const Baton7=({x,y,angle=0,opacity=1}:{x:number;y:number;angle?:number;opacity?:number})=><g transform={`translate(${x} ${y}) rotate(${angle})`} opacity={opacity}>
  <rect x="-32" y="-8" width="64" height="16" rx="8" fill="#ffe36c" stroke={ink} strokeWidth="3"/>
  <path d="M-23 -3H23" stroke="#fff8c7" strokeWidth="3" strokeLinecap="round"/>
</g>;
export const Piece7=({x,y,color,angle=0,scale=1,opacity=1}:{x:number;y:number;color:string;angle?:number;scale?:number;opacity?:number})=><g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} opacity={opacity}>
  <path d="M-17 -7H9L18 -1L10 7H-17Z" fill={color} stroke={ink} strokeWidth="2.5" style={{filter:`drop-shadow(0 0 5px ${color})`}}/>
  <path d="M-12 -3H6" stroke="#fff7df" strokeWidth="2"/>
</g>;
export const Podium7=({x,y,scale=1,blue=false,silhouette=false}:{x:number;y:number;scale?:number;blue?:boolean;silhouette?:boolean})=><g transform={`translate(${x} ${y}) scale(${scale})`} opacity={silhouette?.45:1}>
  <path d="M-70 0H70L83 75H-83Z" fill={silhouette?'#2b253e':'#a88cbd'} stroke={ink} strokeWidth="6"/>
  <path d="M-70 0H70L49 -18H-49Z" fill="#e7d5e9" stroke={ink} strokeWidth="5"/>
  <path d="M-22 -84H22L15 -50L0 -40L-15 -50Z M-22 -77Q-48 -81 -35 -59L-15 -51 M22 -77Q48 -81 35 -59L15 -51 M0 -41V-23M-22 -21H22" fill="#efcf75" stroke={ink} strokeWidth="5" strokeLinejoin="round"/>
  {!silhouette?<><rect x="-54" y="19" width="108" height="40" rx="4" fill="#231f35" stroke="#f3dda4" strokeWidth="3"/><text x="0" y="49" textAnchor="middle" fontFamily={font} fontSize="35" fill={blue?'#75dcff':'#ffe7a0'}>∎</text></>:null}
</g>;
export const Slot7=({opacity=1}:{opacity?:number})=><g opacity={opacity}>
  <rect x="903" y="53" width="23" height="43" rx="10" fill="#251b3eaa" stroke="#ffeda6" strokeWidth="3" style={{filter:'drop-shadow(0 0 5px #ffe7a0)'}}/>
  <path d="M909 63V85M920 63V85" stroke="#ffeda6" strokeWidth="1.5"/>
</g>;
export const RelayTrack7=({frame,podium=false}:{frame:number;podium?:boolean})=>{
  const batonX=interpolate(frame,[12,38,64,90],[125,350,575,800],clamp7);
  const transfer=Math.min(2,Math.max(0,Math.floor((frame-12)/26)));
  const arc=Math.sin(Math.PI*mix7(frame,12+transfer*26,38+transfer*26))*48;
  const dim=podium?mix7(frame,105,120):0;
  return <>
    <svg width="936" height="576" style={{position:'absolute'}}>
      <defs><linearGradient id="relay-night7" x2="0" y2="1"><stop stopColor="#151525"/><stop offset="1" stopColor="#3e284b"/></linearGradient></defs>
      <rect width="936" height="576" fill="url(#relay-night7)"/>
      {podium?<path d="M300 0L240 355H462L395 0Z" fill="#ffedaa" opacity={.17*dim}/>:null}
      {[125,350,575,800].map((x,i)=><g key={x} opacity={podium&&i!==1?.4:1} style={{filter:podium&&i!==1?`grayscale(${dim})`:'none'}}>
        <path d={`M${x-80} 331H${x+85}M${x-80} 351H${x+85}`} stroke="#4c405e" strokeWidth="5"/>
        <path d={`M${x-80} 341H${x+85}`} stroke={batonX>=x-60?['#ee90c4','#ffe36c','#77e6cf','#fff2bb'][i]:'#534661'} strokeWidth="5" opacity={batonX>=x-60?.9:.3}/>
        <text x={x} y="390" textAnchor="middle" fill={podium&&i!==1?'#9d94a5':'#eee1d6'} fontFamily={font} fontSize="22">{['묻기','증명','잇기','풀어 주기'][i]}</text>
        {i===0?<text x={x} y={300-Math.abs(Math.sin(frame/9))*9} textAnchor="middle" fontFamily={font} fontWeight="900" fontSize="89" fill="#ff9bce" stroke={ink} strokeWidth="4" paintOrder="stroke">?</text>:null}
        {i===2?<text x={x} y={302-Math.abs(Math.sin(frame/9+2))*9} textAnchor="middle" fontFamily="serif" fontSize="102" fill="#77e6cf" stroke={ink} strokeWidth="4" paintOrder="stroke">∞</text>:null}
        {i===3?<path transform={`translate(${x} ${270-Math.abs(Math.sin(frame/9+3))*9})`} d="M-45 -25Q-55 -25 -55 0Q-55 26 -32 26H-5L-22 44L14 26H35Q55 26 55 0Q55 -25 35 -25Z" fill="#fff2bb" stroke={ink} strokeWidth="5"/>:null}
      </g>)}
      {!podium?<Baton7 x={batonX} y={211-arc} angle={-14+mix7(frame,12,90,0,28)}/>:null}
      {podium?<><path d="M685 190V359" stroke="#fff1cf" strokeWidth="6"/>{Array.from({length:8},(_,i)=><rect key={i} x={685+i%2*13} y={190+Math.floor(i/2)*13} width="13" height="13" fill={i%3?'#fff3db':'#29223c'}/>)}<Podium7 x={770} y={258} scale={1.05}/></>:null}
    </svg>
    <X x={350} foot={309-(podium?0:Math.abs(Math.sin(frame/9+1))*9)} size={2.2} angle={Math.sin(frame/15)*.035}/>
  </>;
};
