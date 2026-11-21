import {puzzleSound} from './audio/link.mjs';
import {listenToCourse} from './audio/course-feedback.mjs';
import { mountMinigame,validateHostResult } from './minigames/sudoku-course.mjs';
import { validatePuzzle } from './logic/rules.mjs';

const $ = selector => document.querySelector(selector);
const open = $('#open-puzzle');

let puzzle, controller = null, snapshot = null, context = null;
let solved = false, applyCount = 0, movementKeys = 0;
const received = new Set();
const results = [];
const pressed = new Set();
function repaint() {
  $('#apply-count').textContent = `${applyCount}회`;
  $('#host-keys').textContent = `${movementKeys}회`;
  $('#result-log').textContent = results.length ? JSON.stringify(results, null, 2) : '아직 반환된 결과가 없습니다.';
  const timing = snapshot?.timing;
  $('#phase-times').textContent = timing ? `학습 ${(timing.guideMs/1000).toFixed(1)}초 · 연습 풀이 ${(timing.practiceSolveMs/1000).toFixed(1)}초 · 실전 ${(timing.challengeMs/1000).toFixed(1)}초` : '—';
  open.textContent = solved ? '다시 풀기' : '이어서 풀기';
}
async function load() {
  try {
    const response = await fetch('./data/puzzles.proposed.json');
    if (!response.ok) throw Error(`HTTP ${response.status}`);
    const data = await response.json();
    puzzle = data.puzzles?.find(p => p.puzzleId === 'kanghee-ring-001');
    if (!validatePuzzle(puzzle).ok || puzzle.targetDigits.length !== 3) throw Error('invalid puzzle');
    $('#host-status').textContent = '풀이 중 · 닫아도 이 페이지에서 이어 할 수 있어요.';
    repaint();
    enterPuzzle();
  } catch {
    $('#host-status').textContent = '문제를 불러오지 못했어요. 로컬 서버 실행 상태를 확인하고 새로고침해 주세요.';
    open.textContent = '다시 불러오기'; open.disabled = false; open.hidden = false;
  }
}
function enterPuzzle() {
  if (!puzzle || !validatePuzzle(puzzle).ok) { load(); return; }
  if (controller) return;
  if (solved) {
    snapshot = {...snapshot,phase:'challenge',challenge:null};
    solved = false; applyCount = 0; results.length = 0; received.clear();
  }
  if (snapshot?.state === 'error') snapshot = null;
  context = { stageId: 'demo', slotId: 'demo.sudoku', attemptId: crypto.randomUUID() };
  pressed.clear();
  document.documentElement.classList.add('puzzle-open');
  open.disabled = true;
  open.hidden = true;
  const sound=puzzleSound(context.attemptId);
  controller = mountMinigame($('#puzzle-container'), { ...context, puzzle, snapshot, audio:sound }, (result, saved) => {
    if (received.has(result.attemptId) || !validateHostResult(puzzle, context, result) || solved) return;
    received.add(result.attemptId);
    results.push(result);
    snapshot = saved;
    if (result.outcome === 'solved') { solved = true; applyCount++; }
    sound.close(result.outcome);
    controller?.destroy(); controller = null;
    document.documentElement.classList.remove('puzzle-open');
    pressed.clear();
    open.disabled = false; open.hidden = false;
    $('#host-status').textContent = result.outcome === 'solved' ? '고리를 풀었어요. 결과를 반환했어요.' : result.outcome === 'failed' ? '자료 오류로 종료했어요. 다시 불러와 주세요.' : '답과 안내 상태를 남겨 뒀어요.';
    repaint(); open.focus();
  });
  sound.open(false);listenToCourse($('#puzzle-container'),sound,()=>controller?.getSnapshot());
}
open.addEventListener('click', enterPuzzle);
// Tiny host input probe: modal events must never reach a world movement handler.
window.addEventListener('keydown', e => {
  if (controller || !['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyF'].includes(e.code) || e.target.closest('button, input, summary')) return;
  if (!pressed.has(e.code)) { pressed.add(e.code); movementKeys++; $('#host-keys').textContent = `${movementKeys}회`; }
});
window.addEventListener('keyup', e => pressed.delete(e.code));
window.addEventListener('blur', () => pressed.clear());
// Read-only inspection for repeatable browser QA; no completion or answer shortcut.
export function getDemoState() {
  return structuredClone({ solved, applyCount, movementKeys, pressed: [...pressed], results, context, snapshot: controller?.getSnapshot() ?? snapshot, mounted: !!controller });
}
await load();
