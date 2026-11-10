import { mountMinigame,validateHostResult } from '../minigames/sudoku-course.mjs';
import { validatePuzzle } from '../logic/rules.mjs';

const $ = selector => document.querySelector(selector);
let active = null, puzzlePromise = null, snapshot = null;
let solved = false, solvedCount = 0;
const results = [], received = new Set();

function repaint() {
  document.body.dataset.active = active?.id ?? 'menu';
  $('#menu-view').hidden = active?.id === 'boss';
  $('#boss-view').hidden = active?.id !== 'boss';
  $('#open-sudoku').disabled = active?.id === 'sudoku';
  $('#open-sudoku').textContent = solved ? '다시 풀기 ↗' : snapshot ? '이어서 풀기 ↗' : '스도쿠 열기 ↗';
  $('#sudoku-progress').textContent = solved ? '정답 검증 완료 · 다시 풀어도 학습은 반복하지 않아요' : snapshot ? '이 페이지에 진행을 보관했어요 · 학습·답 선택 그대로 재개' : '강희 · 코스 v1 · 같은 페이지에서 이어 풀기';
  $('#solved-count').textContent = `${solvedCount}회`;
  $('#result-log').textContent = results.length ? JSON.stringify(results, null, 2) : '아직 반환된 결과가 없습니다.';
  const timing = snapshot?.timing;
  $('#phase-times').textContent = timing ? `학습 ${(timing.guideMs/1000).toFixed(1)}초 · 연습 풀이 ${(timing.practiceSolveMs/1000).toFixed(1)}초 · 실전 ${(timing.challengeMs/1000).toFixed(1)}초` : '—';
}

async function loadPuzzle() {
  if (!puzzlePromise) {
    puzzlePromise = (async () => {
      const response = await fetch('../data/puzzles.proposed.json');
      if (!response.ok) throw Error(`HTTP ${response.status}`);
      const data = await response.json();
      const puzzle = data.puzzles?.find(item => item.puzzleId === 'kanghee-ring-001');
      if (!validatePuzzle(puzzle).ok || puzzle.targetDigits.length !== 3) throw Error('invalid puzzle');
      return puzzle;
    })();
    // Rejected loads can be retried; switching parts does not start another fetch.
    puzzlePromise.catch(() => { puzzlePromise = null; });
  }
  return puzzlePromise;
}

/** Host-driven suspension has no game result. Keep a verified feedback snapshot for resume. */
export function suspendActive() {
  const previous = active;
  if (!previous) return;
  active = null; // Invalidate pending loads/callbacks before cleanup.
  if (previous.controller) {
    snapshot = previous.controller.getSnapshot();
    previous.controller.destroy();
  }
  previous.frame?.remove(); // Discard its entire document, listeners and RAF loop.
  $('#menu-status').textContent = previous.id === 'sudoku' ? '스도쿠 진행을 보관했어요. 이어서 풀 수 있어요.' : '보스를 닫았어요. 다시 열면 새 전투로 시작해요.';
  repaint();
}

export async function openPart(id) {
  if (!['sudoku', 'boss'].includes(id) || active?.id === id) return;
  suspendActive();
  const entry = { id, controller: null, frame: null, context: null };
  active = entry;
  $('#load-error').hidden = true;
  repaint();
  if (id === 'boss') {
    const frame = document.createElement('iframe');
    entry.frame = frame;
    frame.title = '승한 보스 제출본 · 키보드 전용';
    // No allow-same-origin: the submitted script cannot access this host or its result channel.
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.referrerPolicy = 'no-referrer';
    frame.src = '../reference/seunghan-boss.html#game';
    frame.addEventListener('load', () => { if (active === entry) frame.focus(); }, { once: true });
    $('#boss-container').replaceChildren(frame);
    $('#menu-status').textContent = '제출된 HTML의 복사본이에요. 전투 결과는 공통 진행에 적용하지 않아요.';
    return;
  }
  $('#menu-status').textContent = '스도쿠를 불러오고 있어요.';
  try {
    const puzzle = await loadPuzzle();
    if (active !== entry) return;
    if (solved) {
      snapshot = {...snapshot,phase:'challenge',challenge:null};
      solved = false;
    }
    if (snapshot?.state === 'error') snapshot = null;
    const context = { stageId: 'dev-test', slotId: 'dev.sudoku', attemptId: crypto.randomUUID() };
    entry.context = context;
    entry.controller = mountMinigame($('#puzzle-container'), { ...context, puzzle, snapshot }, (result, saved) => {
      if (active !== entry || received.has(result.attemptId) || solved || !validateHostResult(puzzle, context, result)) return;
      received.add(result.attemptId);
      results.push(result);
      snapshot = saved;
      if (result.outcome === 'solved') { solved = true; solvedCount++; }
      active = null;
      entry.controller?.destroy();
      $('#menu-status').textContent = result.outcome === 'solved' ? '스도쿠 정답을 검증하고 결과를 한 번 받았어요.' : result.outcome === 'failed' ? '스도쿠 자료 오류로 닫았어요. 다시 열어 주세요.' : '스도쿠 진행을 보관했어요. 다른 파트를 보고 돌아와도 이어 풀 수 있어요.';
      repaint(); $('#open-sudoku').focus();
    });
    $('#menu-status').textContent = '스도쿠 풀이 중 · 닫으면 파트 목록으로 돌아와요.';
    repaint();
  } catch {
    if (active !== entry) return;
    active = null;
    entry.controller?.destroy();
    $('#puzzle-container').replaceChildren();
    $('#load-error').textContent = '스도쿠 자료를 불러오지 못했어요. 서버를 확인한 뒤 스도쿠 열기를 다시 눌러 주세요.';
    $('#load-error').hidden = false;
    $('#menu-status').textContent = '불러오기에 실패했어요. 완료 결과는 만들지 않았어요.';
    repaint(); $('#open-sudoku').focus();
  }
}

document.querySelectorAll('[data-part]').forEach(button => button.addEventListener('click', () => openPart(button.dataset.part)));
$('#back-menu').addEventListener('click', () => { suspendActive(); $('#open-boss').focus(); });
window.addEventListener('pagehide', suspendActive);

// Read-only inspection of the real host state; no answer or completion shortcut.
export function getTestMenuState() {
  return structuredClone({ active: active?.id ?? null, context: active?.context ?? null, loading: active?.id === 'sudoku' && !active.controller,
    snapshot: active?.controller?.getSnapshot() ?? snapshot, solved, solvedCount, results, frameCount: $('#boss-container').childElementCount });
}
repaint();

async function loadCheckpoints() {
  const list=$('#checkpoint-list');
  try {
    const response=await fetch('../checkpoints/index.json');
    if(!response.ok) throw Error('checkpoint list unavailable');
    const data=await response.json();
    list.replaceChildren();
    for(const item of data.checkpoints ?? []) {
      if(!/^cp\d{2}(?:-[a-z0-9]+)*$/.test(item.id)) continue;
      const row=document.createElement('article');row.className='checkpoint-entry';
      const link=document.createElement('a');link.href=`../checkpoints/${item.id}/`;link.textContent=item.title+' ↗';
      const version=document.createElement('span');version.textContent=item.id;
      const steps=document.createElement('ol');
      for(const instruction of item.checks??[]) {const li=document.createElement('li');li.textContent=instruction;steps.append(li);}
      row.append(link,version,steps);list.append(row);
    }
    if(!list.childElementCount) list.textContent='아직 공유된 점검본이 없습니다.';
  } catch {list.textContent='점검본 목록을 불러오지 못했어요. 새로고침으로 다시 확인하세요.';}
}
loadCheckpoints();
