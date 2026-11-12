import {interpolate,useVideoConfig} from 'remotion';
import {ComicLayout,Panel,font} from '../shared/Comic';
import {SleepEntry7,Falling7} from './DreamPrimitives7';
import {Gyaru} from './Gyaru';
import {Baton7,Piece7,pieceColors7,mix7,clamp7} from './RelayArt7';
const fragments=[[255,408],[455,402],[368,439],[518,435]];
export const Dream7=({frame}:{frame:number})=>{
  const {fps}=useVideoConfig();
  const legacy=interpolate(frame,[390,470,540,590,600,629],[210,300,400,450,470,509],clamp7);
  const impact=418,scatter=mix7(frame,impact,442);
  const suck=mix7(frame,516,539);
  const phase=(frame-600)/(.260*fps),land=phase>=0&&phase<1?Math.sin(Math.PI*phase)*(1-phase):0;
  const foot=mix7(frame,590,600,355,558);
  return <ComicLayout>
    {frame<590?<Panel x={12} y={12} width={936} height={576}>
      {frame<540?<SleepEntry7 frame={legacy}/>:<Falling7 frame={legacy}/>}
      <svg width="960" height="576" style={{position:'absolute'}}>
        {frame<impact?<Baton7 x={mix7(frame,394,impact,382,360)} y={mix7(frame,394,impact,323,418)} angle={mix7(frame,394,impact,-23,100)}/>:null}
        {frame>=impact&&frame<impact+12?<circle cx="360" cy="418" r={mix7(frame,impact,impact+12,8,70)} fill="none" stroke="#ffe7b0" strokeWidth={mix7(frame,impact,impact+12,5,0)} opacity={1-mix7(frame,impact,impact+12)}/>:null}
        {frame>=impact?fragments.map(([x,y],i)=>{
          const falling=frame>=540;
          const px=falling?mix7(frame,540,590,480+(i-1.5)*75,180+i*170):mix7(suck,0,1,360+(x-360)*scatter,480);
          const py=falling?mix7(frame,540,590,275+i*22,65+i*34):mix7(suck,0,1,418+(y-418)*scatter-Math.sin(scatter*Math.PI)*50,310);
          return <Piece7 key={i} x={px} y={py} color={pieceColors7[i]} angle={frame*2+i*70} scale={falling?1:1-suck*.7}/>;
        }):null}
      </svg>
    </Panel>:<>
      <Panel x={12} y={12} width={936} height={576} screenAligned><Gyaru zoom={mix7(frame,590,629,1,1.16)} focusX={mix7(frame,590,629,480,420)} focusY={mix7(frame,590,629,300,335)} foot={foot} land={land}/>
        <svg width="960" height="600" style={{position:'absolute'}}>{pieceColors7.map((color,i)=><Piece7 key={color} x={180+i*170} y={mix7(frame,590,612,65+i*34,-50)} color={color} angle={frame*2+i*70} opacity={1-mix7(frame,600,612)}/>)}</svg>
      </Panel>
      <Panel x={24} y={142} width={258} height={282} opacity={mix7(frame,590,596)}><Gyaru zoom={2.8} focusX={209} focusY={577} foot={foot} land={land}/></Panel>
      {frame>=600&&frame<615?<div style={{position:'absolute',left:156,top:202,fontFamily:font,fontSize:42,fontWeight:900,color:'#fff4d7',WebkitTextStroke:'2px #281b30',paintOrder:'stroke',transform:'rotate(-8deg)',opacity:1-mix7(frame,608,615)}}>퐁</div>:null}
    </>}
  </ComicLayout>;
};
