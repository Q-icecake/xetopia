import {AtlasSprite as Sprite, Background, Effects, Platforms, type Platform} from './art';
import {horrorState, type HorrorState} from './state';

const platforms: readonly Platform[] = [[20,558,160,42],[680,558,260,42],[540,448,396,15],
  [866,522,70,18],[832,485,70,18],[140,338,796,14],[140,228,796,14],[140,118,796,14]];
const rafts = [[160,558,105,16],[395,558,100,14],[520,558,105,16]] as const;
export const HorrorStage = ({state, frame, fps}: {state?: HorrorState; frame: number; fps: number}) => {
  const s = horrorState(state), elapsed = frame / fps * 1000;
  const pendulums = [430,585].map((anchor,i) => {
    const angle = Math.sin(elapsed / 800 + s.pendulumPhase[i]) * .7;
    return {anchor, x: anchor + Math.sin(angle) * 82, y: 18 + Math.cos(angle) * 82};
  });
  return <>
    <Background map="horror"/>
    {[600,672,744].map((x,i) => <Sprite key={i} atlas="horror" name="spike" x={x-7}
      y={110+(1+Math.sin(elapsed/700-i*1.6))*19} width={40} height={74}/>)}
    <Platforms atlas="horror" platforms={[...platforms,...(s.bridge?[[140,448,400,15] as const]:[])]}/>
    {[[260,118],[225,228],[345,338],[570,448],[105,558]].map(([x,y]) =>
      <Sprite key={y} atlas="horror" name="flame" x={x} y={y-28} width={30} height={28}/>)}
    <Sprite atlas="horror" name="ladder" x={866} y={222} width={28} height={121}/>
    <Sprite atlas="horror" name="gate" x={854} y={44} width={82} height={74} alpha={s.gateOpen?1:.55}/>
    <Sprite atlas="horror" name="button" x={628} y={414} width={44} height={34} tint={s.bridge?'#d7ffb4':'#ffffff'}/>
    {s.chests.map((open,i) => <Sprite key={i} atlas="horror" name={open?'chest-open':'chest'}
      x={(i?328:868)-32} y={(i?228:448)-(open?62:43)} width={64} height={open?62:43}/>)}
    {!s.chests[0] && <Sprite atlas="island" name="key" x={737} y={520} width={30} height={29}/>}
    {!s.chests[1] && <Sprite atlas="island" name="key" x={237} y={300} width={30} height={29}/>}
    <Sprite atlas="horror" name="bat" x={423} y={301} width={58} height={37}/>
    <Sprite atlas="horror" name="ghost" x={647} y={299} width={43} height={39} flip/>
    {pendulums.map(({x,y},i) => <Sprite key={i} atlas="horror" name="pendulum" x={x-17} y={y-17} width={34} height={34}/>)}
    <Effects>
      <rect x={180} y={562} width={500} height={27} fill="#285510"/>
      <rect x={180} y={562} width={500} height={15} fill="#4b9218"/>
      <rect x={180} y={562} width={500} height={5} fill="#71be20"/>
      <path d={Array.from({length:101},(_,i) => {const x=180+i*5;return `${i?'L':'M'}${x} ${563+Math.sin(x*.06+elapsed*.005)*3}`;}).join(' ')}
        fill="none" stroke="#b0ff30" strokeWidth={3}/>
      {Array.from({length:8},(_,i) => <circle key={i} cx={194+i*61} cy={572-((elapsed/90+i*7)%23)} r={2+i%2} fill="#aaff3d" opacity={.7}/>)}
      {rafts.flatMap(([x,y,w],i) => [x+12,x+w-12].map((chainX,j) => <g key={`${i}-${j}`} fill="none">
        <path d={`M${chainX} 481V${y}`} stroke="#dcc6e9" opacity={.7}/>
        {Array.from({length:Math.ceil((y-485)/9)},(_,k) => <ellipse key={k} cx={chainX} cy={485+k*9} rx={2} ry={3.5} stroke="#9b6bc1" opacity={.8}/>)}
      </g>))}
      {!s.bridge && Array.from({length:17},(_,i) => <rect key={i} x={140+i*24} y={449} width={19} height={8} fill="none" stroke="#d29fee" opacity={.4}/>)}
      {s.bridge && <rect x={630} y={450} width={40} height={3} fill="#b6efb8"/>}
      {[[338,448,s.lowerWind],[118,228,s.upperWind]].map(([topValue,bottomValue,enabled],i) => {
        const top=Number(topValue),bottom=Number(bottomValue);
        return <g key={i}><rect x={155} y={top} width={60} height={bottom-top} fill="#86d9ff" opacity={enabled?.12:.025}/>
          {[0,1,2].map(j => {const y=bottom-((elapsed/17+j*35)%(bottom-top));
            return <path key={j} d={`M209 ${y}A24 24 0 0 1 161 ${y} M177 ${y-9}L185 ${y-18}L193 ${y-9}`}
              fill="none" stroke={enabled?'#c9ebff':'#6b5985'} strokeWidth={2} opacity={enabled?.8:.28}/>;})}
        </g>;
      })}
      {[438,654].flatMap((x,i) => [0,1,2].map(j => <rect key={`${i}-${j}`} x={x+j*10} y={i?294:296} width={7} height={3} fill="#ffd67e"/>))}
      {pendulums.map(({anchor,x,y},i) => <g key={i} fill="none"><path d={`M${anchor} 18L${x} ${y}`} stroke="#ddc5ed" strokeWidth={2}/>
        {Array.from({length:7},(_,j) => .1+j*.13).map(t => <ellipse key={t} cx={anchor+(x-anchor)*t} cy={18+(y-18)*t} rx={2.5} ry={4} stroke="#8b64a7"/>)}</g>)}
    </Effects>
    {rafts.map(([x,y,w,h],i) => <Sprite key={i} atlas="horror" name="raft" x={x} y={y} width={w} height={h}/>)}
  </>;
};
