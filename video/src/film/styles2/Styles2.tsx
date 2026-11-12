// T08_REAL_BEGIN
import {RealStyles} from './REAL/registry';
// T08_REAL_END
import {Composition, Folder} from 'remotion';
// T07_WIDE_BEGIN
import {WideStyles} from './WIDE/registry';
// T07_WIDE_END
import {Study2, StudyCard2} from './shared2';
import {B1} from './B/B1';
import {B2} from './B/B2';
import {B3} from './B/B3';
import {B4} from './B/B4';
import {B5} from './B/B5';
import {B6} from './B/B6';
export const B_IDS = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'] as const;
export type BId = typeof B_IDS[number];
export const B_NAMES: Record<BId, string> = {B1: '램프 하나', B2: '창문 달빛', B3: '그림자 극장', B4: '명암 회화', B5: '흑백 느와르 + 두 색', B6: 'X가 빛'};
const drawings = {B1, B2, B3, B4, B5, B6};
const Variant = ({id = 'B1'}: {id?: BId}) => <Study2 id={id} drawing={drawings[id]}/>;
const Card = ({id = 'B1'}: {id?: BId}) => <StudyCard2 id={id} name={B_NAMES[id]}/>;
// These registrations intentionally use one fixed comparison template.
export const Styles2 = () => <Folder name="T06-B-Variants">
  {B_IDS.map(id => <Composition key={id} id={id} component={Variant} durationInFrames={675} fps={30} width={960} height={600} defaultProps={{id}}/>)}
  {B_IDS.map(id => <Composition key={id} id={`CARD-${id}`} component={Card} durationInFrames={30} fps={30} width={960} height={600} defaultProps={{id}}/>)}
  {/* T07_WIDE_BEGIN */}
  <WideStyles/>
  {/* T07_WIDE_END */}
  {/* T08_REAL_BEGIN */}
  <RealStyles/>
  {/* T08_REAL_END */}
</Folder>;
