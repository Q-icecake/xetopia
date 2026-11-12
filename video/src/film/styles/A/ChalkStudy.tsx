import {AbsoluteFill} from 'remotion';
import {XGlyph} from '../../../kit/chars';
import {ChalkStick} from '../../../kit/props';
import {Reality} from '../../scenes/V00/Reality';
import {BlankAnchor, Notebook, RoomCamera, Scribbles, Seasons, Svg} from '../../scenes/V00/ChalkRoom';
import {type MomentProps, ageFor, tween} from '../shared';

export const ChalkStudy = ({moment, frame}: MomentProps) => {
  if (moment !== 1) return <Reality cut={[1, 3, 5, 7, 9][moment]} frame={moment === 3 ? frame : frame * 119 / 134}/>;
  // Existing three-panel language, compressed to this study's full-lifetime moment.
  return <RoomCamera frame={240 + frame}>
    <AbsoluteFill style={{background: '#18221f'}}/>
    <Svg><path d="M16 44H304V465H16ZM320 44H640V465H320ZM656 44H944V465H656Z" fill="#22302b" stroke="#281b30" strokeWidth={8}/></Svg>
    <Seasons frame={frame * 1.12}/>
    <div style={{position: 'absolute', inset: 0, clipPath: 'inset(65px 330px 258px 330px)'}}><Scribbles frame={frame % 67 * 2} density={.7}/></div>
    <BlankAnchor frame={frame + 240}/>
    <Svg>
      <g transform={`translate(407 62) rotate(${-tween(frame % 25, 0, 23, 0, 12)})`} fill="none" stroke="#f3efe6" strokeWidth={2}>
        <path d="M0 0H145V64H0ZM0 16H145M12 -6V7M133 -6V7"/>
        {Array.from({length: 18}, (_, i) => <path key={i} d={`M${14 + i % 6 * 22} ${28 + Math.floor(i / 6) * 12}h9`}/>)}</g>
      {Array.from({length: 18}, (_, i) => <Notebook key={i} x={704 + i % 3 * 22} y={441 - i * 18} width={130} height={16} angle={Math.sin(i * 7) * 3} opacity={tween(frame, i * 6, i * 6 + 12)}/>)}
    </Svg>
    <XGlyph age={ageFor(moment, frame)} x={440} foot={444} scale={1.75} frame={240 + frame}/>
    <ChalkStick x={473 + Math.sin(frame / 4) * 5 * (1 - ageFor(moment, frame))} y={396} length={tween(frame, 0, 112, 48, 22)} angle={-32} frame={frame}/>
  </RoomCamera>;
};
