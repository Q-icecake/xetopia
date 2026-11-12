export type StoryLine = {speaker: string; text: string};
export type StoryCut = {cutId: string; frames: number; durationSec: number; visualAction: string; lines: StoryLine[]};
export type StoryScene = {sceneId: string; gameTransition: string; firstViewRequired: boolean; frames: number; cuts: StoryCut[]};
export type CutTiming = {
  sceneId: string; cutId: string; sceneStartFrame: number; sceneFrames: number;
  startFrame: number; endFrame: number; frames: number; characterCount: number;
  lines: {speaker: string; characterCount: number; characterOffset: number; firstFrame: number; lastFrame: number}[];
  typingEndFrame: number | null; holdFrames: number | null; sampleFrame: number;
};
export const TYPE_DELAY: number;
export const FRAMES_PER_CHARACTER: number;
export function makeTimeline(story: {scenes: StoryScene[]}): CutTiming[];
