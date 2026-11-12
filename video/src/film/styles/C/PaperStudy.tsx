import {AbsoluteFill} from 'remotion';
import {Actor, FallingChalk, Machine, Notebooks, Square, Svg, ease, type MomentProps} from '../shared';

export const PaperStudy = ({moment, frame: clock}: MomentProps) => {
  const frame = Math.floor(clock / 2) * 2;
  const jitter = Math.sin(frame * 1.7) * .65, slump = moment === 4 ? ease(frame, 76, 110) : 0;
  return <AbsoluteFill style={{background: '#d9c5a3'}}><Svg>
    <defs>
      <pattern id="c-craft" width={37} height={31} patternUnits="userSpaceOnUse"><path d="M2 4h6M19 20h8M9 29h2" stroke="#967e57" strokeWidth={.7} opacity={.16}/></pattern>
      <pattern id="c-grid" width={26} height={26} patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#958969" strokeWidth={.8} opacity={.29}/></pattern>
      <pattern id="c-rule" width={18} height={23} patternUnits="userSpaceOnUse"><path d="M0 22H18" stroke="#b8a57d" strokeWidth={.8}/></pattern>
    </defs>
    <rect width={960} height={600} fill="url(#c-craft)"/>
    <g transform={`translate(${jitter} ${Math.cos(frame * .9) * .35})`}>
      <path d="M151 69L826 46L839 354L826 368L812 361L801 369L786 363L770 370L162 379Z" fill="#5e4b30" opacity={.16} transform="translate(7 8)"/>
      <path d="M151 69L826 46L839 354L826 368L812 361L801 369L786 363L770 370L162 379Z" fill="#fff7e4"/>
      <path d="M160 76L816 54L829 353L171 369Z" fill="url(#c-grid)"/>
      <path d="M176 45L275 42L276 83L179 90ZM720 37L814 41L811 78L721 72Z" fill="#b79559" opacity={.48}/>
      <path d="M185 52L267 48M729 46L803 49" stroke="#f6e3b0" strokeWidth={1.4} opacity={.6}/>
      <g transform="translate(42 151) rotate(-8)">
        <path d="M0 0H165V252H0Z" fill="#685537" opacity={.13} transform="translate(5 7)"/>
        <path d="M0 0H165V252H0Z" fill="#eee0bd"/><path d="M0 0H165V252H0Z" fill="url(#c-rule)"/>
        <path d="M21 0V252" stroke="#ae8b63" strokeWidth={1}/>
        {Array.from({length: 7}, (_, i) => <circle key={i} cx={10} cy={19 + i * 34} r={4} fill="#c9b68e"/>)}
      </g>
      <path d="M233 442Q487 435 852 449L842 472L820 469L808 477L237 466Z" fill="#bca178" opacity={.8}/>
      <Square look="paper" moment={moment} frame={frame} cx={492} cy={213} size={104}/>
      {moment > 0 && <Notebooks look="paper" frame={frame} grow={moment === 1} x={640} y={433}/>}
      {moment === 1 && <g transform={`translate(276 ${117 + (frame % 28) * 1.7}) rotate(${frame % 28 - 14})`} opacity={1 - frame % 28 / 32}>
        <path d="M0 0H67V85H0Z" fill="#fff5da" stroke="#b7a47c"/><path d="M9 17h43M9 32h37M9 47h46M9 62h28" stroke="#ad9f80"/>
        <path d="M49 0v18h18" fill="#e1d0a5"/></g>}
      <g transform={`translate(0 ${slump * 3})`} style={{filter: 'drop-shadow(4px 5px 1px #5e4b3038)'}}>
        <Actor look="paper" moment={moment} frame={frame} x={388} foot={435} scale={1.08}/>
      </g>
      {moment < 4 && moment > 0 && <path d="M430 403l22 -12" stroke="#e2c065" strokeWidth={7}/>}
      {moment === 0 && <path d={`M418 374l${12 + Math.sin(frame / 11) * 3} -14l-4 25Z`} fill="#fff0a6" stroke="#b99b47" opacity={.8}/>}
      {moment === 3 && <Machine look="paper" frame={frame} cx={752} cy={172} size={171}/>}
      {moment === 4 && <FallingChalk look="paper" frame={frame} x={449} floor={441}/>}
      <path d={`M826 46L${826 - 19 - Math.sin(frame / 13) * 4} 78L829 81Z`} fill="#e3d6b7"/>
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M${225 + i * 65} ${471 + Math.sin(frame / 20 + i) * 1.2}l6 -3l5 2`} fill="none" stroke="#9a825c" strokeWidth={.7} opacity={.5}/>)}
    </g>
    <rect width={960} height={478} fill="#e2dccf" opacity={slump * .18}/>
  </Svg></AbsoluteFill>;
};
