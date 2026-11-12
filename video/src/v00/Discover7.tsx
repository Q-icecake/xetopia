import {AbsoluteFill,Freeze,interpolate,useVideoConfig} from 'remotion';
import {ComicLayout,Panel} from '../shared/Comic';
import {Gyaru} from './Gyaru';
import {Discover6} from './Discover6';
import {Piece7,Slot7,mix7,clamp7} from './RelayArt7';
export const Discover7=({frame}:{frame:number})=>{
  const {fps}=useVideoConfig();
  // Reuse the actual prior scene tree at its last frame, never an imported still.
  if(frame===899)return <Freeze frame={209}><Discover6/></Freeze>;
  const restore=mix7(frame,880,899),zoom=interpolate(frame,[630,700,730,790,820,880,899],[1.16,1.16,1,1,1.16,1.16,1],clamp7);
  const focusX=interpolate(frame,[630,700,730,790,820,880,899],[420,420,480,480,420,420,480],clamp7);
  const focusY=interpolate(frame,[630,700,730,790,820,880,899],[335,335,300,300,335,335,300],clamp7);
  const phase=(frame-652)/(.260*fps),land=phase>=0&&phase<1?Math.sin(Math.PI*phase)*(1-phase):0;
  const angle=interpolate(frame,[630,642,652,663,675,800,845,865,880,899],[0,-.045,.045,-.025,0,0,-.035,-.02,0,0],clamp7);
  const targets=[[400,387],[816,83],[916,77]],target=targets[frame<827?0:frame<853?1:2];
  const pathStart=mix7(frame,700,719),pathEnd=mix7(frame,720,742);
  const effects=<svg width="960" height="600" style={{position:'absolute',opacity:1-restore}}>
    {frame>=700?<>
      <path d="M84 550H300" stroke="#ffdc93" strokeWidth="6" pathLength="1" strokeDasharray="1" strokeDashoffset={1-pathStart} fill="none" style={{filter:'drop-shadow(0 0 4px #ffd680)'}}/>
      <path d="M330 550H620 M93 470H422 M185 400H605 M175 184H690 M730 96H880" stroke="#251c34" strokeWidth="12" fill="none" opacity={pathEnd}/>
      <path d="M330 550H620 M93 470H422 M185 400H605 M175 184H690 M730 96H880" stroke="#84718d" strokeWidth="5" strokeDasharray="13 12" fill="none" opacity={pathEnd}/>
      <Slot7 opacity={mix7(frame,724,738)}/>
      {[0,1].map(i=>{
        const start=744+i*10,arrive=777+i*10,t=mix7(frame,start,arrive),[tx,ty]=targets[i];
        const flash=frame>=arrive&&frame<arrive+10?Math.sin(Math.PI*(frame-arrive)/10):0;
        return <g key={i}>
          {frame>=start&&frame<arrive?<Piece7 x={mix7(t,0,1,i?680:270,tx)} y={mix7(t,0,1,-10,ty)-Math.sin(t*Math.PI)*16} color="#ff9bce" angle={(1-t)*(i?120:-120)} scale={1.2-.65*t}/>:null}
          {flash>0?<ellipse cx={tx} cy={ty} rx={30+flash*12} ry={27+flash*9} fill="#ffb0dd" fillOpacity={flash*.28} stroke="#ffe5f5" strokeWidth={flash*4} opacity={flash}/>:null}
        </g>;
      })}
    </>:null}
    {frame>=790?<ellipse cx={target[0]} cy={target[1]} rx="38" ry="33" fill="#ffe59a22" stroke="#ffe1a2" strokeWidth="3"/>:null}
  </svg>;
  return <ComicLayout>
    <Panel x={12*(1-restore)} y={12*(1-restore)} width={936+24*restore} height={576+24*restore} border={8*(1-restore)} screenAligned>
      <Gyaru zoom={zoom} focusX={focusX} focusY={focusY} mood={1-restore} angle={angle} land={land}/>
      <AbsoluteFill style={{transformOrigin:'0 0',transform:`translate(${480-focusX*zoom}px,${300-focusY*zoom}px) scale(${zoom})`}}>{effects}</AbsoluteFill>
    </Panel>
    {frame<700?<Panel x={24} y={142} width={258} height={200} opacity={1-mix7(frame,692,699)}><Gyaru zoom={2.8} focusX={209} focusY={602} land={land} angle={angle}/></Panel>:null}
    {frame>=790?<Panel x={520+440*restore} y={24} width={416} height={252} opacity={mix7(frame,790,796)*(1-restore)}>
      <Gyaru zoom={2} showX={false} mood={1-restore} focusX={target[0]+136} focusY={target[1]+87}/>
      <AbsoluteFill style={{transformOrigin:'0 0',transform:`translate(${480-(target[0]+136)*2}px,${300-(target[1]+87)*2}px) scale(2)`}}><svg width="960" height="600"><Slot7/></svg></AbsoluteFill>
    </Panel>:null}
  </ComicLayout>;
};
