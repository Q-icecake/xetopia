async(page,options={})=>{
 const checks=[],errors=[],assert=(ok,msg)=>{if(!ok)throw Error(msg);checks.push(msg);};page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(new URL('/dev/',options.baseURL).href);
 await page.evaluate(async()=>{
  const {sudokuCourse}=await import('/minigames/sudoku-course.mjs');const {SudokuSession}=await import('/logic/session.mjs');
  const host=document.createElement('div');document.body.append(host);window.courseResults=[];
  const context={stageId:'contract-fixture',slotId:'isolated',attemptId:'seed'},session=new SudokuSession(sudokuCourse.practice,context);session.interact('skip');
  window.courseSaved=session.getSnapshot();session.destroy();window.courseOpen=()=>{const c={...context,attemptId:crypto.randomUUID()};window.courseHandle=sudokuCourse.mount(host,{...c,snapshot:window.courseSaved},(r,s)=>{window.courseResults.push({r,valid:sudokuCourse.validate(null,c,r)});window.courseSaved=s;window.courseHandle.destroy();});};window.courseOpen();
 });
 for(const[d,n]of [[5,2],[1,1],[3,3]])await page.locator(`input[data-digit="${d}"][value="${n}"]`).check();await page.locator('.su-submit').click();await page.locator('[data-act=close]').click();
 let records=await page.evaluate(()=>window.courseResults);assert(records.length===1&&records[0].valid&&records[0].r.outcome==='cancelled','close during verified practice feedback does not award or reopen');
 assert((await page.evaluate(()=>window.courseSaved)).phase==='challenge','practice feedback close preserves challenge entry');
 await page.evaluate(()=>window.courseOpen());await page.waitForSelector('dialog[data-course-phase=challenge]');
 for(const[id,n]of [['total-nine',2],['remaining-two',0],['remaining-one-three',5]])await page.locator(`input[data-question="${id}"][value="${n}"]`).check();
 await page.locator('[data-action=close]').click();assert((await page.evaluate(()=>window.courseResults.at(-1).r)).outcome==='cancelled','correct unsubmitted challenge is not success');
 await page.evaluate(()=>window.courseOpen());await page.locator('.su-submit').click();
 await page.evaluate(()=>{window.courseSaved=window.courseHandle.getSnapshot();window.courseHandle.destroy();window.courseHandle.destroy();});await page.waitForTimeout(1300);
 assert((await page.evaluate(()=>window.courseResults)).length===2,'destroy during real success feedback cancels timer and emits nothing');
 await page.evaluate(()=>window.courseOpen());await page.locator('[data-action=close]').click();await page.waitForTimeout(1300);
 records=await page.evaluate(()=>window.courseResults);assert(records.length===3&&records[2].valid&&records[2].r.outcome==='solved','restored verified success close returns exactly once');
 // Fake child callbacks isolate stale/duplicate handling; they do not claim real puzzle solving.
 await page.evaluate(async()=>{
  const {createCourse}=await import('/minigames/course.mjs');const host=document.createElement('div');document.body.append(host);window.stubCallbacks=[];window.stubResults=[];
  const mount=(host,c,done)=>{const d=document.createElement('dialog');d.innerHTML='<header>fixture</header>';host.append(d);window.stubCallbacks.push(outcome=>done({contractVersion:'XETO-10M-2.0',...c,puzzleId:c.puzzle.puzzleId,moduleId:'fixture',validatorVersion:'fixture/1',outcome,answerEvidence:{}},{}));return {getSnapshot:()=>({}),destroy:()=>d.remove()};};
  const validate=(p,c,r)=>r.puzzleId===p.puzzleId&&r.attemptId===c.attemptId;
  const course=createCourse({id:'test/1',practice:{puzzleId:'p'},challenge:{puzzleId:'c'},mountPractice:mount,mountChallenge:mount,validatePractice:validate,validateChallenge:validate});
  window.stub=course.mount(host,{stageId:'fixture',slotId:'fixture',attemptId:'fixture'},r=>window.stubResults.push(r));
  window.stubCallbacks[0]('solved');window.stubCallbacks[0]('solved');window.stubCallbacks[0]('cancelled');
 });
 assert((await page.evaluate(()=>window.stubResults)).length===0,'late and duplicate practice callbacks cannot end challenge');
 await page.evaluate(()=>{window.stub.destroy();window.stubCallbacks[1]('solved');});assert((await page.evaluate(()=>window.stubResults)).length===0,'disposed course ignores late real-stage callback');
 assert(!errors.length,'no lifecycle errors');return {status:'passed',checks,errors,scope:'Isolated actual-module lifecycle plus explicitly mocked callback race fixtures; fresh required learning is covered in course-sudoku.'};
}
