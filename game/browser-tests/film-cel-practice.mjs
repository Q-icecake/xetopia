import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {evidence,localBrowser} from './film-local.mjs';
import {installReplayDriver} from './film-result-fixture.mjs';
import {solveGuide,guideFrame} from './guide-driver.mjs';

const run=await localBrowser(),page=await run.page();
let current,step='boot';
const rows=[], finished=Symbol('verified repeat');
try{
  await installReplayDriver(page);
  await page.route('**/*V00*.mp4',r=>r.fulfill({status:404,body:''}));
  await page.addInitScript(()=>{
    window.i03Transitions=[];
    const open=HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal=function(){
      const r=open.call(this);
      if(this.id==='opening'&&['V22','V23','V24'].includes(this.dataset.film)){
        window.i03Transitions.push(this.dataset.film);
        this.querySelector('video').addEventListener('loadeddata',()=>this.querySelector('[data-film-skip]').click(),{once:true});
        if(this.querySelector('video').readyState>=2)queueMicrotask(()=>this.querySelector('[data-film-skip]').click());
      }
      return r;
    };
  });
  for(const [kind,id] of [['sudoku','V22'],['grid','V23'],['akari','V24']]){
    if(process.argv[2]&&process.argv[2]!==kind)continue;
    current=kind;step='open';
    await page.goto(run.url);
    await page.waitForFunction(()=>window.xetopiaInspect?.().film.V00.state==='failed');
    await page.evaluate(kind=>window.i03MountPractice(kind),kind);
    const options={fullIntro:false,capture:async(_kind,label)=>{
        if(label!=='challenge-wrong'&&label!=='result')return;
        const f=await guideFrame(page);
        const review=f.locator('button[data-act="practice-review"]:visible').first();
        if(!await review.count())return;
        step='practice review';assert.deepEqual(await page.evaluate(()=>window.i03Transitions),[id]);
        await review.click();
        const phase=()=>page.evaluate(()=>window.i03PracticePhase());
        assert.ok(['practice','bridge-0','bridge-1'].includes(await phase()));
        // Previously verified practice work is restored by the guide itself.
        for(let i=0;i<3&&await phase()!=='challenge';i++){
          step='reconfirm practice';
          const next=f.locator(kind==='sudoku'?'[data-act="next-bridge"]':'[data-act="return"]:visible,[data-act="next"]:visible').last();
          if(!await next.isEnabled()){
            const check=f.locator(kind==='sudoku'?'[data-act="b-check"]':'[data-act="check"]').last();
            await check.click();
          }
          await next.click();
        }
        await page.waitForFunction(()=>window.i03PracticePhase()==='challenge');
        await page.waitForTimeout(200);
        assert.deepEqual(await page.evaluate(()=>window.i03Transitions),[id]);
        rows.push({kind,id,firstTransition:1,reviewedPractice:true,returnedToChallenge:true,repeatFilms:0});
        throw finished;
      }};
    try{await solveGuide(page,kind,options);throw Error('review not reached');}
    catch(e){if(e!==finished)throw e;}
    // A separate attempt starts with fresh guide state in the same campaign. This also
    // exercises the director's once-per-run policy after a new observer is attached.
    step='fresh attempt';
    await page.evaluate(kind=>{window.i03ClosePractice();window.i03MountPractice(kind);},kind);
    let practised=false;
    try{
      await solveGuide(page,kind,{fullIntro:false,capture:async(_kind,label)=>{
        if(label==='practice')practised=true;
        if(label!=='challenge-wrong')return;
        assert.ok(practised);assert.equal(await page.evaluate(()=>window.i03PracticePhase()),'challenge');
        assert.deepEqual(await page.evaluate(()=>window.i03Transitions),[id]);
        rows.at(-1).repeatedFromStart=true;throw finished;
      }});
      throw Error('fresh practice not completed');
    }catch(e){if(e!==finished)throw e;}
  }
  if(rows.length===3)await writeFile(join(evidence,'practice-replay.json'),JSON.stringify({browser:run.browser.version(),
    fixture:'existing guide UI mounted in memory test entry, production transition observer and player',rows},null,2)+'\n');
  console.log('PASS real guide practice review',rows.length);
}catch(e){
  const f=await guideFrame(page).catch(()=>null);
  const controls=await f?.evaluate(()=>{
    const safe=new Set(['next','finish','check','b-check','next-bridge','practice-review','restart','retry','challenge-finish','continue','back','return']);
    return Array.from(document.querySelectorAll('button[data-act]')).filter(b=>safe.has(b.dataset.act)&&b.getClientRects().length)
      .map(b=>[b.dataset.act,!b.disabled]);
  }).catch(()=>[]);
  console.error('FAILED',current,step,e.name,controls);process.exitCode=1;
}
finally{await run.close();}
