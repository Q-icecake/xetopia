import {AbsoluteFill} from 'remotion';
import {SfxWord} from '../../../kit/sfx';
import {Actor, FallingChalk, Machine, Notebooks, Square, Svg, tween, ease, type MomentProps} from '../shared';

export const InkStudy = ({moment, frame}: MomentProps) => {
  const hit = moment === 3 && frame >= 88, fall = moment === 4;
  const quiet = moment === 2 || fall && frame > 100;
  const shake = hit && frame < 96 ? Math.sin((frame - 88) * 3) * 4 * (1 - (frame - 88) / 8) : 0;
  const loss = fall ? ease(frame, 76, 114) : 0;
  return <AbsoluteFill style={{background: '#e9e7df'}}>
    <Svg><defs>
      <pattern id="d-tone" width={8} height={8} patternUnits="userSpaceOnUse" patternTransform={`translate(${frame * .16} ${frame * .1})`}>
        <circle cx={4} cy={4} r={1.1} fill="#252923"/></pattern>
      <clipPath id="d-field"><path d="M24 54L920 28L944 453L30 473Z"/></clipPath>
    </defs>
    <g transform={`translate(${shake} 0)`}>
      <path d="M24 54L920 28L944 453L30 473Z" fill="#fffdf6" stroke="#252923" strokeWidth={9}/>
      <g clipPath="url(#d-field)">
        <path d="M24 54L232 48L132 467L30 473ZM744 32L920 28L944 453L834 458Z" fill="url(#d-tone)" opacity={quiet ? .35 : .8}/>
        <path d="M51 449L926 424" stroke="#252923" strokeWidth={5} opacity={1 - loss * .8}/>
        {moment === 1 && <><path d="M231 48L181 466M704 36L785 459" stroke="#252923" strokeWidth={8}/>
          <path d="M243 49L193 465M692 37L773 460" stroke="#fffdf6" strokeWidth={7}/></>}
        {!quiet && Array.from({length: 23}, (_, i) => {
          const a = i * Math.PI * 2 / 23, extent = moment === 3 && frame > 70 ? 1 : .38;
          const r1 = 150 + Math.sin(i * 3 + frame / 9) * 12, r2 = 490;
          return <path key={i} d={`M${493 + Math.cos(a) * r1} ${213 + Math.sin(a) * r1}L${493 + Math.cos(a) * r2} ${213 + Math.sin(a) * r2}`}
            stroke="#252923" strokeWidth={i % 3 ? 1 : 3} opacity={extent * .3 * (1 - loss)}/>;
        })}
        <Square look="ink" moment={moment} frame={frame} cx={493} cy={213} size={111}/>
        {moment > 0 && <Notebooks look="ink" frame={frame} grow={moment === 1} x={674} y={430}/>}
        <Actor look="ink" moment={moment} frame={frame} x={356} foot={435} scale={moment === 0 ? 1.12 : 1.08}/>
        {moment > 0 && moment < 4 && <path d="M402 394l24 -12" stroke="#f6cf3a" strokeWidth={9}/>}
        {moment === 1 && <g transform={`translate(297 ${100 + frame % 23 * 1.4}) rotate(${frame % 23})`} opacity={1 - tween(frame % 23, 10, 23)}>
          <path d="M-30 -25H30V30H-30Z" fill="#fffdf6" stroke="#252923" strokeWidth={3}/><path d="M-20 -10h40m-40 14h35m-35 14h29" stroke="#252923" strokeWidth={2}/></g>}
        {moment === 3 && <Machine look="ink" frame={frame} cx={765} cy={167} size={191}/>}
        {fall && <FallingChalk look="ink" frame={frame} x={431} floor={443}/>}
        {hit && <g fill="none" stroke="#252923" strokeWidth={5}>
          <path d="M551 158L589 117L577 97L620 57L638 38M552 268L598 298L589 323L657 356L648 393L708 444"/>
          <path d="M436 163L393 124L361 131L319 92L263 94L231 48"/>
        </g>}
        {quiet && <path d="M46 92L212 78L196 147L51 160Z" fill="url(#d-tone)" opacity={.5}/>} 
        <path d="M24 54L920 28L944 453L30 473Z" fill="url(#d-tone)" opacity={quiet ? .07 : .035}/>
      </g>
    </g>
    </Svg>
    {moment === 3 && frame >= 88 && frame < 110 && <SfxWord word="쨍!" frame={frame} start={88} x={580} y={290} size={66}/>}
    {moment === 4 && frame >= 76 && frame < 94 && <SfxWord word="탁!" frame={frame} start={76} x={500} y={347} size={58}/>}
  </AbsoluteFill>;
};
