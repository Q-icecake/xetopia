import source from '../../story/story-v5.json';
import type {Story, StoryCut} from '../../kit/story';

// Structural types only: the V4 singleton is never used to resolve V5 dialogue.
export const story5 = source as Story;
export const opening5 = story5.scenes.find(scene => scene.sceneId === 'V00')!;
if (!opening5 || story5.fps !== 30 || opening5.cuts.length !== 16 || opening5.frames !== 2220) {
  throw new Error('V5 V00 contract mismatch');
}
let cursor = 0;
export const openingCuts = opening5.cuts.map(cut => {
  const start = cursor;
  cursor += cut.frames;
  return {...cut, start, end: cursor - 1};
});
if (cursor !== opening5.frames) throw new Error('V5 cut durations do not sum to scene duration');
export const getCut5 = (id: string): StoryCut => {
  const cut = opening5.cuts.find(c => c.cutId === id || c.cutId === `V00_${id}`);
  if (!cut) throw new Error(`Unknown V5 cut: ${id}`);
  return cut;
};
