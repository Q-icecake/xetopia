// The standalone training course replaces its child dialog at each phase.
export function listenToCourse(container, sound, snapshot) {
  if (!container?.querySelector?.('[data-course-phase]')) return;
  const abort = new AbortController();
  let previousPractice = !!snapshot()?.practiceResult;
  const observer = new MutationObserver(() => {
    if (!container.querySelector('[data-course-phase]')) { observer.disconnect(); abort.abort(); return; }
    const practice = !!snapshot()?.practiceResult;
    if (practice && !previousPractice) sound.play('P05');
    previousPractice = practice;
  });
  observer.observe(container,{childList:true});
  const dialog = target => target.closest('dialog.sudoku[data-course-phase="practice"]');
  container.addEventListener('click',e => {
    const b=e.target.closest('button,[data-cell]');
    if (!b || b.disabled || !dialog(b) || b.matches('[type="submit"],[data-act="close"],[data-action="close"],[data-course-switch]')) return;
    if (b.dataset.act === 'hint') {
      const before=snapshot()?.practice?.hintStage;
      queueMicrotask(()=>{if(snapshot()?.practice?.hintStage>before)sound.play('P02');});
    } else sound.input();
  },{capture:true,signal:abort.signal});
  container.addEventListener('change',e => { if (dialog(e.target)) sound.input(); },{signal:abort.signal});
  container.addEventListener('keydown',e => {
    if (!dialog(e.target) || !/^[1-9]$/.test(e.key) || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    const learning=snapshot()?.practice?.learning;
    if(learning?.view==='learn' && learning.step<3) sound.input();
  },{capture:true,signal:abort.signal});
  container.addEventListener('submit',e => {
    if (!dialog(e.target)) return;
    queueMicrotask(() => {
      const s = snapshot();
      if (s?.phase === 'practice' && s.practice?.state === 'playing') sound.play('P03');
    });
  },{signal:abort.signal});
}
