import {interpolate} from 'remotion';
import {ink} from '../shared/Comic';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
// Same twenty-frame emphasis on both sides; desk contact stays at y=365.
const emphasis=(frame:number)=>1+.055*Math.sin(Math.PI*interpolate(frame,[140,160],[0,1],clamp));
export const Calendar7=({frame}:{frame:number})=><svg width="580" height="576" style={{position:'absolute'}}>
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
