import {AbsoluteFill,interpolate,useCurrentFrame} from 'remotion';
import {ComicLayout,Panel,X,ink,font} from '../shared/Comic';
import {Typewriter} from '../shared/Typewriter';
import {Room,Core} from './Research';
import {splitBeats5} from './beats5';
import {v00} from './story';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
import {CalendarStack5} from './Research5';
// Same twenty-frame emphasis on both sides; desk contact stays at y=365.
const emphasis=(frame:number)=>1+.055*Math.sin(Math.PI*interpolate(frame,[140,160],[0,1],clamp));
const CalendarStack6=({frame}:{frame:number})=><svg width="580" height="576" style={{position:'absolute'}}>
  <g transform={`translate(112 363) scale(${emphasis(frame)})`}>
    <ellipse cx="0" cy="0" rx="65" ry="6" fill="#281b3066"/>
    {Array.from({length:24},(_,i)=><g key={i}>
      <path d={`M${-54+i%3*2} ${-i*6.5}l103 -3l10 -7l-108 -1Z`} fill={i%4===0?'#e4af61':'#f5dfb6'} stroke={ink} strokeWidth="2"/>
      <path d={`M-24 ${-i*6.5-5}h45`} stroke="#b8874c" strokeWidth="1.4"/>
    </g>)}
    <path d="M-15 -157H9L13 -4H-11Z" fill="#d68c35" stroke="#7f4d28" strokeWidth="2"/>
    <path d="M-6 -153L-3 -8" stroke="#ffd790" strokeWidth="4"/>
    <path d="M-50 -153v-11m20 11v-11m37 11v-11m30 11v-11" stroke={ink} strokeWidth="4"/>
  </g>
</svg>;
export const Research6=()=>{
  const frame=useCurrentFrame();
  const intrusion=interpolate(frame,[95,103],[0,1],clamp);
  // Slower replay of draft-4's room; the pen stops with the proof, not the AI entrance.
  const roomFrame=interpolate(frame,[0,95,140,164,209],[0,60,79,104,119],clamp);
  const coreFrame=interpolate(frame,[95,140,158,209],[50,57,80,105],clamp);
  return <AbsoluteFill style={{background:'#000'}}>
    <AbsoluteFill style={{opacity:interpolate(frame,[0,8],[0,1],clamp)}}><ComicLayout>
      <Panel x={12} y={12} width={936-356*intrusion} height={576}>
        <Room frame={roomFrame}/>{frame>=140?<CalendarStack6 frame={frame}/>:<CalendarStack5 progress={interpolate(frame,[0,95],[0,1],clamp)}/>}
        <X x={315} foot={350} size={2.8} angle={frame<158?Math.sin(frame*.3)*.035:0}/>
      </Panel>
      {frame>=95?<Panel x={960-356*intrusion} y={12} width={344} height={576}>
        {frame<140?<Core frame={coreFrame}/>:<><AbsoluteFill style={{background:'#102b48'}}/><div style={{position:'absolute',width:344,height:576,transform:'scale(.82)',transformOrigin:'50% 0'}}><Core frame={coreFrame}/></div></>}
        {frame>=140?<div data-short-timer style={{position:'absolute',top:355,left:34,width:276,height:70,boxSizing:'border-box',border:'3px solid #67ddff',background:'#0b2136',color:'#d4f7ff',fontFamily:font,fontSize:31,fontWeight:900,textAlign:'center',letterSpacing:3,transform:`scale(${emphasis(frame)})`,boxShadow:'0 0 12px #67ddff55'}}>
          00:40:00
          <div style={{position:'absolute',left:14,right:14,bottom:10,height:9,background:'#284962'}}><div style={{height:'100%',width:`${interpolate(frame,[140,148],[0,100],clamp)}%`,background:'#8aeaff'}}/></div>
        </div>:null}
      </Panel>:null}
      {frame>=160?<div style={{position:'absolute',left:46,top:32,width:868,boxSizing:'border-box',textAlign:'center',padding:'13px 0',border:`6px solid ${ink}`,background:'#a8ecff',color:'#123348',fontFamily:font,fontSize:32,fontWeight:700,transform:`scale(${interpolate(frame,[160,166],[1.08,1],clamp)})`,boxShadow:'7px 7px 0 #281b30'}}>PROOF COMPLETE: 00:40:00</div>:null}
    </ComicLayout></AbsoluteFill>
    <Typewriter frame={frame} beats={splitBeats5(v00.cuts[0].subtitle!,0)} opacity={interpolate(frame,[0,6],[0,1],clamp)}/>
  </AbsoluteFill>;
};
