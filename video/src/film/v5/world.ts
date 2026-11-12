import type {ComponentType} from 'react';
import type {StoryCut} from '../../kit/story';

export type WorldCutId = 'C03' | 'C04' | 'C05' | 'C06' | 'C07' | 'C08' | 'C10' | 'C12';
export type WorldCutProps = {cut: StoryCut; frame: number; durationInFrames: number};
export type WorldBackgroundProps = {sourceFrame: number};
export type OpeningWorld = {
  id: string;
  scenes: Record<WorldCutId, ComponentType<WorldCutProps>>;
  // Freeze the preceding cut's final picture; Shell alone animates silence/title dust.
  backgrounds: Record<'C09' | 'C11', ComponentType<WorldBackgroundProps>>;
};
