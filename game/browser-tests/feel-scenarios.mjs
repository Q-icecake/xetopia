// Retain cp18 seeds, education-calibration file, wrong answers, hazard quotas and reaction times.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const upper=process.argv.includes('--round3');
registerHooks({load(id,ctx,next){
  const result=next(id,ctx);
  if(upper&&id.endsWith('/feel.ts')){
    const original=result.source.toString();
    const source=original.replace(/stop:(70|110|90|60|100), flash:/g,'stop:120, flash:')
      .replace('iceSpeed:120','iceSpeed:110').replace('resultMs:800','resultMs:1200');
    assert.equal((source.match(/stop:120, flash:/g)??[]).length,5);
    return {...result,source};
  }
  if(!id.endsWith('/hearts-scenarios.mjs'))return result;
  let s=result.source.toString();
  function change(a,b){assert(s.includes(a),a);s=s.replace(a,b);}
  change("const out='docs/evidence/cp18-r1';","const out='docs/evidence/cp19-r1';");
  change("out+'/clean-shipped/report.json'","'docs/evidence/cp18-r1/clean-shipped/report.json'");
  change('const frame=(input={})=>','let pendingJump=false,pendingAttack=false;const frame=(input={})=>');
  change("w.step(1/120,{...empty,...input});","pendingJump||=!!input.jump;pendingAttack||=!!input.attack;w.feel.frame(1000/120,dt=>{w.step(dt,{...empty,...input,jump:pendingJump,attack:pendingAttack});pendingJump=pendingAttack=false;});");
  change("g.step(1/120);","g.feel.frame(1000/120,dt=>g.step(dt));");
  change("const wrongs={},","let bellRandom=(seed^0x45b312)>>>0;const bellInputs=[];const wrongs={},");
  change("jump({},'button');until(()=>w.bridge);",`jump({},'button');
    while(!w.bridge){
      bellRandom=(Math.imul(bellRandom,1664525)+1013904223)>>>0;
      const stopAt=2500+1000*bellRandom/2**32;
      until(()=>w.bellPhase==='count'&&w.buttonMs>=stopAt);
      assert(w.stopBell());bellInputs.push({stop:w.bellStoppedAt,success:w.bridge});
    }`);
  if(upper)change("out+'/scenarios.json'","out+'/round3-scenarios.json'");
  change('return {seed,ending:', 'return {seed,bellInputs,ending:');
  return {...result,source:s};
}});
await import('./hearts-scenarios.mjs');
