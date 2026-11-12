import {AbsoluteFill, Audio, Composition, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {V00Draft} from './v00/V00Draft';
import {V00Draft5} from './v00/V00Draft5';
import {V00Draft6} from './v00/V00Draft6';
import {V00Draft7} from './v00/V00Draft7';
import {V00Draft10} from './v00/V00Draft10';
import {V00Draft9} from './v00/V00Draft9';
import {V00Draft8} from './v00/V00Draft8';
import {AnimaticCompositions} from './animatic/Animatic';
import {FilmCompositions} from './film/compositions';
import {StageCompositions} from './film/gallery/StageGallery';
import {StyleCompositions} from './film/styles/Styles';
import {Styles2} from './film/styles2/Styles2';
import {V5Compositions} from './film/v5/compositions';

// Infrastructure test only: no approved story, gameplay or original artwork.
const SetupTest = ({sound = false}: {sound?: boolean}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 15, 75, 89], [0, 1, 1, 0]);
  const translateY = interpolate(frame, [0, 30], [30, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{backgroundColor: '#101a2b', color: '#e5f5ff', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial'}}>
    <div style={{opacity, transform: `translateY(${translateY}px)`, textAlign: 'center'}}>
      <div style={{fontSize: 48, fontWeight: 700}}>XETOPIA</div>
      <div style={{fontSize: 24, marginTop: 20}}>Local setup smoke test</div>
      <div style={{height: 4, width: frame * 4, backgroundColor: '#78d9c5', margin: '24px auto'}} />
    </div>
    {sound ? <Sequence from={15} durationInFrames={75}><Audio src={staticFile('audio/setup-sfx.wav')} volume={0.35} /></Sequence> : null}
  </AbsoluteFill>;
};

export const Root = () => <>
  <V5Compositions />
  <Styles2 />
  <StyleCompositions />
  <StageCompositions />
  <FilmCompositions />
  <AnimaticCompositions />
  <Composition id="V00-draft10" component={V00Draft10} durationInFrames={960} fps={30} width={960} height={600} />
  <Composition id="V00-draft9" component={V00Draft9} durationInFrames={960} fps={30} width={960} height={600} />
  <Composition id="V00-draft8" component={V00Draft8} durationInFrames={960} fps={30} width={960} height={600} />
  <Composition id="V00-draft7" component={V00Draft7} durationInFrames={900} fps={30} width={960} height={600} />
  <Composition id="V00-draft6" component={V00Draft6} durationInFrames={720} fps={30} width={960} height={600} />
  <Composition id="V00-draft5" component={V00Draft5} durationInFrames={720} fps={30} width={960} height={600} />
  <Composition id="V00-draft" component={V00Draft} durationInFrames={360} fps={30} width={960} height={600} />
  <Composition id="SetupSilent" component={SetupTest} durationInFrames={90} fps={30} width={960} height={600} defaultProps={{sound: false}} />
  <Composition id="SetupAudio" component={SetupTest} durationInFrames={90} fps={30} width={960} height={600} defaultProps={{sound: true}} />
</>;
