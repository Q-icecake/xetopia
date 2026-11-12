import {Img, staticFile} from 'remotion';
import {Guardian} from '../chars';
import {BOSS_VIEW, bossState, type BossState} from './state';

/** Copy of the loaded-image branch in boss/renderer.mjs, not its procedural fallback. */
export const BossStage = ({state, frame, fps}: {state?: BossState; frame: number; fps: number}) => {
  const s = bossState(state), imageScale = 1000 / 1499;
  return <div style={{position:'absolute',inset:0,background:'#151323'}}>
    <div style={{position:'absolute',left:0,top:BOSS_VIEW.top,width:1000,height:560,
      transform:'scale(0.96)',transformOrigin:'0 0',overflow:'hidden'}}>
      <Img src={staticFile('art/stages/boss-background-v1.png')} style={{position:'absolute',left:0,
        top:470-805*imageScale,width:1000,height:1049*imageScale}}/>
      {s.windows==='open' && <div data-boss-warmth style={{position:'absolute',inset:0,background:'#ffe5a836'}}/>}
      {s.guardian && <Guardian x={803} y={325} frame={frame * 30 / fps}/>}
    </div>
  </div>;
};
