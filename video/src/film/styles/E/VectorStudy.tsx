import {AbsoluteFill} from 'remotion';
import {Actor, FallingChalk, Machine, Notebooks, Square, Svg, ease, type MomentProps} from '../shared';

export const VectorStudy = ({moment, frame}: MomentProps) => {
  const loss = moment === 4 ? ease(frame, 76, 116) : 0;
  const breath = Math.sin(frame / 18);
  return <AbsoluteFill style={{background: '#f4f1e8'}}><Svg>
    <defs><pattern id="e-grid" width={44} height={44} patternUnits="userSpaceOnUse" patternTransform={`translate(${frame * .8} ${frame * .3})`}>
      <path d="M44 0H0V44" fill="none" stroke="#30352f" strokeWidth={.7} opacity={.11}/></pattern></defs>
    <rect x={44} y={44} width={872} height={396} fill="url(#e-grid)"/>
    <rect x={164} y={76} width={632} height={242} fill="#f4f1e8"/>
    <path d="M164 76h36m-36 0v36M796 76h-36m36 0v36M164 318h36m-36 0v-36M796 318h-36m36 0v-36" fill="none" stroke="#30352f" strokeWidth={1} opacity={.25}/>
    <Square look="vector" moment={moment} frame={frame} cx={480} cy={203} size={104}/>
    <path d="M216 443H790" stroke="#30352f" strokeWidth={1.6} opacity={.45 - loss * .28}/>
    <g opacity={1 - loss * .3}>
      {moment > 0 && <Notebooks look="vector" frame={frame} grow={moment === 1} x={639} y={425}/>}
      <Actor look="vector" moment={moment} frame={frame} x={moment === 0 ? 410 : 397} foot={434} scale={1.07}/>
      {moment < 4 && moment > 0 && <rect x={440} y={391} width={26} height={7} rx={3} fill="#d4b945" transform="rotate(-24 440 391)"/>}
    </g>
    {moment === 1 && <g transform={`translate(285 ${124 + ease(frame % 32, 0, 31) * 98})`} opacity={1 - ease(frame % 32, 15, 31)}>
      <rect x={-26} y={-31} width={52} height={62} rx={8 - ease(frame % 32, 0, 31) * 8} fill="#f4f1e8" stroke="#30352f" strokeWidth={1}/>
      <path d="M-15 -15h30m-30 15h30m-30 15h20" stroke="#30352f" strokeWidth={1} opacity={.5}/></g>}
    {moment === 3 && <Machine look="vector" frame={frame} cx={758} cy={179} size={165}/>}
    {moment === 4 && <FallingChalk look="vector" frame={frame} x={464} floor={439}/>}
    <path d={`M${262 - breath * 2} 459H${686 + breath * 2}`} stroke="#30352f" strokeWidth={.7} opacity={.2}/>
  </Svg></AbsoluteFill>;
};
