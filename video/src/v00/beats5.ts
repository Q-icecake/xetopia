// Slice approved JSON at character offsets; no duplicated subtitle prose.
export type Beat5 = {id:string; start:number; end:number; text:string};
export const framesPerCharacter = 30 / 12;
export const beatRanges5 = [
  [[0,95],[95,140],[140,210]],
  [[210,300],[300,400],[400,510]],
  [[510,570],[570,640],[640,700]],
] as const;
const boundaries = [[0,17,27,43],[0,29,41,63],[0,22,49,73]];
export function splitBeats5(text:string, cut:number):Beat5[] {
  const offsets=boundaries[cut];
  if(text.length!==offsets[3])throw new Error('Approved text changed: review beat boundaries');
  const beats=beatRanges5[cut].map(([start,end],i)=>({id:`B${cut+1}${'abc'[i]}`,start,end,text:text.slice(offsets[i],offsets[i+1])}));
  if(beats.map(b=>b.text).join('')!==text || beats.slice(0,2).some(b=>!b.text.endsWith(' ')))throw new Error('Lossless beat split failed');
  return beats;
}
export function characterAge(frame:number,beat:Beat5,index:number) {
  return frame-beat.start-index*framesPerCharacter;
}
