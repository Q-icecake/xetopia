import {AtlasSprite as Sprite, Background, Effects, Platforms, type Platform} from './art';
import {iceState, islandState, type IceState, type IslandState} from './state';

// TerraceModel is the shared geometry source for IslandModel and IceModel (read-only transcription).
const upper: readonly Platform[] = [[20,380,820,24],[864,506,76,22],[832,464,76,22],[800,422,76,22],
  [28,338,76,22],[60,296,76,22],[92,254,76,22],[124,212,526,24],[770,212,170,24]];
const Chests = ({map, chests}: {map: 'island'|'ice'; chests: readonly boolean[]}) => <>
  {chests.map((open,i) => <Sprite key={i} atlas={map} name={open?'chest-open':'chest'}
    x={i?327:312} y={(i?212:380)-(open?70:54)} width={76} height={open?70:54}/>)}
  {!chests[0] && <Sprite atlas="island" name="key" x={709} y={511} width={30} height={29}/>}
  {!chests[1] && <Sprite atlas="island" name="key" x={174} y={343} width={30} height={29}/>}
</>;
const EnemyHealth = ({xs, y}: {xs: number[]; y: number}) => <Effects>
  {xs.flatMap((x,i) => [0,1].map(j => <rect key={`${i}-${j}`} x={x+8+j*14} y={y} width={10} height={3} rx={1} fill="#ffd67e"/>))}
</Effects>;
export const IslandStage = ({state, frame, fps}: {state?: IslandState; frame: number; fps: number}) => {
  const s = islandState(state), elapsed = frame / fps * 1000;
  return <>
    <Background map="island"/>
    <Platforms atlas="island" platforms={[[20,548,330,48],[590,548,350,48],...upper,
      ...(s.bridgeReady ? [[650,212,120,24] as const] : [])]}/>
    <Chests map="island" chests={s.chests}/>
    <Sprite atlas="island" name="pedestal" x={604} y={160} width={47} height={52} tint={s.powered?'#ffffff':'#c0d1b1'}/>
    <Sprite atlas="island" name="exit" x={845} y={125} width={95} height={87} alpha={s.bridgeReady?1:0.72}/>
    {[520,710].map((x,i) => <Sprite key={i} atlas="island" name="rock" x={x-3} y={339} width={46} height={41} flip={i===1}/>)}
    <Effects>
      <rect x={350} y={552} width={240} height={40} fill="#0b8c9b"/>
      {Array.from({length:6},(_,i) => {const x=350+(i*43+elapsed*.018)%218,y=557+(i%2)*11;
        return <path key={i} d={`M${x} ${y}h22`} stroke="#9df5d9" opacity={.65} strokeWidth={2}/>;})}
      {!s.bridgeReady && <g fill="none"><rect x={650} y={204} width={120} height={9} stroke="#f7e9ba" strokeWidth={2} opacity={.55}/>
        <path d="M648 117V212" stroke="#ead497" strokeWidth={3} opacity={.5}/></g>}
    </Effects>
    <EnemyHealth xs={[520,710]} y={334}/>
    <Sprite atlas="island" name="log" x={330} y={548} width={100} height={27}/>
  </>;
};
export const IceStage = ({state, frame, fps}: {state?: IceState; frame: number; fps: number}) => {
  const s = iceState(state), elapsed = frame / fps * 1000;
  const icicles = [500,600,700].map((x,i) => ({x,y:242+(1+Math.sin(elapsed/650-i*1.8))*32}));
  return <>
    <Background map="ice"/>
    <Platforms atlas="ice" platforms={[[20,548,920,48],...upper,[650,212,120,24]]}/>
    <Sprite atlas="ice" name="ice" x={350} y={548} width={240} height={29}/>
    <Chests map="ice" chests={s.chests}/>
    <Sprite atlas="ice" name="pedestal" x={706} y={164} width={42} height={48}/>
    <Sprite atlas="ice" name="exit" x={845} y={123} width={95} height={89} alpha={s.wallOpen?1:.65}/>
    {[755,790,825].map(x => <Sprite key={x} atlas="ice" name={s.lit?'crystal-lit':'crystal'}
      x={x-10} y={180} width={20} height={32} alpha={s.lit?1:.45}/>)}
    {[555,665].map((x,i) => <Sprite key={i} atlas="ice" name="snowman" x={x-4} y={164} width={48} height={48} flip={i===1}/>)}
    {icicles.map(({x,y},i) => <Sprite key={`ice${i}`} atlas="ice" name="icicle" x={x} y={y} width={26} height={70}/>)}
    {icicles.map(({x},i) => <Sprite key={`mount${i}`} atlas="ice" name="step" x={x-13} y={231} width={52} height={17}/>)}
    <Effects>
      {s.lit && [755,790,825].map(x => <g key={x}><circle cx={x} cy={188} r={27} fill="#a1efff" opacity={.12}/>
        <circle cx={x} cy={188} r={15} fill="#d9f8ff" opacity={.15}/></g>)}
      {!s.wallOpen && <rect x={782} y={108} width={12} height={104} fill="#b3eaff" fillOpacity={.45} stroke="#e5faff" strokeOpacity={.8} strokeWidth={2}/>}
      {icicles.map(({x,y},i) => <path key={i} d={`M${x+13} 237V${y}`} stroke="#a8d5f0" opacity={.55} strokeWidth={2}/>)}
    </Effects>
    <EnemyHealth xs={[555,665]} y={159}/>
  </>;
};
