// Reuse T14's guarded serial runner; preserve the stopped T13 lock and shared scripts.
import {render5} from '../DC/render-dc.mjs';
import {verify5} from '../DC/verify-dc.mjs';
const [operation,flag]=process.argv.slice(2);
if(operation==='render'&&[undefined,'--preview','--pilot'].includes(flag))await render5('K7',{preview:flag==='--preview',pilot:flag==='--pilot'});
else if(operation==='verify'&&!flag){const r=await verify5('K7');if(r.status!=='PASS')process.exitCode=1;}
else throw Error('Usage: run.mjs render [--preview|--pilot] or verify');
