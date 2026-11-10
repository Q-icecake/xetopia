import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdir, readFile, mkdir, cp, writeFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const world=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const game=resolve(world,'..');
const id=process.argv[2];
if(!/^cp\d{2}(?:-[a-z0-9]+)*$/.test(id??'')) throw Error('Use an immutable checkpoint id, e.g. cp01-r1');
const target=resolve(game,'checkpoints',id), source=resolve(world,'dist');
try {await access(target);throw Error(`Checkpoint already exists; choose a new id: ${id}`);} catch(e) {if(e.code!=='ENOENT')throw e;}
await access(resolve(source,'index.html'));
const files=[];
async function walk(dir) {for(const entry of await readdir(dir,{withFileTypes:true})) {const path=resolve(dir,entry.name);if(entry.isDirectory())await walk(path);else if(entry.isFile()){const bytes=await readFile(path);files.push({path:relative(source,path).replaceAll('\\','/'),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});}else throw Error('Non-file build artifact');}}
await walk(source);
await mkdir(dirname(target),{recursive:true});
await cp(source,target,{recursive:true,errorOnExist:true,force:false});
await writeFile(resolve(target,'checkpoint.json'),JSON.stringify({id,createdAt:new Date().toISOString(),files},null,2)+'\n');
console.log(JSON.stringify({id,path:target,url:`http://127.0.0.1:5173/checkpoints/${id}/`,files:files.length},null,2));
