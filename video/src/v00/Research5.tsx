import {AbsoluteFill,interpolate,useCurrentFrame} from 'remotion';
import {ComicLayout,Panel,X,ink,font} from '../shared/Comic';
import {Typewriter} from '../shared/Typewriter';
import {Room,Core} from './Research';
import {splitBeats5} from './beats5';
import {v00} from './story';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const CalendarStack5=({progress=1}:{progress?:number})=><svg width="960" height="576" style={{position:'absolute'}}>
  {Array.from({length:Math.floor(progress*24)},(_,i)=><path key={i} d={`M${488+i%3*2} ${252-i*3}l65 -3l8 6l-72 3Z`} fill="#eee0c7" stroke={ink} strokeWidth="1.6"/>)}
  <path d="M522 148Q553 165 528 180" fill="none" stroke="#e9cfad" strokeWidth="3" opacity={progress<1?1:0}/>
</svg>;
export const Research5=()=>{
  const frame=useCurrentFrame();
  const intrusion=interpolate(frame,[95,103],[0,1],clamp);
  // Slower replay of draft-4's room; the pen stops with the proof, not the AI entrance.
  const roomFrame=interpolate(frame,[0,95,140,164,209],[0,60,79,104,119],clamp);
  const coreFrame=interpolate(frame,[95,140,158,209],[50,57,80,105],clamp);
  return <AbsoluteFill style={{background:'#000'}}>
    <AbsoluteFill style={{opacity:interpolate(frame,[0,8],[0,1],clamp)}}><ComicLayout>
      <Panel x={12} y={12} width={936-356*intrusion} height={576}>
        <Room frame={roomFrame}/><CalendarStack5 progress={interpolate(frame,[0,95],[0,1],clamp)}/>
        <X x={315} foot={350} size={2.8} angle={frame<158?Math.sin(frame*.3)*.035:0}/>
      </Panel>
      {frame>=95?<Panel x={960-356*intrusion} y={12} width={344} height={576}>
        <Core frame={coreFrame}/>
        {frame>=140?<div style={{position:'absolute',top:410,left:38,color:'#bcefff',fontFamily:font,fontSize:25,fontWeight:700}}>00:40:00</div>:null}
      </Panel>:null}
      {frame>=160?<div style={{position:'absolute',left:46,top:32,width:868,boxSizing:'border-box',textAlign:'center',padding:'13px 0',border:`6px solid ${ink}`,background:'#a8ecff',color:'#123348',fontFamily:font,fontSize:32,fontWeight:700,transform:`scale(${interpolate(frame,[160,166],[1.08,1],clamp)})`,boxShadow:'7px 7px 0 #281b30'}}>PROOF COMPLETE: 00:40:00</div>:null}
    </ComicLayout></AbsoluteFill>
    <Typewriter frame={frame} beats={splitBeats5(v00.cuts[0].subtitle!,0)} opacity={interpolate(frame,[0,6],[0,1],clamp)}/>
  </AbsoluteFill>;
};
