import source from '../story/story-v4.json';
import {MOTION} from './tokens';

export type Speaker = 'narration' | 'char_x' | 'boss';
export type StoryLine = {speaker: Speaker; style: string; text: string};
export type StoryCut = {cutId: string; durationSec: number; frames: number;
  visualAction: string; lines: StoryLine[]; charCount: number; minReadSec: number};
export type StoryScene = {sceneId: string; gameTransition: string; frames: number;
  firstViewRequired: boolean; cuts: StoryCut[]};
export type Story = {fps: number; scenes: StoryScene[]};
export const story = source as Story;
export const scenes = story.scenes;
export const getScene = (id: string): StoryScene => {
  const scene = scenes.find(s => s.sceneId === id);
  if (!scene) throw new Error(`Unknown scene: ${id}`);
  return scene;
};
export const getCut = (id: string): StoryCut => {
  const cut = scenes.flatMap(s => s.cuts).find(c => c.cutId === id);
  if (!cut) throw new Error(`Unknown cut: ${id}`);
  return cut;
};
export const sceneStartFrame = (id: string) => {
  getScene(id);
  return scenes.slice(0, scenes.findIndex(s => s.sceneId === id)).reduce((n, s) => n + s.frames, 0);
};
export const cutStartInScene = (id: string) => {
  getCut(id);
  const scene = scenes.find(s => s.cuts.some(c => c.cutId === id))!;
  return scene.cuts.slice(0, scene.cuts.findIndex(c => c.cutId === id)).reduce((n, c) => n + c.frames, 0);
};
export const cutStartInFilm = (id: string) => {
  getCut(id);
  return sceneStartFrame(scenes.find(s => s.cuts.some(c => c.cutId === id))!.sceneId) + cutStartInScene(id);
};
export const glyphFrame = (index: number) => Math.ceil(index * MOTION.framesPerGlyph);
export const lineTiming = (cut: StoryCut) => {
  let offset = 0;
  return cut.lines.map(line => {
    const characterOffset = offset, count = Array.from(line.text).length;
    offset += count;
    const lastFrame = count ? glyphFrame(offset - 1) : 0;
    return {line, characterOffset, count, firstFrame: glyphFrame(characterOffset),
      lastFrame, holdFrames: cut.frames - 1 - lastFrame};
  });
};
export const totalFrames = scenes.reduce((sum, scene) => sum + scene.frames, 0);
