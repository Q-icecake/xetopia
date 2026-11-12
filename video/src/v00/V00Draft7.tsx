import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {Research7} from './Research7';
import {Dream7} from './Dream7';
import {Discover7} from './Discover7';
import {Typewriter7} from './Typewriter7';
import {mix7} from './RelayArt7';
const Opening7=()=>{const f=useCurrentFrame();return <><Research7 frame={f}/><Typewriter7 frame={f} opacity={mix7(f,0,6)}/></>;};
const Turn7=()=>{const f=useCurrentFrame()+300;return <>{f<390?<Research7 frame={f}/>:<Dream7 frame={f}/>}<Typewriter7 frame={f}/></>;};
const Arrival7=()=>{const f=useCurrentFrame()+630;return <><Discover7 frame={f}/><Typewriter7 frame={f} bubble opacity={1-mix7(f,880,899)}/></>;};
export const V00Draft7=()=>{
  const {fps}=useVideoConfig();
  return <AbsoluteFill style={{background:'#080b16'}}>
    <Sequence name="V00_C01_relay" from={0} durationInFrames={300} premountFor={fps}><Opening7/></Sequence>
    <Sequence name="V00_C02_relay" from={300} durationInFrames={330} premountFor={fps}><Turn7/></Sequence>
    <Sequence name="V00_C03_relay" from={630} durationInFrames={270} premountFor={fps}><Arrival7/></Sequence>
  </AbsoluteFill>;
};
