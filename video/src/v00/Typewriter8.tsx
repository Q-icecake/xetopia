import {interpolate} from 'remotion';
import {font} from '../shared/Comic';
import {framesPerCharacter8 as framesPerCharacter7,beats8 as relayBeats} from './timing8';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const Typewriter8=({frame,bubble=false,opacity=1}:{frame:number;bubble?:boolean;opacity?:number})=>{
  const cut=frame<300?0:frame<630?1:2;
  const active=relayBeats.filter(b=>b.start<([300,630,960][cut])&&b.start>=([0,300,630][cut])&&frame>=b.start).slice(-3);
  if(opacity<=0)return null;
  return <div data-relay-caption style={{position:'absolute',left:bubble?44:120,right:bubble?66:120,bottom:bubble?112:24,padding:bubble?'9px 16px':'12px 20px',boxSizing:'border-box',border:bubble?'4px solid #22162e':undefined,borderRadius:bubble?38:0,background:bubble?'#fff4d7':'rgba(10,13,27,.78)',color:bubble?'#32203f':'#ecedf5',fontFamily:font,fontWeight:bubble?700:400,textAlign:'center',opacity}}>
    {active.map((beat,row)=>{
      const units=Array.from(beat.text).reduce((s,c)=>s+(/[\uac00-\ud7af]/.test(c)?1:c===' '?.34:.62),0);
      const fontSize=Math.min(bubble?28:26,(bubble?805:674)/units);
      return <div key={beat.id} data-beat={beat.id} style={{height:bubble?37:35,lineHeight:bubble?'37px':'35px',fontSize,whiteSpace:'pre',opacity:row===active.length-1?1:.6}}>
        {Array.from(beat.text).map((c,i)=>{const age=frame-beat.start-i*framesPerCharacter7;return <span key={i} style={{display:'inline-block',whiteSpace:'pre',visibility:age<0?'hidden':'visible',transform:`translateY(${interpolate(age,[0,3],[5,0],clamp)}px) scale(${interpolate(age,[0,3],[1.25,1],clamp)})`}}>{c}</span>;})}
      </div>;
    })}
    {bubble?<svg width="32" height="20" style={{position:'absolute',left:24,bottom:-17}}><path d="M0 0L16 16L32 0" fill="#fff4d7" stroke="#22162e" strokeWidth="4"/></svg>:null}
  </div>;
};
