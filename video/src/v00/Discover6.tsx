import {AbsoluteFill,interpolate,useCurrentFrame,useVideoConfig} from 'remotion';
import {ComicLayout,Panel} from '../shared/Comic';
import {Typewriter} from '../shared/Typewriter';
import {Gyaru} from './Gyaru';
import {splitBeats5} from './beats5';
import {v00} from './story';
import {Discover5} from './Discover5';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const Discover6=()=>{
  const frame=useCurrentFrame()+510,{fps}=useVideoConfig();
  const restore=interpolate(frame,[700,719],[0,1],clamp);
  const zoom=interpolate(frame,[510,570,600,640,700,719],[1.16,1.16,1.2,1.16,1.16,1],clamp);
  const focusX=interpolate(frame,[510,570,600,640,700,719],[420,420,450,420,420,480],clamp);
  const focusY=interpolate(frame,[510,570,600,640,700,719],[335,335,300,335,335,300],clamp);
  const phase=(frame-532)/(.260*fps),land=phase>=0&&phase<1?Math.sin(Math.PI*phase)*(1-phase):0;
  const angle=interpolate(frame,[510,522,532,543,555,640,675,690,700,719],[0,-.045,.045,-.025,0,0,-.035,-.02,0,0],clamp);
  const highlight=frame<660?0:frame<679?1:2;
  const targets=[[400,387],[816,83],[916,77]];
  const target=targets[highlight];
  // Keep the unmodified B3a render tree, including compositor layers, exactly intact.
  if(frame<570)return <Discover5/>;
  return <ComicLayout>
    <Panel x={12*(1-restore)} y={12*(1-restore)} width={936+24*restore} height={576+24*restore} border={8*(1-restore)} screenAligned>
      <Gyaru zoom={zoom} focusX={focusX} focusY={focusY} mood={1-restore} angle={angle} land={land}/>
      <AbsoluteFill style={{transformOrigin:'0 0',transform:`translate(${480-focusX*zoom}px,${300-focusY*zoom}px) scale(${zoom})`}}>
        <svg data-path-effects width="960" height="600" style={{position:'absolute',opacity:1-restore}}>
          {/* Existing upper-step2 end, upper platform end, lava gap. Effects only. */}
          {[[141,216],[714,192],[640,558]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}
            opacity={interpolate(frame,[570+i*14,578+i*14],[0,1],clamp)}>
            <path d="M-108 -6H-19M22 -6H65" fill="none" stroke="#1d1328" strokeWidth="13"/>
            <path d="M-108 -6H-19M22 -6H65" fill="none" stroke="#efb5ff" strokeWidth="6" strokeDasharray="13 10"/>
            <path d="M-8 -29L6 -14L-9 -2L8 11L-7 26L8 42" fill="none" stroke="#281b30" strokeWidth="13" strokeLinejoin="round"/>
            <path d="M-8 -29L6 -14L-9 -2L8 11L-7 26L8 42" fill="none" stroke="#ffcbf4" strokeWidth="6" strokeLinejoin="round"
              style={{filter:'drop-shadow(0 0 4px #d978f8)'}}/>
            <g transform={i===2?'translate(110 -32) scale(2.5)':'translate(-53 -58) scale(2.5)'}>
              <path d="M-9 0a9 9 0 1 1 18 0q0 6 -5 10h-8q-5 -4 -5 -10M-4 15h8M-3 19h6" fill="#302538" stroke="#a99bab" strokeWidth="2.5"/>
              <path d="M-14 -13L14 15" stroke="#21152b" strokeWidth="6"/><path d="M-14 -13L14 15" stroke="#bfaac5" strokeWidth="2"/>
            </g>
          </g>)}
        </svg>
        {frame>=640&&frame<719?<svg width="960" height="600" style={{position:'absolute',opacity:(1-restore)*.8}}>
          <ellipse cx={target[0]} cy={target[1]} rx="38" ry="33" fill="#ffe59a22" stroke="#ffe1a2" strokeWidth="3"/>
        </svg>:null}
      </AbsoluteFill>
    </Panel>
    {frame<570?<Panel x={24} y={142} width={258} height={200} opacity={interpolate(frame,[510,565,569],[1,1,0],clamp)}>
      <Gyaru zoom={2.8} focusX={209} focusY={602} land={land} angle={angle}/>
    </Panel>:null}
    {frame>=640&&frame<719?<Panel x={520+440*restore} y={24} width={416} height={252} opacity={interpolate(frame,[640,646],[0,1],clamp)*(1-restore)}>
      <Gyaru zoom={2} showX={false} mood={1-restore} focusX={target[0]+136} focusY={target[1]+87}/>
    </Panel>:null}
    <Typewriter frame={frame} bubble beats={splitBeats5(v00.cuts[2].dialogue[0].text,2)} opacity={1-restore}/>
  </ComicLayout>;
};
