import {AbsoluteFill} from 'remotion';
import {ComicLayout,Panel,X,font,ink} from '../shared/Comic';
import {Room,Core} from './Research';
import {Calendar7} from './Calendar7';
import {Baton7,Podium7,RelayTrack7,mix7} from './RelayArt7';
import {gammaFrame7} from './relay-script';
export const Research7=({frame}:{frame:number})=>{
  if(frame<200)return <ComicLayout><Panel x={12} y={12} width={936} height={576}>
    <AbsoluteFill style={{opacity:mix7(frame,0,8),transform:frame<105?'none':`translateX(${-mix7(frame,105,125,0,24)}px) scale(${mix7(frame,105,125,1,1.035)})`,transformOrigin:'70% 50%'}}><RelayTrack7 frame={frame} podium={frame>=105}/></AbsoluteFill>
  </Panel></ComicLayout>;
  const ai=frame>=300;
  const roomFrame=ai?mix7(frame,300,350,79,104):mix7(frame,200,299,0,79);
  const coreFrame=mix7(frame,300,gammaFrame7,50,76);
  const race=mix7(frame,321,345),runnerX=110+race*420;
  const emphasis=1+.055*Math.sin(Math.PI*mix7(frame,300,320));
  return <ComicLayout>
    <Panel x={12} y={12} width={ai?580:936} height={576}>
      <Room frame={roomFrame}/>
      <div style={{position:'absolute',inset:0,transformOrigin:'112px 363px',transform:`scaleY(${ai?1:mix7(frame,200,280,.25,1)})`}}><Calendar7 frame={ai?140+frame-300:140}/></div>
      <X x={315} foot={350} size={2.8} angle={!ai?Math.sin(frame*.3)*.035:0}/>
      <svg width="936" height="576" style={{position:'absolute'}}>
        <Baton7 x={382} y={323} angle={-23}/>
        {!ai?<Podium7 x={790} y={290} scale={.8} silhouette/>:null}
        {ai?<>
          <path d="M75 414H550M75 437H550" stroke="#776784" strokeWidth="3"/>
          <text x="77" y="405" fill="#f5dda2" fontFamily={font} fontSize="17">증명</text>
          <path d="M498 393V443" stroke="#fff0d0" strokeWidth="5"/>
          <path d={`M${runnerX-110} 424H${runnerX}`} stroke="#56cfff" strokeWidth="13" opacity={race>0&&race<1?.7:.2}/>
          <g transform={`translate(${runnerX} 424)`}><path d="M0 -18L20 -8V13L0 23L-20 12V-9Z M-20 -9L0 2L20 -8M0 2V23" fill="#246eaa" stroke="#9ae8ff" strokeWidth="3"/><path d="M-12 -2L-6 2V10M7 -2V10L13 7" fill="none" stroke="#bdf5ff" strokeWidth="2"/></g>
          <rect x="490" y="225" width="65" height="48" rx="4" fill="#201d30" stroke={race>.925?'#79dfff':'#eddbac'} strokeWidth="3"/>
          <text x="522" y="261" textAnchor="middle" fontFamily={font} fontSize="37" fill={race>.925?'#79dfff':'#eddbac'}>∎</text>
        </>:null}
      </svg>
    </Panel>
    {ai?<Panel x={604} y={12} width={344} height={576}>
      <AbsoluteFill style={{background:'#102b48'}}/><div style={{position:'absolute',width:344,height:576,transform:'scale(.82)',transformOrigin:'50% 0'}}><Core frame={coreFrame}/></div>
      <div style={{position:'absolute',top:355,left:34,width:276,height:70,boxSizing:'border-box',border:'3px solid #67ddff',background:'#0b2136',color:'#d4f7ff',fontFamily:font,fontSize:31,fontWeight:900,textAlign:'center',letterSpacing:3,transform:`scale(${emphasis})`}}>00:40:00
        <div style={{position:'absolute',left:14,right:14,bottom:10,height:9,background:'#284962'}}><div data-progress7 style={{height:'100%',width:`${mix7(frame,300,gammaFrame7,0,100)}%`,background:'#8aeaff'}}/></div>
      </div>
    </Panel>:null}
    {frame>=gammaFrame7?<div style={{position:'absolute',left:46,top:32,width:868,boxSizing:'border-box',textAlign:'center',padding:'13px 0',border:`6px solid ${ink}`,background:'#a8ecff',color:'#123348',fontFamily:font,fontSize:32,fontWeight:700,transform:`scale(${mix7(frame,gammaFrame7,gammaFrame7+6,1.08,1)})`,boxShadow:'7px 7px 0 #281b30'}}>PROOF COMPLETE: 00:40:00</div>:null}
  </ComicLayout>;
};
