// End frames are inclusive. A glyph first appears at 6 + ceil(index * 2.5).
export const TYPE_DELAY = 6;
export const FRAMES_PER_CHARACTER = 2.5;
export function makeTimeline(story) {
  let globalStart = 0;
  return story.scenes.flatMap(scene => {
    const sceneStart = globalStart;
    return scene.cuts.map(cut => {
      let characterOffset = 0;
      const lines = cut.lines.map(line => {
        const characterCount = Array.from(line.text).length;
        const firstFrame = TYPE_DELAY + Math.ceil(characterOffset * FRAMES_PER_CHARACTER);
        const lastFrame = TYPE_DELAY + Math.ceil((characterOffset + characterCount - 1) * FRAMES_PER_CHARACTER);
        const timing = {speaker: line.speaker, characterCount, characterOffset, firstFrame, lastFrame};
        characterOffset += characterCount;
        return timing;
      });
      const startFrame = globalStart;
      const endFrame = startFrame + cut.frames - 1;
      const typingEndLocalFrame = lines.length ? lines.at(-1).lastFrame : null;
      const result = {
        sceneId: scene.sceneId, cutId: cut.cutId, sceneStartFrame: sceneStart,
        sceneFrames: scene.frames, startFrame, endFrame, frames: cut.frames,
        characterCount: characterOffset, lines,
        typingEndFrame: typingEndLocalFrame === null ? null : startFrame + typingEndLocalFrame,
        holdFrames: typingEndLocalFrame === null ? null : cut.frames - 1 - typingEndLocalFrame,
        sampleFrame: startFrame + Math.min(cut.frames - 1, Math.floor(cut.frames * 0.8)),
      };
      globalStart += cut.frames;
      return result;
    });
  });
}
