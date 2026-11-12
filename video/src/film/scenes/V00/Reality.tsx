import {AbsoluteFill} from 'remotion';
import {AI, Emote, XGlyph} from '../../../kit/chars';
import {ChalkLabel, ChalkStroke} from '../../../kit/chalk';
import {Blank, ChalkStick, ProofBlock} from '../../../kit/props';
import {SfxWord} from '../../../kit/sfx';
import {Shake} from '../../../kit/camera';
import {COLORS} from '../../../kit/tokens';
import {ageAt, aiPosition, mix, sfxFor, shotFor} from './design';
import {BlankAnchor, FirstQuestion, Notebook, Paper, RoomCamera, Scribbles, Seasons, Svg, Wall} from './ChalkRoom';

export const ShotSfx = ({id, frame, at, x, y, duration = 22}: {id: string; frame: number; at: number; x: number; y: number; duration?: number}) => {
  const word = sfxFor(id);
  return word && frame >= at && frame < at + duration ? <SfxWord word={word} frame={frame} start={at} x={x} y={y}/> : null;
};

const Calendar = ({frame}: {frame: number}) => {
  const phase = frame % 25, turn = mix(phase, 0, 18);
  return <Svg><g transform="translate(408 72)" stroke={COLORS.chalk} fill="none">
    <path d="M0 0H143V66H0ZM12 -6V7M129 -6V7M0 15H143" strokeWidth={2}/>
    {Array.from({length: 18}, (_, i) => <path key={i} d={`M${14 + i % 6 * 22} ${26 + Math.floor(i / 6) * 13}h9`} strokeWidth={2} opacity={.6}/>)}
    <g transform={`translate(${turn * 12} ${-turn * 25}) rotate(${-turn * 18} 70 0)`} opacity={1 - turn}>
      <path d="M0 15H143V66H0Z" fill={COLORS.board}/><path d="M14 30H128M14 45H102" opacity={.4}/>
    </g>
  </g></Svg>;
};

const Montage = ({frame}: {frame: number}) => {
  const age = ageAt(3, frame), cycle = frame % 75, ink = mix(cycle, 0, 45) * (1 - mix(cycle, 58, 74));
  return <RoomCamera frame={240 + frame}>
    <Wall frame={frame}/>
    <AbsoluteFill style={{background: COLORS.board}}/>
    <Svg><path d="M16 44H304V465H16ZM320 44H640V465H320ZM656 44H944V465H656Z" fill={COLORS.boardLight} stroke={COLORS.ink} strokeWidth={8}/>
      <path d="M308 44V465M648 44V465" stroke="#b6a4bf" strokeWidth={8}/></Svg>
    <Seasons frame={frame}/><Calendar frame={frame}/>
    <div style={{position: 'absolute', inset: 0, clipPath: 'inset(145px 330px 258px 330px)'}}><Scribbles frame={cycle * 2} density={ink}/></div>
    <BlankAnchor frame={240 + frame}/>
    <Svg><path d="M335 342H625M332 449H628" stroke={COLORS.chalk} strokeWidth={2} opacity={.4}/>
      {Array.from({length: 18}, (_, i) => <Notebook key={i} x={704 + i % 3 * 22} y={441 - i * 18}
        width={130} height={16} angle={Math.sin(i * 7) * 3} opacity={mix(frame, i * 6, i * 6 + 12)}/>)}
      <ChalkStroke d={`M492 ${365 + Math.floor(cycle / 18) * 15}q18 -10 34 2t33 0`} frame={cycle % 18} duration={16}/>
    </Svg>
    <XGlyph age={age} x={440} foot={444} scale={1.75} frame={240 + frame}/>
    <ChalkStick x={473 + Math.sin(frame / 4) * 7} y={370 + Math.floor(cycle / 18) * 15} length={mix(frame, 0, 149, 48, 27)} angle={-32} frame={frame}/>
  </RoomCamera>;
};

const Climb = ({frame}: {frame: number}) => {
  const cycle = frame < 60 ? frame : frame - 60, collapseAt = frame < 60 ? 50 : 55;
  const collapse = mix(cycle, collapseAt, collapseAt + (frame < 60 ? 9 : 18)), climb = mix(cycle, 0, collapseAt - 6);
  const x = 311 + 118 * climb + 15 * collapse, foot = 447 - 133 * climb + 133 * collapse;
  return <RoomCamera frame={390 + frame}>
    <Wall frame={frame}/><Scribbles frame={90}/>
    <Svg><path d="M274 42H686V467H274Z" fill={COLORS.board} stroke={COLORS.ink} strokeWidth={8}/>
      <path d="M282 49H678M282 459H678" stroke={COLORS.chalk} strokeWidth={1.2} opacity={.25}/>
      {Array.from({length: 28}, (_, i) => {
        const col = Math.floor(i / 7), row = i % 7;
        const fall = collapse * (20 + row * 8), build = frame >= 60 ? mix(cycle, row + col * 2, row + col * 2 + 12) : 1;
        return <Notebook key={i} x={300 + col * 37 + collapse * ((i % 3 - 1) * 44)}
          y={447 - row * 19 - col * 12 + fall} width={67} height={17}
          angle={collapse * (i % 2 ? 55 : -38)} opacity={build * (1 - collapse * .55)}/>;
      })}
      <path d="M430 259Q449 269 458 247" stroke={COLORS.chalk} fill="none" strokeDasharray="3 6" opacity={.32}/>
    </Svg>
    <BlankAnchor frame={390 + frame}/>
    <div style={{position: 'absolute', inset: 0, transform: `rotate(${collapse * 18}deg)`, transformOrigin: `${x}px ${foot}px`}}>
      <XGlyph age={ageAt(4, frame)} x={x} foot={foot - Math.abs(Math.sin(climb * Math.PI * 4)) * 10} scale={1.65} frame={390 + frame}/>
    </div>
    <ShotSfx id="V00_C04" frame={frame} at={50} x={525} y={330}/>
  </RoomCamera>;
};

const timerLabel = (frame: number) => {
  const [from, to] = shotFor('V00_C06').labels;
  const seconds = (s: string) => s.split(':').reduce((n, part) => n * 60 + Number(part), 0);
  const n = Math.floor(mix(frame, 35, 110, seconds(from), seconds(to)));
  return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60].map(v => String(v).padStart(2, String(0))).join(':');
};

const Machine = ({cut, frame}: {cut: number; frame: number}) => {
  const global = shotFor(`V00_C${String(cut).padStart(2, '0')}`).startInScene + frame;
  const filled = cut > 7 || (cut === 7 && frame >= 20), scan = cut === 6 ? mix(frame, 35, 110) : 1;
  const cool = cut === 8 ? mix(frame, 15, 74, 1, .18) : 1;
  return <RoomCamera frame={global} quiet={cut === 8}>
    <Wall frame={frame} lamp clock={cut === 6}/><Scribbles frame={90} density={.65}/>
    <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 ${600 - (72 + scan * 260)}px 0)`}}><Scribbles frame={100} blue/></div>
    <Svg>
      {cut === 6 && frame >= 35 && frame <= 110 && <>
        <path d={`M817 ${aiPosition(6, frame).y}L234 ${76 + scan * 256}H729Z`} fill={COLORS.ai} opacity={.1}/>
        <path d={`M234 ${76 + scan * 256}H728`} stroke={COLORS.aiLight} strokeWidth={3} opacity={.85}/>
      </>}
      <g opacity={cut === 8 ? cool : 1}>
        <rect x={373} y={357} width={112} height={26} fill="none" stroke={COLORS.chalk} strokeWidth={1.5} opacity={.4}/>
        <rect x={508} y={357} width={112} height={26} fill="none" stroke={COLORS.chalk} strokeWidth={1.5} opacity={.4}/>
        {(cut > 7 || cut === 7 && frame >= 70) && <rect x={552} y={361} width={18} height={18} fill={COLORS.ai}/>}
      </g>
    </Svg>
    <Shake frame={frame} start={cut === 7 ? 20 : -100} pixels={4}><BlankAnchor frame={global} filled={filled}/></Shake>
    {cut === 7 && frame < 20 && <ProofBlock x={447} y={mix(frame, 0, 20, 50, 180)} size={66} frame={frame}/>}
    <XGlyph age={1} x={286} foot={446} scale={1.48} frame={global}/>
    {cut < 8 && <ChalkStick x={325} y={405} length={22} angle={-30} frame={frame}/>}
    {(cut === 6 && frame >= 20 || cut === 7 || cut === 8 && frame < 23) &&
      <AI size={217} frame={frame} positionAt={f => aiPosition(cut, f)}/>}
    {cut === 6 && frame < 20 && <Svg><circle cx={902} cy={135} r={2 + mix(frame, 0, 20, 0, 4)} fill={COLORS.aiLight} opacity={mix(frame, 0, 10)}/></Svg>}
    {cut === 6 && <ChalkLabel text={timerLabel(frame)} x={638} y={392} frame={frame} start={35} color={COLORS.aiLight}/>}
    {cut >= 7 && <ChalkLabel text={shotFor('V00_C07').labels[0]} x={273} y={24} frame={cut === 8 ? 100 : frame} start={40} color={COLORS.aiLight}/>}
    {cut === 7 && <div style={{position: 'absolute', left: 625, top: 286, width: 168, height: 166,
      background: COLORS.board, border: `8px solid ${COLORS.ink}`, boxSizing: 'border-box'}}>
      <Blank x={34} y={35} width={68} height={68} frame={global}/>
      {filled && <ProofBlock x={40} y={41} size={68} frame={frame}/>}
      <svg width={152} height={150} style={{position: 'absolute'}}><path d="M12 14H37M12 14V39M140 136H115M140 136V111" stroke={COLORS.chalk} opacity={.3} fill="none"/></svg>
    </div>}
    {cut === 8 && <AbsoluteFill style={{background: COLORS.aiLight, opacity: .012 * cool + .003 * Math.sin(frame / 8)}}/>}
    <ShotSfx id={`V00_C${String(cut).padStart(2, '0')}`} frame={frame} at={20} x={cut === 6 ? 670 : 512} y={cut === 6 ? 202 : 151}/>
  </RoomCamera>;
};

export const Reality = ({cut, frame}: {cut: number; frame: number}) => {
  if (cut === 3) return <Montage frame={frame}/>;
  if (cut === 4) return <Climb frame={frame}/>;
  if (cut >= 6 && cut <= 8) return <Machine cut={cut} frame={frame}/>;
  const global = shotFor(`V00_C${String(cut).padStart(2, '0')}`).startInScene + frame;
  const zoom = cut === 1 ? mix(frame, 20, 80, 3, 1) : cut === 2 ? 1.08 : cut === 5 ? mix(frame, 0, 119, 1, 1.04) : cut === 9 ? 1.08 : mix(frame, 0, 104, 1.08, 1);
  const grey = cut === 9 ? mix(frame, 60, 119) : cut === 10 ? 1 : 0;
  return <AbsoluteFill style={{filter: grey ? `saturate(${1 - grey * .92})` : undefined}}>
    <RoomCamera frame={global} zoom={zoom} quiet={cut === 5}>
      <Wall frame={global} lamp={cut === 5}/>
      <Scribbles frame={cut === 1 ? frame - 20 : 90} density={cut === 5 ? .5 : .75} blue={cut >= 9}/>
      <BlankAnchor frame={global} filled={cut >= 9}/>
      {cut === 1 && <FirstQuestion frame={frame}/>}
      {cut === 1 && <XGlyph age={0} x={396} foot={439} scale={2} frame={frame < 80 ? 34 : (frame - 80) * 2}/>}
      {cut === 2 && <>
        <XGlyph age={0} x={396} foot={439 + Math.sin(mix(frame, 0, 30) * Math.PI) * 14} scale={2} frame={44}/>
        <ChalkStick x={mix(frame, 0, 30, 430, 428)} y={mix(frame, 0, 30, 430, 337) + (frame > 30 && frame < 90 ? Math.sin(frame / 4) * 2 : 0)}
          length={48} angle={mix(frame, 0, 30, 8, -38)} frame={frame}/>
        <Svg>{[0, 1, 2].map(i => <ChalkStroke key={i} d={`M448 ${337 + i * 18}q26 -14 43 0t43 0`} frame={frame} start={30 + i * 20} duration={20} width={2.5}/>)}</Svg>
        <Emote kind={frame < 95 ? '?' : '!'} x={369} y={320} frame={frame}/>
      </>}
      {cut === 5 && <>
        <Svg>{Array.from({length: 12}, (_, i) => <Notebook key={i} x={537 + i % 2 * 11} y={434 - i * 14} width={112} angle={i % 3 - 1}/>)}</Svg>
        <XGlyph age={1} x={401} foot={448} scale={1.75} frame={global}/>
        <ChalkStick x={450} y={422} length={22} angle={-15} frame={global}/>
        <AbsoluteFill style={{background: COLORS.chalk, opacity: .007 + .005 * Math.sin(frame / 8)}}/>
      </>}
      {cut === 9 && <>
        <XGlyph age={1} x={337} foot={443} scale={2.2} frame={global}/>
        {frame < 60 ? <ChalkStick x={435 - mix(frame, 0, 60, 0, 14)} y={mix(frame * frame, 0, 3600, 332, 424)} length={28} angle={mix(frame, 0, 60, -23, 103)} frame={frame}/>
          : <Svg>{Array.from({length: 12}, (_, i) => {const t = mix(frame, 60, 95), a = -Math.PI + i * Math.PI / 11;
            return <g key={i} transform={`translate(${433 + Math.cos(a) * t * (50 + i * 7)} ${447 + Math.sin(a) * 90 * t + 80 * t * t}) rotate(${i * 35 + t * 110})`} opacity={1 - mix(frame, 92, 119)}>
              <path d="M-3 -6L5 -5L3 6L-4 4Z" fill={COLORS.x}/></g>;})}
            <ellipse cx={432} cy={446} rx={mix(frame, 60, 88, 4, 115)} ry={mix(frame, 60, 88, 2, 19)} fill="none" stroke={COLORS.chalk} strokeWidth={3} opacity={1 - mix(frame, 60, 88)}/></Svg>}
        <ShotSfx id="V00_C09" frame={frame} at={60} x={505} y={358}/>
      </>}
      {cut === 10 && <>
        <Svg>{Array.from({length: 22}, (_, i) => {const p = mix(frame, i * 2, 100);
          return <Notebook key={i} x={535 + i % 3 * 12 + p * (i % 2 ? 120 : -110)} y={435 - i * 12 + p * i * 11} width={105} angle={p * (i % 2 ? 40 : -65)} opacity={1 - p * .65}/>;})}
          {Array.from({length: 18}, (_, i) => {const p = mix(frame, i, 104);return <Paper key={i}
            x={490 + Math.cos(i * 2.4 + p) * (80 + p * 290)} y={390 - p * (110 + i * 11)}
            angle={i * 32 + p * 100} scale={.5 + i % 3 * .15} opacity={mix(frame, i, i + 20) * .8}/>;})}</Svg>
        <XGlyph age={1} x={370} foot={447} scale={1.2} frame={global}/>
      </>}
      {cut === 1 && <AbsoluteFill style={{background: '#000', opacity: 1 - mix(frame, 0, 20)}}/>}
    </RoomCamera>
  </AbsoluteFill>;
};
