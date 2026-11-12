import type {StoryCut} from '../../kit/story';
import {lineTiming} from '../../kit/story';
import {TYPE} from '../../kit/tokens';

export const TitleCard = ({cut, frame}: {cut: StoryCut; frame: number}) => <>
  {lineTiming(cut).filter(({line}) => line.style === 'title_card').map(({line, characterOffset}, index) =>
    <div key={index} data-kit-text="title_card" style={{position: 'absolute', left: 80, top: 190,
      width: 800, minHeight: 150, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: TYPE.font, fontSize: 42, fontWeight: 700, lineHeight: 1.55, textAlign: 'center',
      color: '#fff4d6', background: '#100d16', padding: '18px 28px', boxSizing: 'border-box'}}>
      <span style={{whiteSpace: 'pre-wrap', wordBreak: 'keep-all'}}>{Array.from(line.text).map((glyph, i) =>
        <span key={i} data-glyph-index={i} style={{visibility: frame >= Math.ceil((i + characterOffset) * 2.5) ? 'visible' : 'hidden'}}>{glyph}</span>)}</span>
    </div>)}
</>;
