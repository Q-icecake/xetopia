import {AbsoluteFill} from 'remotion';
import {Actor, Dust, FallingChalk, Machine, Notebooks, Square, Svg, ease, type MomentProps} from '../shared';

export const LightStudy = ({moment, frame}: MomentProps) => {
  const cool = moment === 3 ? ease(frame, 74, 100) : moment === 4 ? .35 : 0;
  const dim = moment === 4 ? 1 - ease(frame, 76, 112) * .42 : 1;
  const zoom = moment < 2 ? 1 + frame / 134 * .018 : 1;
  const breath = .9 + Math.sin(frame / 19) * .045;
  return <AbsoluteFill style={{background: '#090b0b'}}>
    <Svg><defs>
      <linearGradient id="b-cone" x1="0" x2="0" y2="1"><stop stopColor="#ead3a4" stopOpacity={.24}/><stop offset={1} stopColor="#ba9b60" stopOpacity={.035}/></linearGradient>
      <radialGradient id="b-pool"><stop stopColor="#dbc78a" stopOpacity={.21}/><stop offset={1} stopColor="#cbb074" stopOpacity={0}/></radialGradient>
      <linearGradient id="b-blue"><stop stopColor="#4aa8ff" stopOpacity={0}/><stop offset={1} stopColor="#4aa8ff" stopOpacity={.22}/></linearGradient>
      <pattern id="b-grain" width={47} height={43} patternUnits="userSpaceOnUse" patternTransform={`translate(${frame % 7} ${frame % 5})`}>
        <path d="M2 7h1M19 26h2M41 15h1M30 37h1M10 32h1" stroke="#fff4df" strokeWidth={.65} opacity={.17}/></pattern>
      <clipPath id="b-lit"><path d="M469 77L202 461H754L497 77Z"/></clipPath>
    </defs>
    <g transform={`translate(480 220) scale(${zoom}) translate(-480 -220)`}>
      <path d="M188 466H869L960 509H0Z" fill="#10120f"/>
      <path d="M168 52H786V330H168Z" fill="#0d100e" stroke="#343a2b" strokeWidth={1}/>
      <path d="M176 59H778M778 59V323" fill="none" stroke="#9a8c60" opacity={.2}/>
      <g opacity={dim * breath}>
        <path d="M469 77L202 461H754L497 77Z" fill="url(#b-cone)"/>
        <ellipse cx={478} cy={444} rx={284} ry={43} fill="url(#b-pool)"/>
        <path d="M483 0V57M451 78L471 55H494L513 78Z" stroke="#6f6347" strokeWidth={2} fill="#181b15"/>
        <path d="M455 79H510" stroke="#f5dca0" strokeWidth={3}/>
      </g>
      <path d="M0 418L960 400V475H0Z" fill="url(#b-blue)" opacity={cool}/>
      <rect width={960} height={470} fill="url(#b-blue)" opacity={cool}/>
      <Square look="noir" moment={moment} frame={frame} cx={490} cy={214} size={102}/>
      {moment > 0 && <Notebooks look="noir" frame={frame} grow={moment === 1} x={606} y={434}/>}
      <Actor look="noir" moment={moment} frame={frame} x={moment === 0 ? 397 : 384} foot={440} scale={moment === 0 ? 1.04 : .97}/>
      {moment < 4 && moment > 0 && <path d="M419 401l16 -10" stroke="#ccb36c" strokeWidth={5} strokeLinecap="round"/>}
      {moment === 1 && <g opacity={.35} transform={`translate(282 ${87 - frame % 27 * 1.1}) rotate(${-frame % 27 / 2})`}>
        <path d="M0 0H53V62H0Z" fill="#b0a07b"/><path d="M9 19h34M9 30h25M9 41h31" stroke="#262b20" strokeWidth={2}/></g>}
      {moment === 3 && <Machine look="noir" frame={frame} cx={771} cy={168} size={180}/>}
      {moment === 4 && <FallingChalk look="noir" frame={frame} x={443} floor={443}/>}
      <g clipPath="url(#b-lit)" opacity={dim}><Dust frame={frame} color="#ebd9ae" count={80} opacity={.5}/></g>
    </g>
    <g style={{filter: `blur(${4 + 3 * ease(frame, 25, 100)}px)`}} opacity={.65}>
      <path d="M-35 360L136 339L156 470H-35ZM-25 360L-30 487H165" fill="#030504" stroke="#4b452d" strokeWidth={3}/>
      <path d="M885 380L977 367V487H865Z" fill="#030504" stroke="#463f2b" strokeWidth={2}/></g>
    <rect width={960} height={480} fill="url(#b-grain)"/>
    <rect width={960} height={480} fill="#fff1d0" opacity={.004 + Math.sin(frame / 7) * .003}/>
    </Svg>
  </AbsoluteFill>;
};
