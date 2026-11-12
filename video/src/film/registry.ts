import type {ComponentType} from 'react';
import type {StoryCut} from '../kit/story';
import type {StoryTextLayout} from '../kit/text';
import {V01, textLayout as v01Text} from './scenes/V01/V01';
import {V00, landingText, recoveryText, handoffText} from './scenes/V00/V00';
export type CutProps = {cut: StoryCut; frame: number; durationInFrames: number};
export type CutEntry = {component: ComponentType<CutProps>; textLayout?: StoryTextLayout};
// The verifier reads this object with the TypeScript parser; keep cut IDs as literal keys.
export const registry: Record<string, CutEntry> = {
  V00_C01: {component: V00},
  V00_C02: {component: V00},
  V00_C03: {component: V00},
  V00_C04: {component: V00},
  V00_C05: {component: V00},
  V00_C06: {component: V00},
  V00_C07: {component: V00},
  V00_C08: {component: V00},
  V00_C09: {component: V00},
  V00_C10: {component: V00},
  V00_C11: {component: V00},
  V00_C12: {component: V00, textLayout: landingText},
  V00_C13: {component: V00, textLayout: recoveryText},
  V00_C14: {component: V00, textLayout: handoffText},
  V01_C01: {component: V01, textLayout: v01Text},
};
