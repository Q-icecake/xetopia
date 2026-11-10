import { CORNER_CELLS, RING_CELLS, countDigits } from './logic/rules.mjs';
import { SudokuSession } from './logic/session.mjs';
import { LEARNING_GRID, BLANKS, UNITS, LINE_IDS, BOX_IDS, STRIPS, key } from './logic/learning.mjs';
import { createSceneGuidance } from './minigames/scene-guidance.mjs';
import { sudokuScene } from './minigames/scene-adapters.mjs';
import {videoProofView} from './minigames/video-proof-ui.mjs';

const corners = new Set(CORNER_CELLS.map(p => p.join(',')));
const ring = new Set(RING_CELLS.map(p => p.join(',')));
const regionAt = (r,c) => corners.has(key(r,c)) ? 'corner' : ring.has(key(r,c)) ? 'ring' : 'masked';
const regionName = region => region === 'corner' ? '모서리' : region === 'ring' ? '고리' : '질문 밖';
const action = (name, value, label, extra = '') => `<button type="button" data-act="${name}" data-value="${value}" data-focus="${name}-${value}" ${extra}>${label}</button>`;
const chips = n => Array.from({length:n}, () => '<i class="su-chip" aria-hidden="true"></i>').join('');
const boardTable = (cells, label) => `<table class="su-board" aria-label="${label}"><tbody>${Array.from({length:9}, (_,r) => `<tr>${Array.from({length:9}, (_,c) => cells(r,c)).join('')}</tr>`).join('')}</tbody></table>`;
const stripNames = { top:'위쪽 두 줄', bottom:'아래쪽 두 줄', left:'왼쪽 두 열', right:'오른쪽 두 열' };

export function mountMinigame(container, options, onComplete) {
  let disposed = false, transitionTimer = null, successTimer = null;
  let feedback = null, mainMessage = '질문의 숫자를 누르면 모서리에서 찾아볼 수 있어요.', mainError = false;
  const clearTransition = () => { clearTimeout(transitionTimer); transitionTimer = null; };
  const clearTimers = () => { clearTransition(); clearTimeout(successTimer); successTimer = null; };
  const { puzzle, snapshot, stageId, slotId, attemptId } = options;
  let focusDigit = puzzle?.targetDigits?.includes(snapshot?.view?.focusDigit) ? snapshot.view.focusDigit : null;
  const savedView = () => ({focusDigit,guidance:guidance.getSnapshot()});
  const session = new SudokuSession(puzzle, { stageId, slotId, attemptId }, {
    snapshot, videoLesson:options.videoLesson===true, onEnd(result, saved) { clearTimers(); guidance.clear(); onComplete(result, {...saved, view:savedView()}); },
  });
  const dialog = document.createElement('dialog');
  dialog.className = 'sudoku'; dialog.setAttribute('aria-labelledby','sudoku-title');
  dialog.innerHTML = `<header class="su-header"><div><p class="su-eyebrow">XETOPIA <span></span></p><h2 id="sudoku-title" tabindex="-1">모서리로 고리 읽기</h2></div><div class="su-header-actions"><span class="su-context-actions"></span><button type="button" data-act="close" data-focus="close" class="su-close" aria-label="닫기">닫기 <span aria-hidden="true">×</span></button></div></header><div class="su-content"></div><footer class="su-footer"><span>시간 제한 없음</span><span>닫아도 여기서 이어 할 수 있어요.</span></footer>`;
  container.append(dialog);
  const q = selector => dialog.querySelector(selector);
  const abort = new AbortController();
  const listen = (node,event,handler) => node.addEventListener(event,handler,{signal:abort.signal});
  const guidance=createSceneGuidance(dialog,{theme:'stone',saved:snapshot?.view?.guidance,selector:'[data-act="select"],[data-act="digit"],[data-act="mark"],[data-act="predict"],[data-act="look"],[data-act^="proof-"],label:has(input[data-digit]),input[data-digit]',preview:el=>sudokuScene(dialog,session,puzzle,focusDigit).preview(el)});

  function numericBoard(learning) {
    const s = session.learning.data;
    const filling = learning && s.step < 3;
    const solved = !learning && session.state === 'solved-feedback';
    const unit = filling ? new Set(UNITS[s.step].map(p => p.join(','))) : new Set();
    const target = filling ? BLANKS[s.step].join(',') : null;
    const ready = learning && session.learning.ready;
    const selected = new Set(s.marks);
    const duplicates = new Set(feedback?.duplicates?.map(p => p.join(',')) ?? []);
    const table = boardTable((r,c) => {
      const cellKey = key(r,c), region = regionAt(r,c), blankIndex = BLANKS.findIndex(p => p[0] === r && p[1] === c);
      let value, interactive = '', label;
      const classes = ['su-cell'];
      if (filling) {
        value = blankIndex >= 0 ? s.filled[blankIndex] ?? '' : LEARNING_GRID[r][c];
        classes.push(unit.has(cellKey) ? 'su-unit' : 'su-outside-unit');
        if (unit.has(cellKey) && ready) classes.push('su-unit-complete');
        if (blankIndex >= 0 && !value) classes.push('su-empty');
        if (cellKey === target && s.filled[s.step] === null) {
          classes.push('su-active-blank');
          if (s.selected) classes.push('su-selected');
          if (feedback?.reason === 'duplicate') value = feedback.value;
          interactive = 'select';
        }
        if (duplicates.has(cellKey) || cellKey === target && feedback?.reason === 'duplicate') classes.push('su-conflict');
        label = `${r+1}행 ${c+1}열, ${value ? `숫자 ${value}` : '빈칸'}${cellKey === target ? ', 지금 채울 칸' : ''}`;
      } else {
        classes.push(`su-${region}`);
        const revealRing = learning ? s.step === 3 || s.step === 4 && ready : solved;
        const shown = region === 'corner' || region === 'ring' && revealRing;
        value = shown ? (learning ? LEARNING_GRID : puzzle.solution)[r][c] : region === 'ring' ? '?' : '·';
        label = `${r+1}행 ${c+1}열, ${regionName(region)}, ${shown ? `숫자 ${value}` : '가림'}`;
        if (learning && s.step === 3 && region !== 'masked') interactive = 'mark';
        if (selected.has(cellKey) && learning && s.step === 3) classes.push('su-marked');
        if (feedback?.cell === cellKey) classes.push('su-conflict');
        if (!learning && !solved && session.hintStage >= 2 && region === 'corner') classes.push('su-corner-focus');
        if (!learning && !solved && session.hintStage === 3 && region === 'corner' && value === puzzle.targetDigits[0]) classes.push('su-hint-cell');
        if (!learning && !solved && region === 'corner' && value === focusDigit) classes.push('su-look-cell');
        if ((solved || learning && s.step === 4 && ready) && region === 'ring') classes.push('su-revealed');
      }
      const content = interactive ? action(interactive, interactive === 'mark' ? cellKey : '', value || '<span class="su-blank-dot" aria-hidden="true"></span>', `class="su-cell-button" aria-label="${label}"${interactive === 'mark' ? ` aria-pressed="${selected.has(cellKey)}"` : ''}`) : `<span aria-label="${label}">${value}</span>`;
      return `<td class="${classes.join(' ')}" data-region="${filling ? 'learning' : region}" data-cell="${cellKey}">${content}</td>`;
    }, filling ? '학습용 스도쿠. 빈칸 세 개 중 강조된 칸에 숫자를 넣으세요.' : learning ? '학습용 모서리와 고리. 본 문제와 다른 판입니다.' : '본 문제. 모서리 16칸을 보고 중앙 3×3 둘레 고리 16칸의 개수를 답하세요.');
    const caption = filling ? ['세로 한 줄','가로 한 줄','굵은 3×3칸'][s.step] : '<span class="su-corner-label">모서리 · 16칸</span><span class="su-ring-label">중앙 3×3 둘레 고리 · 16칸</span>';
    return `<section class="su-board-section"><div class="su-board-shell"><div class="su-board-area">${table}</div></div><p class="su-board-caption">${caption}</p>${filling ? '' : '<p class="su-board-note">고리 = 중앙 3×3을 둘러싼 칸</p>'}</section>`;
  }

  function proofBoard(kind, controls = '') {
    const p = session.learning.data.proof, weights = session.learning.weights(kind);
    const table = boardTable((r,c) => {
      const n = weights[r][c];
      return `<td class="su-cell su-weight su-weight-${n} su-weight-${kind}" data-cell="${key(r,c)}" data-weight="${n}" aria-label="${r+1}행 ${c+1}열, 표시 ${n}겹">${chips(n)}</td>`;
    }, kind === 'lines' ? '줄로 센 판. 겹친 모서리는 표시 두 겹.' : '큰 칸으로 센 판. 중앙 큰 칸은 제외.');
    let overlay = '';
    if (controls === 'lines') overlay = LINE_IDS.map(id => {
      const row = id[0] === 'r', n = Number(id[1]), selected = p.lines.includes(id);
      return action('proof-line',id,row?'→':'↓',`class="su-axis su-axis-${row?'row':'col'}" style="${row?'top':'left'}:${n/9*100}%" aria-label="${n+1}${row?'행':'열'} 선택" aria-pressed="${selected}"`);
    }).join('');
    if (controls === 'boxes') overlay = `<div class="su-box-controls">${Array.from({length:9}, (_,i) => i === 4 ? '<span class="su-box-excluded" aria-label="중앙은 제외"></span>' : action('proof-box',i,p.boxes.includes(i)?'✓':'+',`aria-label="${Math.floor(i/3)+1}번째 큰 행 ${i%3+1}번째 큰 열의 3×3 선택" aria-pressed="${p.boxes.includes(i)}"`)).join('')}</div>`;
    if (controls === 'erase') overlay = `<div class="su-erase-controls">${STRIPS.map(name => action('proof-remove',name,'지우기',`class="su-strip su-strip-${name}" aria-label="${stripNames[name]} 양쪽에서 한 겹 지우기" ${p.removed.includes(name)?'disabled':''}`)).join('')}</div>`;
    const complete = p.step === 3;
    const caption = complete ? kind === 'lines' ? '모서리 · 16칸' : '고리 · 16칸' : kind === 'lines' ? '줄로 센 판' : '큰 칸으로 센 판';
    return `<section class="su-board-section"><div class="su-board-shell"><div class="su-board-area">${table}${overlay}</div></div><p class="su-board-caption ${kind==='lines'?'su-corner-label':'su-ring-label'}">${caption}</p></section>`;
  }

  function teachingPanel() {
    const s = session.learning.data, ready = session.learning.ready;
    const progress = `<div class="su-progress" aria-label="학습 ${s.step+1}/5">${Array.from({length:5},(_,i)=>`<i class="${i<s.step?'su-done':i===s.step?'su-now':''}"></i>`).join('')}</div>`;
    let controls;
    if (s.step < 3) {
      controls = `<div class="su-number-pad" aria-label="빈칸에 넣을 숫자">${Array.from({length:9},(_,i)=>action('digit',i+1,String(i+1),`aria-label="${i+1} 넣기" ${ready?'disabled':''}`)).join('')}</div><p class="su-feedback ${feedback?'su-error':''}" role="status">${feedback?.reason === 'duplicate' ? '같은 숫자가 겹쳐요. 다른 숫자를 골라봐.' : feedback?.reason === 'select' ? '먼저 빛나는 빈칸을 눌러봐.' : ready ? '1~9가 하나씩 모였어!' : s.selected ? '숫자를 누르거나 키보드로 입력해 봐.' : '빈칸을 누르면 여기에 넣을 수 있어.'}</p>`;
    } else if (s.step === 3) {
      const counts = session.learning.counts();
      controls = `<span class="su-digit-token" aria-label="찾을 숫자 9">9</span><div class="su-counters"><div class="su-counter-corner"><span>모서리</span><b>${counts.corner}</b></div><span class="su-equals">${ready?'=':'·'}</span><div class="su-counter-ring"><span>고리</span><b>${counts.ring}</b></div></div><p class="su-feedback ${feedback?'su-error':''}" role="status">${feedback ? '9가 있는 칸을 찾아봐.' : ready ? '모서리와 고리에서 같은 개수를 찾았어!' : '누른 칸은 표시돼. 다시 누르면 취소돼.'}</p>`;
    } else {
      controls = `<span class="su-digit-token" aria-label="예상할 숫자 2">2</span><div class="su-predictions" aria-label="학습 고리의 숫자2 개수">${Array.from({length:5},(_,n)=>action('predict',n,String(n),`aria-label="${n}개 예상" aria-pressed="${s.prediction===n}" class="${s.prediction===n && !ready?'su-wrong-choice':''}"`)).join('')}</div><p class="su-feedback ${feedback?'su-error':''}" role="status">${ready ? '맞았어! 이제 새 판에서 해보자.' : feedback ? '모서리의 2를 다시 세어봐.' : '모서리에서 센 개수를 골라봐.'}</p>`;
    }
    return `<section class="su-panel su-teaching">${progress}${controls}</section>`;
  }

  function mainPanel() {
    if (session.state === 'solved-feedback') {
      const counts = countDigits(puzzle.solution, CORNER_CELLS);
      return `<section class="su-panel"><div class="su-success" role="status"><strong>같은 숫자, 같은 개수!</strong>${puzzle.targetDigits.map(d=>`<p>${d} : 모서리 ${counts[d]}개 = 고리 ${counts[d]}개</p>`).join('')}<p>곧 이어서 진행해요.</p></div></section>`;
    }
    const answers = puzzle.targetDigits.map(d=>`<fieldset aria-label="숫자 ${d}의 개수"><legend class="su-sr-only">숫자 ${d}의 개수</legend><div class="su-answer-row"><button type="button" class="su-target" data-act="look" data-value="${d}" data-focus="look-${d}" aria-pressed="${focusDigit===d}" aria-label="모서리에서 숫자 ${d} 찾아보기">${d}</button><div class="su-options">${Array.from({length:5},(_,n)=>`<label><input type="radio" name="count-${d}" value="${n}" data-digit="${d}" data-focus="answer-${d}-${n}" aria-label="${n}개" ${session.answers[d]===n?'checked':''}><span aria-hidden="true">${n}</span></label>`).join('')}</div><span class="su-answer-state">${session.answers[d]===null?'미선택':`${session.answers[d]}개`}</span></div></fieldset>`).join('');
    const hint = session.hintStage === 1 ? `질문 숫자는 ${puzzle.targetDigits.join(', ')}야.` : session.hintStage === 2 ? '진한 테두리의 모서리 네 묶음에서 세어봐.' : `표시된 모서리에서 ${puzzle.targetDigits[0]}를 세어봐.`;
    return `<section class="su-panel su-main-panel"><form class="su-form"><h3>노란 고리에 각각 몇 개?</h3><div class="su-answers ${session.hintStage?'su-target-focus':''}">${answers}</div><p class="su-message ${mainError?'su-error':''}" role="status">${mainMessage}</p><div class="su-actions"><button type="submit" class="su-submit" data-focus="submit">정답 확인 <span aria-hidden="true">→</span></button>${action('hint','','힌트 '+session.hintStage+'/3')}${action('reset','','초기화')}</div>${session.hintStage?`<p class="su-hint" role="status">${hint}</p>`:''}</form><div class="su-learning-links">${action('replay','','직접 배우기')}${action('proof-open','','왜 같을까?')}</div></section>`;
  }

  function focusCurrent() {
    const view = session.learning.view, step = session.learning.data.proof.step;
    const selector = view === 'learn' ? session.learning.data.step < 3 ? '[data-act="select"]' : session.learning.data.step === 3 ? '[data-act="mark"]' : '[data-act="predict"]' : view === 'proof' ? '.su-content [data-act^="proof-"]:not(:disabled)' : 'input';
    const target = q(selector) ?? q('#sudoku-title');
    target.focus({preventScroll:true}); target.scrollIntoView({block:'nearest'});
  }
  function schedule() {
    if (disposed || session.ended || session.destroyed) return;
    if (session.learning.ready && session.state === 'playing' && transitionTimer === null) transitionTimer = setTimeout(() => {
      transitionTimer = null;
      if (session.interact('advance').changed) { feedback = null; render(true); }
    },450);
    if (session.state === 'solved-feedback' && successTimer === null) successTimer = setTimeout(() => { successTimer = null; session.complete(); },1200);
  }
  function render(advance = false) {
    if (disposed) return;
    const focusKey = document.activeElement?.dataset?.focus;
    const focusBoard = [...dialog.querySelectorAll('.su-board-section')].indexOf(document.activeElement?.closest('.su-board-section'));
    const s = session.learning.data, p = s.proof, view = s.view;
    dialog.dataset.view = view;
    dialog.dataset.proofVersion = String(p.version??1);
    dialog.dataset.step = String(view === 'proof' ? p.step : s.step);
    dialog.classList.toggle('su-solved',session.state === 'solved-feedback');
    q('.su-context-actions').innerHTML = session.state === 'playing' ? view === 'learn'&&(!session.learning.videoLesson||s.lessonComplete) ? action('skip','','건너뛰기') : view === 'proof'&&!s.proofRequired ? action('proof-back','','돌아가기') : '' : '';
    q('.su-eyebrow span').textContent = view === 'learn' ? `직접 배우기 ${s.step+1} / 5` : view === 'proof' ? `같음을 만드는 실험 ${Math.min(p.step+1,8)} / 8` : `예제 ${puzzle?.puzzleId?.split('-').at(-1) ?? ''}`;
    if (session.state === 'error') {
      q('.su-context-actions').replaceChildren();
      q('.su-content').innerHTML = '<p class="su-data-error" role="alert">문제나 저장 자료를 확인할 수 없어요. 닫고 다시 불러와 주세요.</p>';
      return;
    }
    let instruction, body;
    if (view === 'learn') {
      instruction = ['빛나는 빈칸을 눌러, 세로줄을 완성해 봐.','이번에는 가로줄의 빈칸을 채워봐.','굵은 3×3칸의 마지막 빈칸을 채워봐.','모서리와 고리에서 숫자9를 모두 눌러봐.','모서리를 보고, 가려진 고리의 2는 몇 개일지 골라봐.'][s.step];
      body = numericBoard(true) + teachingPanel();
    } else if (view === 'proof' && p.version===2) {
      ({instruction,body}=videoProofView(p));
    } else if (view === 'proof') {
      instruction = ['판 가장자리에서 바깥 가로·세로줄을 눌러봐.','가운데를 빼고, 굵은 3×3칸을 눌러봐.','양쪽의 같은 부분을 한 겹씩 지워봐.','모서리와 고리에는 각 숫자가 같은 개수씩 남아.'][p.step];
      if (p.step < 2) {
        const n = p.step === 0 ? p.lines.length : p.boxes.length;
        body = proofBoard(p.step===0?'lines':'boxes',p.step===0?'lines':'boxes') + `<section class="su-panel su-proof-panel"><p class="su-small-label">${p.step===0?'선택한 가로·세로줄':'선택한 3×3칸'}</p><div class="su-proof-meter"><b>${n}</b><span>/ 8</span></div><div class="su-proof-equation">1~9 각각 <b>${n}번</b></div>${p.step===1?'<p class="su-proof-reference">줄로 센 횟수도 숫자마다 8번</p>':''}<p class="su-feedback" role="status">${n===8?'두 계산을 이어서 살펴보자.':p.step===0?'겹친 모서리에 표시가 두 겹 쌓여.':'큰 칸마다 각 숫자가 한 번씩 있어.'}</p></section>`;
      } else {
        body = proofBoard('lines',p.step===2?'erase':'') + proofBoard('boxes',p.step===2?'erase':'');
      }
    } else {
      instruction = session.state === 'solved-feedback' ? '정답! 고리의 숫자를 확인해 봐.' : '파란 모서리를 보고, 노란 고리 속 개수를 맞혀봐.';
      body = numericBoard(false) + mainPanel();
    }
    q('.su-content').innerHTML = `<h3 class="su-instruction">${instruction}</h3><div class="su-layout">${body}</div>${view==='proof'&&p.version!==2&&p.step>=2?`<div class="su-proof-bottom"><span role="status">${p.step===3?'모서리 16칸 = 고리 16칸':`공통 부분 ${p.removed.length} / 4 지움`}</span>${action('proof-reset','','다시 해보기')}</div>`:''}`;
    if (advance) focusCurrent();
    else if (focusKey) {
      const target = [...dialog.querySelectorAll('[data-focus]')].find(el=>el.dataset.focus === focusKey && !el.disabled);
      if (target) target.focus({preventScroll:true});
      else if (session.state === 'solved-feedback') q('#sudoku-title').focus({preventScroll:true});
      else if (view === 'proof' && p.step === 2 && focusBoard >= 0) {
        const board = dialog.querySelectorAll('.su-board-section')[focusBoard];
        (board?.querySelector('[data-act="proof-remove"]:not(:disabled)') ?? q('#sudoku-title')).focus({preventScroll:true});
      }
      else focusCurrent();
    }
    guidance.update(sudokuScene(dialog,session,puzzle,focusDigit));
    schedule();
  }
  function interact(name,value) {
    const result = session.interact(name,value);
    if (result.changed) { clearTransition(); feedback = result.ok ? null : result; render(['skip','replay','proof-open','proof-back','proof-reset'].includes(name)); }
    else if (result.reason !== 'inactive') { feedback = result; render(); if(result.reason==='compare'){const status=q('.su-video-panel [role="status"]');if(status)status.textContent='두 묶음의 숫자와 자리를 직접 비교해 봐.';} }
  }
  listen(dialog,'click',e => {
    const button = e.target.closest('button[data-act]');
    if (!button || button.disabled) return;
    const { act, value } = button.dataset;
    if (act === 'look') { focusDigit = focusDigit===Number(value)?null:Number(value); mainMessage='빛나는 모서리에서 이 숫자를 세어 봐. 같은 수만큼 고리에도 있어.'; render(); return; }
    if (act === 'close') { session.close(); return; }
    if (act === 'hint') { if (session.hint()) render(); return; }
    if (act === 'reset') { if (session.reset()) { mainMessage = '입력만 지웠어요.'; mainError = false; render(); } return; }
    interact(act,['digit','predict','proof-box'].includes(act)?Number(value):value);
  });
  listen(dialog,'change',e => {
    if (e.target.matches('input[data-digit]') && session.choose(e.target.dataset.digit,e.target.value)) {
      mainMessage = '세 가지 개수를 고른 뒤 확인해 주세요.'; mainError = false; render();
    }
  });
  listen(dialog,'submit',e => {
    e.preventDefault(); const result = session.submit();
    if (result.solved) { render(); q('#sudoku-title').focus({preventScroll:true}); }
    else if (result.reason !== 'inactive') { mainMessage = result.ok ? '아직 맞지 않아요. 모서리를 다시 세어봐.' : '세 가지 모두 골라 주세요. 0개도 선택해야 해요.'; mainError = true; render(); }
  });
  listen(dialog,'cancel',e => { e.preventDefault(); session.close(); });
  listen(dialog,'keydown',e => {
    e.stopPropagation();
    if (session.learning.view === 'learn' && session.learning.data.step < 3 && /^[1-9]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); if(!guidance.inspecting())interact('digit',Number(e.key)); return; }
    if (e.key !== 'Tab') return;
    const all = [...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"]')].filter(el=>el.getClientRects().length);
    const first = all[0], last = all.at(-1);
    if (e.shiftKey && (document.activeElement === first || document.activeElement === q('#sudoku-title'))) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  });
  listen(dialog,'keyup',e=>e.stopPropagation());
  const active = () => session.setActive(!document.hidden && document.hasFocus());
  listen(document,'visibilitychange',active); listen(window,'focus',active); listen(window,'blur',()=>session.setActive(false));
  render(); dialog.showModal();
  if (session.state === 'playing') focusCurrent(); else q('#sudoku-title').focus();
  active();
  return {
    getSnapshot: () => ({...session.getSnapshot(), view:savedView()}),
    destroy() {
      if (disposed) return;
      disposed = true; clearTimers(); session.destroy(); guidance.destroy(); abort.abort(); dialog.close(); dialog.remove();
    },
  };
}
