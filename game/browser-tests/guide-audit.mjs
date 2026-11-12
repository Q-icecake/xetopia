import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
const before=JSON.parse(await readFile('docs/evidence/cp16/source-manifest-before.json'));
const after=JSON.parse(await readFile('docs/evidence/cp16/source-manifest.json'));
const old=new Map(before.files.map(f=>[f.path,f.sha256]));
const own=new Set(['game/world/src/story-main.ts','game/world/src/puzzle-preview.ts','game/minigames/guides/provenance.json']);
const concurrent=new Set(['game/minigames/choice.mjs','game/minigames/choice.css']);
const modified=after.files.filter(f=>old.has(f.path)&&old.get(f.path)!==f.sha256).map(f=>({...f,before:old.get(f.path),owner:own.has(f.path)?'T13':concurrent.has(f.path)?'T14':'UNEXPECTED'}));
const unchanged=after.files.filter(f=>old.get(f.path)===f.sha256);
const extra=[];
for(const path of ['AGENTS.md','docs/roles/engineering.md','docs/specs/T13_GUIDE_INTEGRATION.md','game/package.json','game/package-lock.json','game/world/package.json','game/world/package-lock.json','game/browser-tests/package.json','game/browser-tests/package-lock.json','story_handoff_cp15/XETOPIA_APPROVED_STORY.json','story_handoff_cp15/XETOPIA_GEMINI_PRODUCTION.txt']){
 try{extra.push({path,sha256:hash(await readFile(path))});}catch(e){if(e.code!=='ENOENT')throw e;}
}
const cp=JSON.parse(await readFile('game/checkpoints/cp16-r1/checkpoint.json'));
const buildMatches=[];
for(const f of cp.files)buildMatches.push({path:f.path,same:hash(await readFile('docs/evidence/cp16/build/'+f.path))===f.sha256});
const report={status:modified.some(f=>f.owner==='UNEXPECTED')||buildMatches.some(f=>!f.same)?'failed':'passed',modified,unchangedCount:unchanged.length,unchanged,extra,buildMatches,note:'Extra files are final read-only fingerprints, not a claimed before/after comparison. Git was not invoked. T14 changes are attributed separately.'};
await writeFile('docs/evidence/cp16/source-preservation.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,modified:modified.map(f=>({path:f.path,owner:f.owner})),unchanged:unchanged.length,buildMatches:buildMatches.length}));
if(report.status!=='passed')process.exitCode=1;
