import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AI, Emote, Guardian, Runner, XGlyph, XSprite, type Emotion, type RunnerKind} from '../../kit/chars';
import {ChalkBoard, ChalkLabel, ChalkPath, ChalkStroke, Dust} from '../../kit/chalk';
import {Blank, ChalkStick, Podium, ProofBlock, RingMap, ThoughtIcons, type RingCell, type ThoughtKind} from '../../kit/props';
import {SFX_WORDS, SfxWord} from '../../kit/sfx';
import {BossBubble, Subtitle, XBubble} from '../../kit/text';
import {scenes} from '../../kit/story';
import {COLORS, TYPE} from '../../kit/tokens';
import {Camera, Shake} from '../../kit/camera';
import {FrameEvidence} from '../FrameEvidence';

const Card = ({id, x, y, width, height, children}: {id: string; x: number; y: number;
  width: number; height: number; children: ReactNode}) => <div data-gallery-card={id} style={{position: 'absolute',
    left: x, top: y, width, height, border: `3px solid ${COLORS.gutter}`, boxSizing: 'border-box',
    overflow: 'hidden', background: COLORS.boardLight}}>
    {children}<div style={{position: 'absolute', left: 8, top: 7, color: COLORS.chalk,
      fontFamily: TYPE.font, fontSize: 18, background: COLORS.boardLight}}>{id}</div>
  </div>;
const sample = (speaker: string) => scenes.flatMap(s => s.cuts).flatMap(c => c.lines)
  .filter(l => l.speaker === speaker).sort((a, b) => Array.from(a.text).length - Array.from(b.text).length)[0].text;
const ring = (brightness: number[], final = false): [RingCell, RingCell, RingCell, RingCell] =>
  brightness.map((b, i) => ({brightness: b, showLabel: i < 3 || final,
    label: ['Question', 'Proof', 'World', 'Share'][i]})) as [RingCell, RingCell, RingCell, RingCell];

export const KitGallery = () => {
  const frame = useCurrentFrame(), second = frame >= 150, local = frame % 150;
  return <AbsoluteFill data-kit-gallery style={{background: COLORS.board, fontFamily: TYPE.font, color: COLORS.chalk}}>
    <div style={{position: 'absolute', left: 20, top: 12, fontSize: 22}}>KIT-GALLERY / {second ? 'Props-Text-Motion' : 'Characters'}</div>
    {!second ? <>
      {[0, .5, 1].map((age, i) => <Card key={age} id={`XGlyph-${age}`} x={18 + i * 113} y={50} width={108} height={175}>
        <XGlyph age={age} x={52} foot={147} frame={local} scale={1.5}/>
      </Card>)}
      {(['joy', 'curious', 'wavering', 'resolve', 'flustered'] as Emotion[]).map((emotion, i) =>
        <Card key={emotion} id={emotion} x={362 + i * 116} y={50} width={110} height={175}>
          <XSprite x={54} foot={148} frame={local} emotion={emotion} size={2}/>
        </Card>)}
      <Card id="AI-Large" x={18} y={236} width={274} height={344}>
        <AI x={134} y={167} size={200} frame={local}/>
      </Card>
      <Card id="AI-Linear-Trail8" x={303} y={236} width={290} height={170}>
        <AI size={60} frame={local} positionAt={f => {
          const distance = ((f * 1.2 % 320) + 320) % 320;
          return {x: 64 + (distance <= 160 ? distance : 320 - distance), y: 100};
        }}/>
      </Card>
      <Card id="Guardian" x={604} y={236} width={172} height={344}>
        <Guardian x={84} y={94} frame={local}/>
      </Card>
      <Card id="Runner-EndOnly" x={303} y={417} width={290} height={163}>
        {(['question', 'equals', 'infinity', 'bubble'] as RunnerKind[]).map((kind, i) =>
          <Runner key={kind} kind={kind} x={38 + i * 70} foot={110} frame={local + i * 5}/>)}
      </Card>
      <Card id="Emote" x={787} y={236} width={155} height={344}>
        {(['?', '!', '…', 'sweat', 'sparkle'] as const).map((kind, i) =>
          <Emote key={kind} kind={kind} x={76} y={67 + i * 53} frame={local} size={30}/>)}
      </Card>
    </> : <>
      <Card id="ChalkStick-0to4" x={18} y={48} width={180} height={190}>
        {([0, 1, 2, 3, 4] as const).map((pieces, i) => <ChalkStick key={pieces} x={24} y={40 + i * 28} pieces={pieces} frame={local} angle={0}/>)}
      </Card>
      <Card id="Blank-Proof-Podium" x={208} y={48} width={247} height={190}>
        <Blank x={14} y={38} width={48} height={48} frame={local}/><ProofBlock x={85} y={44} size={50} frame={local}/>
        <Podium x={116} y={69} width={112} frame={local}/>
      </Card>
      <Card id="ThoughtIcons" x={465} y={48} width={213} height={190}>
        {(['spark', 'coin', 'nameplate', 'doorplate'] as ThoughtKind[]).map((kind, i) =>
          <ThoughtIcons key={kind} kind={kind} x={18 + i % 2 * 105} y={38 + Math.floor(i / 2) * 72} frame={local} size={52}/>)}
      </Card>
      <Card id="Chalk-Camera-Shake" x={688} y={48} width={254} height={190}>
        <div style={{position: 'absolute', inset: 0, width: 960, height: 600, transform: 'scale(.25)', transformOrigin: '0 0'}}>
          <Camera frame={local} move={{from: {x: 470, y: 300}, to: {x: 500, y: 300}, start: 0, end: 150, zoomFrom: 1, zoomTo: 1.1}}
            background={<Dust frame={local} count={20}/>}
            foreground={<Dust frame={local} count={30} color={COLORS.gold}/>}>
            <Shake frame={local % 50} start={15}>
              <ChalkBoard x={50} y={145} width={830} height={420} frame={local}>
                <svg width={830} height={420}><ChalkStroke d="M40 280Q150 70 300 200T700 160" frame={local % 40} duration={20} width={8}/></svg>
              </ChalkBoard>
              <ChalkPath d="M60 590Q430 460 850 600" frame={local % 50} start={8}/>
            </Shake>
          </Camera>
        </div>
        <ChalkLabel text="ChalkLabel" x={18} y={38} frame={local}/>
      </Card>
      {[[.8, .8, .8, 0], [.15, 1, .15, 0], [1, 1, 1, 1]].map((state, i) =>
        <Card key={i} id={['RingMap-V17', 'RingMap-V19', 'RingMap-V21'][i]} x={18 + i * 192} y={248} width={182} height={189}>
          <RingMap cells={ring(state, i === 2)} x={10} y={30} size={157} frame={local}/>
        </Card>)}
      <Card id="SfxWord" x={596} y={248} width={346} height={189}>
        {SFX_WORDS.map((word, i) => <SfxWord key={word} word={word} frame={local} size={44}
          x={15 + (i % 3) * 112} y={39 + Math.floor(i / 3) * 69}/>)}
      </Card>
      <div style={{position: 'absolute', left: 20, top: 444, fontSize: 18}}>Subtitle / XBubble / BossBubble — JSON</div>
      <Subtitle text={sample('narration')} frame={local} style={{left: 20, right: 'auto', width: 290, bottom: 16,
        padding: '6px 12px', boxSizing: 'border-box', lineHeight: 1.15, fontSize: TYPE.subtitle}}/>
      <XBubble text={sample('char_x')} frame={local} x={326} y={482} width={290} tailX={28}/>
      <BossBubble text={sample('boss')} frame={local} x={636} y={482} width={306} tailX={28}/>
    </>}<FrameEvidence/>
  </AbsoluteFill>;
};
