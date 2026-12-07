import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {writeFile} from 'node:fs/promises';
const unit = process.argv[2] === 'unit';
const suite = unit ? ['game/world/tests/sound-check*.test.mjs'] : [
  'game/verification/session.test.mjs','game/verification/guide.test.mjs','game/verification/learning.test.mjs',
  'game/verification/video-proof.test.mjs','game/verification/sudoku-challenge.test.mjs',
  'game/verification/first-action-pilot.test.mjs','game/world/tests/*.test.mjs'];
const args = ['--import','./docs/evidence/cp24-r3/regression-output.mjs','--test','--test-reporter=tap',...suite];
const run = spawn(process.execPath,args,{stdio:['ignore','pipe','pipe'],windowsHide:true});
run.stderr.resume();
const done = new Promise(resolve => run.once('close',resolve));
const failures = [], counts = {};
for await (const line of createInterface({input:run.stdout})) {
  const count = /^# (tests|pass|fail|cancelled|skipped|todo) (\d+)/.exec(line);
  if (count) counts[count[1]] = Number(count[2]);
  const loc = /^\s*location: ['"](?:.*[\\/])?([\w-]+\.test\.mjs):(\d+):\d+/.exec(line);
  if (loc) failures.push(loc[1]+':'+loc[2]);
}
const exit = await done, result = {command:['node',...args].join(' '),exit,counts,failures};
await writeFile(new URL(unit?'unit.json':'regression.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({counts,failures,exit})); process.exitCode=exit;
