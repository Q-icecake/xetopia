// Invocation-only output redirect: preserve the previous cp16 evidence directory.
// Usage: node --import ./game/browser-tests/guide-preservation.mjs game/verification/verify-preservation.mjs cp16-r2
import {registerHooks} from 'node:module';
const target=new URL('../verification/verify-preservation.mjs',import.meta.url).href;
registerHooks({load(url,context,nextLoad){
 const result=nextLoad(url,context);if(url!==target)return result;
 const source=result.source.toString(),before="checkpoint.split('-')[0]";
 if(!source.includes(before))throw Error('Preservation output path changed; inspect before running');
 return {...result,source:source.replace(before,'checkpoint')};
}});
