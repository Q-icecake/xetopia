import {Composition,Folder} from 'remotion';
import {Study2,WideCard} from '../shared2';
import {F} from './F';
import {G} from './G';
import {H} from './H';
import {I} from './I';
import {J} from './J';
import {K} from './K';
import {L} from './L';
import {M} from './M';
export const WIDE_IDS=['F','G','H','I','J','K','L','M'] as const;
export type WideId=typeof WIDE_IDS[number];
export const WIDE_NAMES={F:'수채 그림책',G:'목판화',H:'미니어처 디오라마',I:'네온 선',J:'연필 스케치북',K:'픽셀 아트',L:'스테인드글라스',M:'수묵화'};
const drawings={F,G,H,I,J,K,L,M};
const WideStudy=({id='F'}:{id?:WideId})=><Study2 id={id} drawing={drawings[id]}/>;
const NameCard=({id='F'}:{id?:WideId})=><WideCard id={id} name={WIDE_NAMES[id]}/>;
// Fixed comparative templates: every candidate shares timing, subtitle layout and metadata.
export const WideStyles=()=><Folder name="T07-WIDE">
  {WIDE_IDS.map(id=><Composition key={id} id={id} component={WideStudy} durationInFrames={675} fps={30} width={960} height={600} defaultProps={{id}}/>)}
  {WIDE_IDS.map(id=><Composition key={id} id={`CARD-${id}`} component={NameCard} durationInFrames={30} fps={30} width={960} height={600} defaultProps={{id}}/>)}
</Folder>;
