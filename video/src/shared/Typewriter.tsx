import {interpolate} from 'remotion';
import {font} from './Comic';
import {characterAge, type Beat5} from '../v00/beats5';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const Typewriter = ({beats,frame,bubble=false,opacity=1}:{beats:Beat5[];frame:number;bubble?:boolean;opacity?:number}) => {
  const active=beats.filter(b=>frame>=b.start);
  if(!active.length||opacity<=0)return null;
  return <div data-typewriter data-bubble={bubble||undefined} data-monologue={!bubble||undefined} style={{position:'absolute',
    left:bubble?44:120,right:bubble?66:120,bottom:bubble?112:24,padding:bubble?'9px 16px':'12px 20px',
    boxSizing:'border-box',border:bubble?'4px solid #22162e':undefined,borderRadius:bubble?38:0,
    background:bubble?'#fff4d7':'rgba(10,13,27,.78)',color:bubble?'#32203f':'#ecedf5',
    fontFamily:font,fontWeight:bubble?700:400,fontSize:bubble?28:26,lineHeight:1.3,textAlign:'center',opacity}}>
    {active.map((beat,row)=><div key={beat.id} data-beat={beat.id} style={{height:bubble?37:35,whiteSpace:'pre',opacity:row===active.length-1?1:.6}}>
      {Array.from(beat.text).map((char,i)=>{
        const age=characterAge(frame,beat,i);
        return <span key={i} data-character={i} style={{display:'inline-block',whiteSpace:'pre',visibility:age<0?'hidden':'visible',
          transform:`translateY(${interpolate(age,[0,3],[5,0],clamp)}px) scale(${interpolate(age,[0,3],[1.25,1],clamp)})`}}>{char}</span>;
      })}
    </div>)}
    {bubble?<svg width="32" height="20" style={{position:'absolute',left:24,bottom:-17,overflow:'visible'}}><path d="M0 0L16 16L32 0" fill="#fff4d7" stroke="#22162e" strokeWidth="4"/></svg>:null}
  </div>;
};
