import { readFile, readdir } from 'node:fs/promises';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const id=process.argv[2];
if(!/^cp\d{2}(?:-[a-z0-9]+)*$/.test(id??''))throw Error('Invalid checkpoint id');
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../checkpoints',id);
const manifest=JSON.parse(await readFile(resolve(root,'checkpoint.json'),'utf8'));
if(manifest.id!==id)throw Error('Manifest identity mismatch');
for(const entry of manifest.files) {
  const path=resolve(root,entry.path),rel=relative(root,path);
  if(rel.startsWith('..')||isAbsolute(rel))throw Error('Path outside checkpoint');
  const bytes=await readFile(path);
  if(bytes.length!==entry.bytes||createHash('sha256').update(bytes).digest('hex')!==entry.sha256)throw Error('Changed checkpoint: '+entry.path);
}
const actual=[];
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const path=resolve(dir,e.name);if(e.isDirectory())await walk(path);else actual.push(relative(root,path).replaceAll('\\','/'));}}
await walk(root);
if(actual.length!==manifest.files.length+1)throw Error('Unexpected checkpoint files');
console.log(JSON.stringify({status:'passed',id,files:manifest.files.length,unchanged:true},null,2));
