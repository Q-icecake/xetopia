import {AbsoluteFill,Composition,Folder,useCurrentFrame} from 'remotion';
import {RealStudy} from './RealStudy';
import {REAL_IDS,REAL_NAMES,type RealId} from './model';
const RealCard=({id='R1'}:{id?:RealId})=>{
  const f=useCurrentFrame();return <AbsoluteFill style={{background:'#201c19',color:'#efefef',fontFamily:'Malgun Gothic, sans-serif',justifyContent:'center',padding:78}}>
    <div style={{fontSize:18,letterSpacing:3,color:'#b5a28c'}}>XETOPIA / A ROOM, EIGHT LIGHTS</div>
    <div style={{fontSize:46,fontWeight:700,marginTop:28}}><span style={{color:'#f0ce82',marginRight:22}}>{id}</span>{REAL_NAMES[id]}</div>
    <div style={{height:24,width:160+f*20,marginTop:38,background:'#e0cfb3'}}/>
    <div style={{fontSize:20,marginTop:28,color:'#b5a28c'}}>5 moments · 22.5 seconds · silent</div>
  </AbsoluteFill>;
};
// Deliberately one fixed comparison template, matching T05/T06/T07 registration.
export const RealStyles=()=><Folder name="T08-REAL">
  {REAL_IDS.map(id=><Composition key={id} id={id} component={RealStudy} durationInFrames={675} fps={30} width={960} height={600} defaultProps={{id}}/>)}
  {REAL_IDS.map(id=><Composition key={id} id={`CARD-${id}`} component={RealCard} durationInFrames={30} fps={30} width={960} height={600} defaultProps={{id}}/>)}
</Folder>;
