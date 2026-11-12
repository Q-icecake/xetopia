// Invocation-local loader: reuse the existing checkpoint command without overwriting world/dist.
// Only checkpoint.mjs's fixed input directory changes. Its copying/hash/immutability checks stay intact.
import {registerHooks} from 'node:module';
const checkpoint=new URL('../world/scripts/checkpoint.mjs',import.meta.url).href;
registerHooks({load(url,context,nextLoad){
 const result=nextLoad(url,context);
 if(url!==checkpoint)return result;
 const input=process.env.XETOPIA_CHECKPOINT_BUILD??'../../docs/evidence/cp16/build';
 const before="source=resolve(world,'dist')",after='source=resolve(world,'+JSON.stringify(input)+')';
 const source=result.source.toString();if(!source.includes(before))throw Error('Checkpoint script changed; inspect fixed source path');
 return {...result,source:source.replace(before,after)};
}});
