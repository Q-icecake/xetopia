async(page,options={})=>{
 const url=options.baseURL??'http://127.0.0.1:5173/';
 const boardRun=async(page,url)=>{
  await page.goto(new URL('/dev/',url).href);
  return await page.evaluate(async()=>{
    const grid=await import('/minigames/grid-ui.mjs'),akari=await import('/minigames/akari-ui.mjs');const reports=[];
    for(const kind of ['grid','akari']){
      const gridMode=kind==='grid',api=gridMode?grid:akari,mount=gridMode?api.mountGrid:api.mountAkari,adapter=gridMode?api.gridAdapter:api.akariAdapter;
      const puzzle=await(await fetch('/minigames/data/'+(gridMode?'power-grid':'akari-main')+'.json')).json(),root=document.createElement('div');document.body.append(root);
      const context={puzzle,stageId:'test-only',slotId:'test-only.'+kind,attemptId:'a'},results=[];let handle;
      const click=selector=>root.querySelector(selector).dispatchEvent(new MouseEvent('click',{bubbles:true}));
      const solve=()=>{if(gridMode)for(const id of puzzle.oneOptimalAnswer)click('svg [data-edge="'+id+'"]');else for(const cell of puzzle.oneSolution)click('[data-cell="'+cell.join(',')+'"]');click('[data-action="submit"]');};
      handle=mount(root,{...context,snapshot:{version:1,puzzleId:puzzle.puzzleId,validatorVersion:adapter.version,selection:[],activeMs:75000}},r=>results.push(r));
      for(let i=0;i<3;i++)click('[data-action="hint"]');click('[data-action="guide"]');if(handle.getSnapshot().selection.length||results.length)throw Error(kind+' hint auto-solves');
      solve();click('[data-action="submit"]');click('[data-action="close"]');click('[data-action="close"]');if(results.length!==1||results[0].outcome!=='solved')throw Error(kind+' duplicate success');handle.destroy();results.length=0;
      handle=mount(root,{...context,attemptId:'b'},r=>results.push(r));solve();const saved=handle.getSnapshot();handle.destroy();handle.destroy();await new Promise(r=>setTimeout(r,gridMode?2100:1000));if(results.length)throw Error(kind+' cleanup emits');
      handle=mount(root,{...context,attemptId:'c',snapshot:saved},r=>results.push(r));await new Promise(r=>setTimeout(r,gridMode?2100:1000));if(results.length!==1||results[0].outcome!=='solved')throw Error(kind+' verified feedback resume');handle.destroy();
      handle=mount(root,{...context,puzzle:null},r=>results.push(r));if(!root.querySelector('[data-action="submit"]').disabled)throw Error(kind+' bad data enabled');handle.destroy();root.remove();
      reports.push({module:kind,status:'passed',checks:['all hints and guide do not auto-fill or solve','duplicate submit and success-close yield one verified result','external cleanup is idempotent and cancels transitions','verified feedback resumes once','missing data disables submission']});
    }
    return {status:'passed',reports};
  });
};
 const boards=await boardRun(page,url);
 const choices=await page.evaluate(async()=>{
  const {mountChoice,GYARU_RIDDLE}=await import('/minigames/choice.mjs');
  const {TERRACE_QUESTIONS}=await import('/minigames/terrace-questions.mjs');
  const {HORROR_QUESTIONS}=await import('/minigames/horror-questions.mjs');
  const reports=[];
  for(const puzzle of [GYARU_RIDDLE,...Object.values(TERRACE_QUESTIONS),...Object.values(HORROR_QUESTIONS)]){
   const root=document.createElement('div');document.body.append(root);let results=[],saved,handle;
   const mount=snapshot=>mountChoice(root,{puzzle,stageId:'fixture',slotId:puzzle.puzzleId,attemptId:crypto.randomUUID(),snapshot},(r,s)=>{results.push(r);saved=s;});
   const click=sel=>root.querySelector(sel).click(),submit=()=>root.querySelector('form').requestSubmit();
   handle=mount();click('[data-choice-act="hint"]');if(results.length||handle.getSnapshot().choice!==null)throw Error('hint solved');
   click('input[value="'+puzzle.options.find(o=>o.id!==puzzle.answer).id+'"]');submit();if(handle.getSnapshot().submitted)throw Error('wrong answer awarded');
   const wrong=handle.getSnapshot().choice;click('[data-choice-act="close"]');handle.destroy();
   handle=mount(saved);if(handle.getSnapshot().choice!==wrong)throw Error('wrong choice lost');results=[];
   click('input[value="'+puzzle.answer+'"]');submit();submit();click('[data-choice-act="close"]');click('[data-choice-act="close"]');handle.destroy();
   await new Promise(r=>setTimeout(r,750));if(results.length!==1||results[0].outcome!=='solved')throw Error('duplicate success');
   results=[];handle=mount();click('input[value="'+puzzle.answer+'"]');submit();saved=handle.getSnapshot();handle.destroy();handle.destroy();
   await new Promise(r=>setTimeout(r,750));if(results.length)throw Error('cleanup emitted');
   handle=mount(saved);await new Promise(r=>setTimeout(r,750));if(results.length!==1||results[0].outcome!=='solved')throw Error('feedback did not resume once');
   handle.destroy();root.remove();reports.push({puzzleId:puzzle.puzzleId,status:'passed'});
  }return reports;
 });
 return {status:'passed',checks:['grid and Akari: hints, duplicate submit, success close, external destroy, verified resume and bad data','all five choice quizzes: hint cannot solve, wrong/close/resume, one success, destroy cancels timer and verified resume'],boards,choices,scope:'Isolated component lifecycle fixtures; no campaign state injected.'};
}
