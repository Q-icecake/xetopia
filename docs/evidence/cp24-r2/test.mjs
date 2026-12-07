// Only counts and source locations leave the test runner, including on assertion failures.
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {writeFile} from 'node:fs/promises';
import {basename} from 'node:path';

const suites={
  regression:['game/verification/session.test.mjs','game/verification/guide.test.mjs','game/verification/learning.test.mjs',
    'game/verification/video-proof.test.mjs','game/verification/sudoku-challenge.test.mjs','game/verification/first-action-pilot.test.mjs','game/world/tests/*.test.mjs'],
  guide:['game/verification/guide-integration.test.mjs'],
  results:['game/verification/film-results.test.mjs'],
};
const suite=process.argv[2], files=suites[suite];
if(!files)throw Error('Unknown suite');
const args=['--test','--test-reporter=tap',...files];
const child=spawn(process.execPath,args,{stdio:['ignore','pipe','pipe'],windowsHide:true});
child.stderr.resume();
const done=new Promise(resolve=>child.once('close',resolve));
const rows=createInterface({input:child.stdout}), counts={}, failures=[],errorCodes=[];
for await(const line of rows){
  const count=/^# (tests|pass|fail|skipped|cancelled|todo) (\d+)/.exec(line);
  if(count)counts[count[1]]=Number(count[2]);
  const location=/^\s*location: ['"](?:.*[\\/])?([\w-]+\.test\.mjs):(\d+):\d+/.exec(line);
  if(location)failures.push(basename(location[1])+':'+location[2]);
  const error=/^\s*code: ['"](ENOENT|EACCES|ERR_ASSERTION|ERR_TEST_FAILURE)['"]/.exec(line);
  if(error)errorCodes.push(error[1]);
}
const exit=await done;
const summary={command:['node',...args].join(' '),exit,counts,failures,errorCodes};
await writeFile(new URL(suite+'.json',import.meta.url),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary));
process.exitCode=exit;
