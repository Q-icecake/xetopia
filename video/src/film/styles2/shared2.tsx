import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {getCut} from '../../kit/story';
import {StoryText} from '../../kit/text';
import {StyleEvidence} from '../styles/StyleEvidence';
import {CUTS} from '../styles/shared';
import type {ComponentType} from 'react';
import type {MomentProps} from '../styles/shared';
import {useLayoutEffect} from 'react';
declare const process: {env: Record<string, string | undefined>};

// A deliberately shared, fixed comparison contract for T06 and later style sets.
export const MOMENT_FRAMES = 135;
export const STUDY_FRAMES = 675;
export const Study2 = ({id, drawing: Drawing}: {id: string; drawing: ComponentType<MomentProps>}) => {
  const frame = useCurrentFrame(), moment = Math.min(4, Math.floor(frame / MOMENT_FRAMES)), local = frame % MOMENT_FRAMES;
  return <AbsoluteFill data-style-root data-style={id} data-moment={moment} data-local={local} style={{overflow: 'hidden', background: '#090909'}}>
    <Drawing moment={moment} frame={local}/>
    <StoryText cut={getCut(CUTS[moment])} frame={local} layout={{subtitle: {background: '#191919', color: '#efefef', bottom: 24}}}/>
    <StyleEvidence/>
    <Evidence2/>
  </AbsoluteFill>;
};
const Evidence2 = () => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    if (process.env.T05_CAPTURE !== '1') return;
    const handle = delayRender('T06 semantic evidence');
    let raf = 0;
    const capture = () => {
    const root = [...document.querySelectorAll<HTMLElement>('[data-style-root]')].find(el => {
      const b = el.getBoundingClientRect();return Math.abs(b.x) < 1 && Math.abs(b.y) < 1 && Math.abs(b.width - 960) < 1 && Math.abs(b.height - 600) < 1;
    });
    if (!root) {raf = requestAnimationFrame(capture);return;}
    const attr = (selector: string, name: string) => root.querySelector(selector)?.getAttribute(name) ?? null;
    const square = root.querySelector<SVGGraphicsElement>('[data-style-blank]>rect'), matrix = square?.getScreenCTM();
    const box = square?.getBBox();
    const center = box && matrix ? {x: matrix.a * (box.x + box.width / 2) + matrix.e, y: matrix.d * (box.y + box.height / 2) + matrix.f} : null;
    console.log('T06_SEMANTIC ' + JSON.stringify({frame, style: root.dataset.style, local: root.dataset.local, moment: root.dataset.moment,
      center, actorTransform: attr('[data-x-glyph]', 'transform'), aiTransform: attr('[data-ai]', 'transform'),
      shadowOpacity: attr('[data-cast-shadow]', 'data-shadow-opacity'), emission: attr('[data-emission]', 'data-emission'),
      lamp: attr('[data-lamp-strength]', 'data-lamp-strength'), moonTravel: attr('[data-moon-travel]', 'data-moon-travel'),
      daylight: attr('[data-daylight]', 'data-daylight'), blindTravel: attr('[data-blind-travel]', 'data-blind-travel'),
      lightAngle: attr('[data-light-angle]', 'data-light-angle'), lightRadius: attr('[data-light-radius]', 'data-light-radius')}));
    continueRender(handle);
    };
    raf = requestAnimationFrame(capture);
    return () => {cancelAnimationFrame(raf);continueRender(handle);};
  }, [frame]);
  return null;
};
export const StudyCard2 = ({id, name}: {id: string; name: string}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background: '#111111', color: '#efefef', fontFamily: 'Malgun Gothic, sans-serif', justifyContent: 'center', padding: 84}}>
    <div style={{fontSize: 18, letterSpacing: 4, color: '#999999'}}>XETOPIA / LIGHT &amp; SHADOW</div>
    <div style={{fontSize: 50, fontWeight: 700, marginTop: 26}}><span style={{color: '#f6cf3a', marginRight: 25}}>{id}</span>{name}</div>
    <div style={{height: 16, width: 160 + frame * 19, background: '#e0e0e0', marginTop: 37}}/>
    <div style={{fontSize: 20, marginTop: 28, color: '#a0a0a0'}}>5 moments · 22.5 seconds · silent</div>
  </AbsoluteFill>;
};
// T07_WIDE_BEGIN
export const WideCard = ({id, name}: {id: string; name: string}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background:'#151413',color:'#efefef',fontFamily:'Malgun Gothic, sans-serif',justifyContent:'center',padding:84}}>
    <div style={{fontSize:18,letterSpacing:4,color:'#b6aa92'}}>XETOPIA / EIGHT MATERIAL WORLDS</div>
    <div style={{fontSize:50,fontWeight:700,marginTop:26}}><span style={{color:'#e9c950',marginRight:25}}>{id}</span>{name}</div>
    <div style={{height:16,width:160+frame*19,background:'#e0e0e0',marginTop:37}}/>
    <div style={{fontSize:20,marginTop:28,color:'#aaa69d'}}>5 moments · 22.5 seconds · silent</div>
  </AbsoluteFill>;
};
// T07_WIDE_END
