import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {StoryText} from '../../kit/text';
import {Land, Recover} from '../scenes/V00/Dream';
import {landingText, recoveryText, handoffText} from '../scenes/V00/V00';
import {Air, Birth, ChalkPieces, DreamReveal, Handoff5, mix} from './Common';
import {Evidence5} from './Evidence';
import {TitleCard} from './TitleCard';
import {getCut5, openingCuts} from './story5';
import type {OpeningWorld, WorldCutId, WorldCutProps} from './world';

const OpeningCut = ({world, cut}: {world: OpeningWorld; cut: WorldCutProps['cut']}) => {
  const frame = useCurrentFrame(), id = cut.cutId.slice(-3);
  const props = {cut, frame, durationInFrames: cut.frames};
  const Scene = world.scenes[id as WorldCutId];
  const Background = world.backgrounds[id as 'C09' | 'C11'];
  const layout = id === 'C14' ? landingText : id === 'C15' ? recoveryText : id === 'C16' ? handoffText : {};
  return <AbsoluteFill data-v5-cut={cut.cutId} data-local-frame={frame} style={{overflow: 'hidden'}}>
    {id === 'C01' || id === 'C02' ? <Birth frame={frame} second={id === 'C02'}/>
      : id === 'C09' ? <><Background sourceFrame={getCut5('C08').frames - 1}/><Air frame={frame + 149} strength={.65}/></>
      : id === 'C11' ? <><Background sourceFrame={getCut5('C10').frames - 1}/><AbsoluteFill style={{background: '#100d16', opacity: .96}}/><ChalkPieces frame={frame}/><Air frame={frame} strength={.8}/></>
      : id === 'C13' ? <DreamReveal frame={frame}/>
      : id === 'C14' ? <><Land frame={frame}/><Air frame={frame + 1650}/></>
      : id === 'C15' ? <Recover frame={frame}/>
      : id === 'C16' ? <Handoff5 frame={frame}/>
      : Scene ? <Scene {...props}/> : null}
    {/* Enter every world through the same darkness, without delaying its text. */}
    {id === 'C02' && <AbsoluteFill style={{background: '#100d16', opacity: mix(frame, cut.frames - 25, cut.frames - 1)}}/>}
    {id === 'C03' && <AbsoluteFill style={{background: '#100d16', opacity: mix(frame, 0, 24, 1, 0)}}/>}
    {id === 'C16' && <style>{`[data-v5-cut="V00_C16"] [data-kit-text] { opacity: ${mix(frame, 150, 194, 1, 0)}; }`}</style>}
    {cut.lines.some(line => line.style === 'title_card') ? <TitleCard cut={cut} frame={frame}/>
      : <StoryText cut={cut} frame={frame} layout={{...layout, subtitle: {background: '#0a0d1b'}}}/>}
  </AbsoluteFill>;
};

export const V00Shell = ({world}: {world: OpeningWorld}) => {
  const {fps} = useVideoConfig();
  return <AbsoluteFill data-v5-root={world.id} style={{background: '#100d16'}}>
    {openingCuts.map(cut => <Sequence key={cut.cutId} name={cut.cutId} from={cut.start} durationInFrames={cut.frames} premountFor={fps}>
      <OpeningCut world={world} cut={cut}/>
    </Sequence>)}
    <Evidence5/>
  </AbsoluteFill>;
};
