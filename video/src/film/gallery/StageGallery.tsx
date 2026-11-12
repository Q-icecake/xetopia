import {AbsoluteFill, Composition, Folder, Sequence, Still, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage, STAGE_START, type MapName, type StageSelection} from '../../kit/stage';
import {STAGE_SAMPLES} from '../../kit/stage/samples';
import {XSprite} from '../../kit/chars';
import {X} from '../../shared/Comic';

const GalleryMap = ({map}: {map:MapName}) => {
  const frame=useCurrentFrame(),{fps}=useVideoConfig(),f=frame*30/fps;
  let selection: StageSelection;
  switch(map) {
    case 'gyaru': selection={map,state:{chests:[f>=18,f>=42],exitGroove:f<18?0:f<42?.5:1}}; break;
    case 'island': selection={map,state:{chests:[f>=15,f>=30],bridgeProgress:f<30?0:Math.min(1,(f-30)/18)}}; break;
    case 'ice': selection={map,state:{chests:[f>=15,f>=30],wallOpen:f>=48}}; break;
    case 'horror': selection={map,state:{chests:[f>=24,f>=42],bridge:f>=12}}; break;
    case 'boss': selection={map,state:{windows:f>=42?'open':'closed',guardian:f<42}}; break;
  }
  const progressAt={gyaru:18,island:15,ice:15,horror:12,boss:42}[map];
  const completeAt=map==='island'||map==='ice'?48:42;
  // Slow 1.5%/second demo camera. Stills and reference comparisons always use zoom 1.
  return <AbsoluteFill>
    <Stage {...selection} camera={{zoom:1+f*.0005}}>
      {map!=='boss' && <XSprite {...STAGE_START[map]} frame={f} showEmote={false}/>}
    </Stage>
    <div style={{position:'absolute',left:16,top:16,padding:'7px 12px',borderRadius:4,
      background:'#151323dd',color:'#f3efe6',fontFamily:'"Malgun Gothic", sans-serif',fontSize:20}}>
      {map.toUpperCase()} / {f<progressAt?'BASE':f<completeAt?'PROGRESS':'COMPLETE'}
    </div>
  </AbsoluteFill>;
};
export const StageGallery = () => {
  const {fps}=useVideoConfig();
  return <AbsoluteFill>
    <Sequence from={0} durationInFrames={2*fps} premountFor={fps}><GalleryMap map="gyaru"/></Sequence>
    <Sequence from={2*fps} durationInFrames={2*fps} premountFor={fps}><GalleryMap map="island"/></Sequence>
    <Sequence from={4*fps} durationInFrames={2*fps} premountFor={fps}><GalleryMap map="ice"/></Sequence>
    <Sequence from={6*fps} durationInFrames={2*fps} premountFor={fps}><GalleryMap map="horror"/></Sequence>
    <Sequence from={8*fps} durationInFrames={2*fps} premountFor={fps}><GalleryMap map="boss"/></Sequence>
  </AbsoluteFill>;
};
export const StageStill = ({sample='gyaru_base'}: {sample?:string}) => {
  const s=STAGE_SAMPLES.find(item=>item.name===sample);
  if(!s) throw Error(`Unknown stage sample: ${sample}`);
  // Use the exact legacy X for the pixel contract; XSprite deliberately adds breathing/pixelated sampling.
  return <Stage {...s} frame={s.frame??0}>
    {s.referenceX && <X {...STAGE_START.gyaru}/>}
  </Stage>;
};
export const StageCompositions = () => <Folder name="Stages">
  <Composition id="STAGE-GALLERY" component={StageGallery} width={960} height={600} fps={30} durationInFrames={300}/>
  <Still id="STAGE-STILL" component={StageStill} width={960} height={600} defaultProps={{sample:'gyaru_base'}}/>
</Folder>;
