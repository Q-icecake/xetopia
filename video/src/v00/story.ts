// Read-only import: subtitles and dialogue are never transcribed into this project.
import source from '../../../story_handoff_cp15/XETOPIA_APPROVED_STORY.json';

type Cut = {cutId: string; durationSec: number; subtitle: string | null; dialogue: {speaker: string; style: string; text: string}[]};
type Story = {scenes: {sceneId: string; durationSec: number; cuts: Cut[]}[]};
export const v00 = (source as Story).scenes[0];
if (v00.sceneId !== 'V00' || v00.durationSec !== 12 || v00.cuts.length !== 3 ||
  v00.cuts.some((cut, i) => cut.durationSec !== 4 || cut.cutId !== `V00_C0${i + 1}`)) {
  throw new Error('Approved V00 timing contract changed; design review required.');
}
