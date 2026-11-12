// Local, one-shot source derivation. No downloads or mutation of previous drafts.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const spec=fs.readFileSync(path.resolve(dir,'../../../docs/specs/V00_STYLE_DRAFT.md'),'utf8').split('## draft-7 작업 지시')[1];
const block=spec.split('```')[1];
const strings=Object.fromEntries(block.trim().split('\n').map(line=>{
  const m=line.match(/^(B\w+)\s+(.+?)\s*$/);
  let value=m[2].replace(/\s+\(말풍선\)$/,'');
  if(m[1]==='B2c1')value=value.slice(0,value.indexOf('␠'))+' ';
  return [m[1],value];
}));
const ranges=[[0,105],[105,200],[200,300],[300,390],[390,470],[470,540],[540,630],[630,700],[700,790],[790,890]];
const script=`// 기준: docs/specs/V00_STYLE_DRAFT.md, draft-7 코드 블록.\n// 이야기 기준: docs/planning/XETOPIA_STORY_RELAY_DRAFT1.md (읽기 전용).\nexport const relayText = ${JSON.stringify(strings,null,2)} as const;\nexport type RelayId = keyof typeof relayText;\nexport type RelayBeat = {id:RelayId;start:number;end:number;text:string};\nexport const relayBeats:RelayBeat[] = ${JSON.stringify(Object.keys(strings).map((id,i)=>({id,start:ranges[i][0],end:ranges[i][1]})),null,2)}.map(b=>({...b,id:b.id as RelayId,text:relayText[b.id as RelayId]}));\nexport const framesPerCharacter7=2.5;\nexport const mergeFrame7=540+Math.ceil(relayText.B2c2.indexOf('X')*framesPerCharacter7);\nexport const gammaFrame7=344;\n`;
fs.writeFileSync(path.join(dir,'relay-script.ts'),script,{flag:'wx'});
// Clone only the isolated drawing primitives; previous files stay byte-identical.
let research=fs.readFileSync(path.join(dir,'Research6.tsx'),'utf8');
const stack=research.slice(research.indexOf('// Same twenty-frame'),research.indexOf('export const Research6'));
fs.writeFileSync(path.join(dir,'Calendar7.tsx'),`import {interpolate} from 'remotion';\nimport {ink} from '../shared/Comic';\nconst clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;\n${stack.replace('const CalendarStack6=','export const Calendar7=')}`,{flag:'wx'});
let dream=fs.readFileSync(path.join(dir,'Dream6.tsx'),'utf8');
dream=dream.slice(0,dream.indexOf('export const Dream6='));
dream=dream.replace("import {Typewriter} from '../shared/Typewriter';",'');
dream=dream.replace("import {splitBeats5,framesPerCharacter} from './beats5';", "import {mergeFrame7} from './relay-script';");
dream=dream.replace("import {v00} from './story';",'').replace("import {mergeTiming6} from './timing6';",'');
dream=dream.replace('const SleepEntry5=', 'export const SleepEntry7=').replace('const Falling5=', 'export const Falling7=');
dream=dream.replace('const timing=mergeTiming6(splitBeats5(v00.cuts[1].subtitle!,1)[2],framesPerCharacter);','const timing={merge:400+(mergeFrame7-540)};');
// Sleep settles by translation/rotation only; no extra squash outside the two allowed impulses.
dream=dream.replace("scaleY={asleep?interpolate(frame,[300,316,366,399],[1,.85,.85,1],clamp):1}", 'scaleY={1}');
fs.writeFileSync(path.join(dir,'DreamPrimitives7.tsx'),dream,{flag:'wx'});
console.log(JSON.stringify({extractedIds:Object.keys(strings),mergeIndex:strings.B2c2.indexOf('X'),source:'draft-7 code block'},null,2));
