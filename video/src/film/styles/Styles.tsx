import {AbsoluteFill, Composition, Folder, useCurrentFrame} from 'remotion';
import {getCut} from '../../kit/story';
import {StoryText} from '../../kit/text';
import {ChalkStudy} from './A/ChalkStudy';
import {LightStudy} from './B/LightStudy';
import {PaperStudy} from './C/PaperStudy';
import {InkStudy} from './D/InkStudy';
import {VectorStudy} from './E/VectorStudy';
import {CUTS, IDS, NAMES, type StyleId} from './shared';
import {StyleEvidence} from './StyleEvidence';

const drawings = {A: ChalkStudy, B: LightStudy, C: PaperStudy, D: InkStudy, E: VectorStudy};
export const StyleStudy = ({style = 'A'}: {style?: StyleId}) => {
  const frame = useCurrentFrame(), moment = Math.min(4, Math.floor(frame / 135)), local = frame % 135;
  const Drawing = drawings[style], cut = getCut(CUTS[moment]);
  return <AbsoluteFill data-style-root data-style={style} data-moment={moment} data-local={local} style={{overflow: 'hidden'}}>
    <Drawing moment={moment} frame={local}/>
    <StoryText cut={cut} frame={local} layout={{subtitle: {background: '#171b19', color: '#f3efe6', bottom: 24}}}/>
    <StyleEvidence/>
  </AbsoluteFill>;
};

export const StyleCard = ({style = 'A'}: {style?: StyleId}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background: '#18221f', color: '#f3efe6', fontFamily: 'Malgun Gothic, sans-serif', justifyContent: 'center', padding: 88}}>
    <div style={{fontSize: 18, letterSpacing: 4, opacity: .65}}>XETOPIA / V00 / STYLE STUDY</div>
    <div style={{fontSize: 56, fontWeight: 700, marginTop: 24}}><span style={{color: '#f6cf3a', marginRight: 26}}>{style}</span>{NAMES[style]}</div>
    <div style={{height: 16, width: 180 + frame * 20, background: '#f6cf3a', marginTop: 36}}/>
    <div style={{fontSize: 20, marginTop: 25, opacity: .7}}>5 moments · 22.5 seconds</div>
  </AbsoluteFill>;
};

export const StyleCompositions = () => <Folder name="T05-Styles">
  {IDS.map(style => <Composition key={style} id={`STYLE-${style}`} component={StyleStudy} durationInFrames={675} fps={30} width={960} height={600} defaultProps={{style}}/>)}
  {IDS.map(style => <Composition key={style} id={`STYLE-CARD-${style}`} component={StyleCard} durationInFrames={30} fps={30} width={960} height={600} defaultProps={{style}}/>)}
</Folder>;
