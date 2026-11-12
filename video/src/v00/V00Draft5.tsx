import {AbsoluteFill,Sequence,useVideoConfig} from 'remotion';
import {Research5} from './Research5';
import {Dream5} from './Dream5';
import {Discover5} from './Discover5';
export const V00Draft5=()=>{
  const {fps}=useVideoConfig();
  return <AbsoluteFill style={{background:'#080b15'}}>
    <Sequence name="V00_C01_draft5" from={0} durationInFrames={7*fps} premountFor={fps}><Research5/></Sequence>
    <Sequence name="V00_C02_draft5" from={7*fps} durationInFrames={10*fps} premountFor={fps}><Dream5/></Sequence>
    <Sequence name="V00_C03_draft5" from={17*fps} durationInFrames={7*fps} premountFor={fps}><Discover5/></Sequence>
  </AbsoluteFill>;
};
