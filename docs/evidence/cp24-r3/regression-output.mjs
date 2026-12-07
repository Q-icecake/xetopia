// Preserve G-04's read-only fixtures while directing its two output paths into this run.
import {registerHooks} from 'node:module';
const pilot = new URL('../../../game/verification/first-action-pilot.test.mjs',import.meta.url).href;
registerHooks({load(url,context,next) {
  const result = next(url,context);
  if (url !== pilot) return result;
  let source = result.source.toString();
  for (const [before,after] of [
    ['docs/evidence/cp23-p3/work','docs/evidence/cp24-r3/work'],
    ['docs/evidence/cp23-p3/presentation-metrics.json','docs/evidence/cp24-r3/work/g04-layout-metrics.json'],
  ]) {
    if (source.split(before).length !== 2) throw Error('G-04 output location changed');
    source = source.replace(before,after);
  }
  return {...result,source};
}});
