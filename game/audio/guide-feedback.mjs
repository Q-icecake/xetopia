import {GUIDES, extractGuideAnswers, verifyGuideAnswer} from '../minigames/guide-contract.mjs';
import {activate, frameBlur, frameFocus, muteKey} from './link.mjs';

// Observe the confirmed iframe after its own handlers have persisted the user's action.
// Never write widgetState or install a result callback in the guide.
export function listenToGuide(container, sound) {
  const frame = container?.querySelector?.('iframe.xeto-guide-frame');
  const kind = frame?.closest('dialog')?.dataset.guide;
  if (!GUIDES[kind]) return;
  const bind = () => {
    const doc = frame.contentDocument, win = frame.contentWindow;
    if (!doc || !win) return;
    const state = () => frame.__xetoGuideAPI?.widgetState?.privateContent?.[GUIDES[kind].key];
    const passed = new Set();
    const initial = state();
    if (initial?.phase === 'challenge' || initial?.phase === GUIDES[kind].resultPhase) passed.add('practice');
    if (initial?.phase === GUIDES[kind].resultPhase) passed.add('challenge');
    frameFocus();
    win.addEventListener('focus',frameFocus);
    win.addEventListener('blur',() => { if (!frame.ownerDocument.hasFocus()) frameBlur(); });
    for (const type of ['keydown','pointerdown','click']) doc.addEventListener(type,activate,{capture:true,once:true});
    win.addEventListener('keydown',muteKey,true);
    doc.addEventListener('input', e => { if (e.target.matches('[data-work]')) sound.input(); });
    doc.addEventListener('keydown',e => {
      if (kind === 'sudoku' && e.defaultPrevented && /^[1-9]$/.test(e.key)) sound.input();
    });
    const observed = new Set(['next','finish','next-bridge','challenge-finish','check','b-check','q-check','t-check','help','help-next','help-prev']);
    const beforeClick = new WeakMap();
    doc.addEventListener('click',e => {
      const act=e.target.closest('button')?.dataset.act;
      if(observed.has(act)) beforeClick.set(e,state());
    },true);
    doc.addEventListener('contextmenu',e => {
      if(kind==='akari' && !frame.inert && e.defaultPrevented && e.target.closest('button.ak-cell')) sound.input();
    });
    function reward(phase,raw) {
      if(passed.has(phase) || !verifyGuideAnswer(kind,phase,extractGuideAnswers(kind,raw)[phase])) return false;
      passed.add(phase); sound.verified(phase); sound.play(phase==='practice'?'P05':'P04');
      return true;
    }
    doc.addEventListener('click',e => {
      if (frame.inert && !e.target.closest('[data-act="check"],[data-act="b-check"]')) return;
      const b = e.target.closest('button,[data-edge],[data-cell],[data-intro-target]');
      if (!b || b.disabled) return;
      const act = b.dataset.act;
      if (act === 'retry') passed.delete('challenge');
      if (!observed.has(act)) {
        sound.input(); return;
      }
      const raw = state();
      const before=beforeClick.get(e);
      if (!raw || !before) return;
      if (act.startsWith('help')) {
        if (Object.entries(raw.help ?? {}).some(([k,h]) => h.open && (!before.help?.[k]?.open || h.level !== before.help[k].level))) sound.play('P02');
        return;
      }
      if (['next','next-bridge','finish','challenge-finish'].includes(act)) {
        if (raw.phase !== before.phase && raw.phase === 'challenge' && ['practice','bridge-1'].includes(before.phase)) reward('practice',raw);
        else if (before.phase==='challenge' && raw.phase===GUIDES[kind].resultPhase) reward('challenge',raw);
        else sound.input();
        return;
      }
      if(kind==='sudoku' && act==='check' && before.phase==='apply'){
        if(raw.phase==='apply' && raw.checked) sound.play('P03');
        return;
      }
      if(kind==='sudoku' && act==='t-check'){
        if(before.phase==='transfer-predict' && raw.phase===before.phase && raw.tChecked) sound.play('P03');
        return;
      }
      const phase = raw.phase === 'challenge' ? 'challenge' : 'practice';
      if(kind==='sudoku' && act==='q-check'){
        if(raw[phase+'Marks']?.some(v=>v==='wrong'||v==='missing')) sound.play('P03');
        return;
      }
      const answers = extractGuideAnswers(kind,raw);
      if (kind === 'sudoku' && raw.phase === 'bridge-0') {
        if (!frame.__xetoGuideAPI.widgetState.modelContent?.course?.bridgeSolved?.[0]) sound.play('P03');
        return;
      }
      if (!verifyGuideAnswer(kind,phase,answers[phase])) sound.play('P03');
      else reward(phase,raw);
    });
  };
  frame.addEventListener('load',bind,{once:true});
}
