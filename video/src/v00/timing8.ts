import {relayText, type RelayId} from './relay-script';
// Authored draft-8 timing; source dialogue is imported, never transcribed.
export const boundaries8 = [0,105,200,300,390,470,540,630,700,810,930,960];
export const beats8 = (Object.keys(relayText) as RelayId[]).map((id,i)=>({id,start:boundaries8[i],end:boundaries8[i+1],text:relayText[id]}));
export const framesPerCharacter8=2.5;
export const bubbleFade8=930;
export const lastGlyph8=810+Math.ceil((Array.from(relayText.B3c).length-1)*framesPerCharacter8);
export const squash8=(frame:number,start:number)=>{const t=(frame-start)/7.8;return t>=0&&t<1?Math.sin(Math.PI*t)*(1-t):0;};
export const shake8=(frame:number,start:number,amplitude=4)=>{const t=frame-start;return t>=0&&t<8?Math.sin(t*2.6)*amplitude*(1-t/8):0;};
