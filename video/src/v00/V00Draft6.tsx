import {AbsoluteFill,Sequence,useVideoConfig} from 'remotion';
import {Research6} from './Research6';
import {Dream6} from './Dream6';
import {Discover6} from './Discover6';
export const V00Draft6=()=>{
  const {fps}=useVideoConfig();
  return <AbsoluteFill style={{background:'#080b16'}}>
    <Sequence name="V00_C01_draft6" from={0} durationInFrames={7*fps} premountFor={fps}><Research6/></Sequence>
    <Sequence name="V00_C02_draft6" from={7*fps} durationInFrames={10*fps} premountFor={fps}><Dream6/></Sequence>
    <Sequence name="V00_C03_draft6" from={17*fps} durationInFrames={7*fps} premountFor={fps}><Discover6/></Sequence>
  </AbsoluteFill>;
};
