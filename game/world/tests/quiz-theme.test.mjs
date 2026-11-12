import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {choiceLocation,GYARU_RIDDLE} from '../../minigames/choice.mjs';
import {TERRACE_QUESTIONS} from '../../minigames/terrace-questions.mjs';
import {HORROR_QUESTIONS} from '../../minigames/horror-questions.mjs';
const root=resolve(import.meta.dirname,'../../..');
const baseline=JSON.parse(await readFile(resolve(root,'docs/evidence/t14-quiz-theme/input-baseline.json'),'utf8'));
test('T14/T15 change presentation only; all choice logic and data strings stay identical',async()=>{
 const normalize=text=>text.replaceAll('\r\n','\n').replace(/export function choiceLocation\(puzzle\)\{[\s\S]*?\n\}\n\n/,'').split('\n').filter(line=>!line.includes("const dialog=document.createElement('dialog')")&&!line.includes('dialog.innerHTML=')).join('\n');
 const actual=await readFile(resolve(root,'game/minigames/choice.mjs'),'utf8');
 assert.equal(normalize(actual),normalize(baseline['game/minigames/choice.mjs'].text));
});
test('location chip removes only a last location segment already included in the title',()=>{
 assert.equal(choiceLocation(GYARU_RIDDLE),'갸루 · 첫 번째 상자의 수수께끼');
 for(const p of [...Object.values(TERRACE_QUESTIONS),...Object.values(HORROR_QUESTIONS)])assert.equal(choiceLocation(p),p.location+' · '+p.title);
 assert.equal(choiceLocation({location:'장소 · 장치',title:'장치의 질문'}),'장소 · 장치의 질문');
});
test('T14 preserves all toy behavior, question definitions, shared CSS and existing regression tests byte for byte',async()=>{
 for(const path of ['game/minigames/toys.mjs','game/minigames/terrace-questions.mjs','game/minigames/horror-questions.mjs','game/minigames/experience.css','game/world/tests/choice.test.mjs','game/world/tests/island.test.mjs','game/world/tests/horror.test.mjs']){
  assert.equal(createHash('sha256').update(await readFile(resolve(root,path))).digest('hex'),baseline[path].sha256,path);
 }
});
test('Every WebP provenance entry matches the original PNG and derived asset',async()=>{
 const provenance=JSON.parse(await readFile(resolve(root,'game/minigames/assets/quiz/provenance.json'),'utf8'));
 assert.equal(provenance.assets.length,4);
 for(const asset of provenance.assets){assert.equal(asset.width,1280);assert(asset.height>0);
  for(const [path,sha] of [[asset.source,asset.sourceSha256],[asset.destination,asset.sha256]])assert.equal(createHash('sha256').update(await readFile(resolve(root,path))).digest('hex'),sha,path);
  const webp=await readFile(resolve(root,asset.destination));assert.equal(webp.toString('ascii',0,4),'RIFF');assert.equal(webp.toString('ascii',8,12),'WEBP');
 }
});
