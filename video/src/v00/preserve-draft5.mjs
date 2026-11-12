import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const out = 'video/out/v00-draft5';
const edits = ['video/src/Root.tsx', 'video/src/v00/Research.tsx'];
const additions = ['video/src/v00/V00Draft5.tsx','video/src/v00/Research5.tsx','video/src/v00/Dream5.tsx','video/src/v00/Discover5.tsx','video/src/v00/beats5.ts','video/src/shared/Typewriter.tsx','video/src/v00/render-draft5.mjs','video/src/v00/verify-draft5.mjs','docs/specs/V00_STYLE_DRAFT5.report.md'];
function snapshot(dir = '') {
  const result = {};
  for (const e of fs.readdirSync(path.join(repo, dir), {withFileTypes:true})) {
    const p = dir ? `${dir}/${e.name}` : e.name;
    if (['node_modules','.git','.codex-runs'].includes(e.name) || p === out) continue;
    if (e.isDirectory()) Object.assign(result, snapshot(p));
    else if (e.isFile()) {
      const s = fs.statSync(path.join(repo,p));
      result[p] = {size:s.size,mtimeMs:s.mtimeMs,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(repo,p))).digest('hex')};
    }
  }
  return result;
}
fs.mkdirSync(path.join(repo,out),{recursive:true});
const current = snapshot();
if(process.argv.includes('--before')) {
  fs.writeFileSync(path.join(repo,out,'preservation-before.json'),JSON.stringify(current,null,2),{flag:'wx'});
  console.log(`BASELINE ${Object.keys(current).length} files`);
} else {
  const before=JSON.parse(fs.readFileSync(path.join(repo,out,'preservation-before.json'),'utf8'));
  const changed=Object.keys(before).filter(p=>JSON.stringify(before[p])!==JSON.stringify(current[p]));
  const added=Object.keys(current).filter(p=>!before[p]);
  const unexpected=[...changed.filter(p=>!edits.includes(p)),...added.filter(p=>!additions.includes(p))];
  const result={checkedFiles:Object.keys(before).length,changed,added,unexpected,
    protectedFiles:Object.keys(before).filter(p=>p.startsWith('game/')||p.startsWith('story_handoff_cp15/')).length,
    priorDraftFiles:Object.fromEntries(['v00-draft','v00-draft2','v00-draft3','v00-draft4'].map(d=>[d,Object.keys(before).filter(p=>p.startsWith(`video/out/${d}/`)).length]))};
  fs.writeFileSync(path.join(repo,out,'preservation-result.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify(result,null,2));
  if(unexpected.length)process.exitCode=1;
}
