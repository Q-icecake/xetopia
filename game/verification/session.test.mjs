import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SudokuSession, validateHostResult } from '../logic/session.mjs';

const { puzzles } = JSON.parse(readFileSync(new URL('../data/puzzles.proposed.json', import.meta.url)));
const context = { stageId: 'demo', slotId: 'demo.sudoku', attemptId: 'attempt-1' };
function fixture(p = puzzles[0], snapshot = null, learning = false) {
  let now = 0;
  const results = [];
  const session = new SudokuSession(p, context, { snapshot, clock: () => now, onEnd: (r, s) => results.push({ result: r, snapshot: s }) });
  if (!snapshot && !learning) session.interact('skip');
  session.setActive(true);
  return { session, results, advance: ms => { now += ms; }, answer: () => Object.entries(p.expectedCounts).forEach(([d, n]) => session.choose(d, n)) };
}
test('missing input differs from explicit zero; wrong answer stays editable', () => {
  const { session, results } = fixture();
  assert.equal(session.submit().ok, false);
  [5, 1, 3].forEach(d => session.choose(d, 0));
  const wrong = session.submit();
  assert.equal(wrong.ok, true); assert.equal(wrong.solved, false);
  assert.equal(session.state, 'playing'); assert.equal(results.length, 0);
  assert.equal(session.choose(5, 2), true);
});
test('partial correct answer never completes', () => {
  const f = fixture(); f.session.choose(5, 2); f.session.choose(1, 1);
  assert.equal(f.session.submit().solved, false); assert.equal(f.results.length, 0);
});
test('fixture003 actually needs zero and accepts it', () => {
  const f = fixture(puzzles[2]); f.answer();
  assert.equal(f.session.answers[8], 0); assert.equal(f.session.submit().solved, true);
});
test('success feedback waits for completion signal; repeated submit/complete/close emits once', () => {
  const f = fixture(); f.advance(2500); f.answer();
  assert.equal(f.session.submit().solved, true); assert.equal(f.results.length, 0);
  assert.equal(f.session.submit().solved, false);
  f.advance(5000); f.session.complete(); f.session.complete(); f.session.close();
  assert.equal(f.results.length, 1); assert.equal(f.results[0].result.activeMs, 2500);
  assert.equal(f.results[0].result.outcome, 'solved');
  assert.equal(validateHostResult(puzzles[0], context, f.results[0].result), true);
});
test('closing after actual success returns solved once', () => {
  const f = fixture(); f.answer(); f.session.submit(); f.session.close(); f.session.complete();
  assert.equal(f.results.length, 1); assert.equal(f.results[0].result.outcome, 'solved');
});
test('correct but unsubmitted counts close as cancelled', () => {
  const f = fixture(); f.answer(); f.session.close();
  assert.equal(f.results[0].result.outcome, 'cancelled');
});
test('hints and long elapsed time cannot solve or autofill', () => {
  const f = fixture(); f.session.hint(); f.session.hint(); f.session.hint(); f.session.hint(); f.advance(600000);
  assert.equal(f.session.state, 'playing'); assert.equal(f.results.length, 0);
  assert.deepEqual(Object.values(f.session.answers), [null, null, null]);
  f.session.close(); assert.equal(f.results[0].result.assistanceUsed, 'guided');
  assert.equal(f.results[0].result.hintsUsed, 3); assert.equal(f.results[0].result.outcome, 'cancelled');
});
test('reset clears counts only, keeps assistance and active time', () => {
  const f = fixture(); f.answer(); f.session.hint(); f.advance(100); f.session.reset();
  const s = f.session.getSnapshot();
  assert.deepEqual(Object.values(s.answers), [null, null, null]);
  assert.equal(s.hintStage, 1); assert.equal(s.cumulativeActiveMs, 100); assert.equal(s.assistanceUsed, 'hint');
});
test('hidden/focus pause and closed intervals excluded, deltas restored', () => {
  const f = fixture(); f.session.choose(5, 0); f.session.hint(); f.advance(300);
  f.session.setActive(false); f.advance(5000); f.session.setActive(true); f.advance(200); f.session.close();
  assert.equal(f.results[0].result.activeMs, 500);
  f.advance(10000); assert.equal(f.session.getSnapshot().cumulativeActiveMs, 500);
  const restored = fixture(puzzles[0], f.results[0].snapshot);
  assert.equal(restored.session.answers[5], 0); restored.advance(150); restored.session.close();
  assert.equal(restored.results[0].result.activeMs, 150); assert.equal(restored.results[0].result.hintsUsed, 0);
  assert.equal(restored.results[0].result.assistanceUsed, 'hint');
  assert.equal(restored.results[0].snapshot.cumulativeActiveMs, 650);
});
test('new hints count only the current opening while assistance stays highest', () => {
  const f = fixture(); f.session.hint(); f.session.hint(); f.session.close();
  const restored = fixture(puzzles[0], f.results[0].snapshot); restored.session.hint(); restored.answer(); restored.session.submit(); restored.session.complete();
  const result = restored.results[0].result;
  assert.equal(result.hintsUsed, 1); assert.equal(result.assistanceUsed, 'guided');
  assert.equal(restored.results[0].snapshot.cumulativeHintsUsed, 3);
});
test('destroy is cleanup only, emits no callback, no further mutation', () => {
  const f = fixture(); f.advance(100); f.session.destroy(); f.advance(1000); f.session.close(); f.session.complete();
  assert.equal(f.session.choose(5, 1), false); assert.equal(f.session.hint(), false);
  assert.equal(f.results.length, 0); assert.equal(f.session.getSnapshot().cumulativeActiveMs, 100);
});
test('destroy during solved feedback also does not emit', () => {
  const f = fixture(); f.answer(); f.session.submit(); f.session.destroy(); f.session.close();
  assert.equal(f.results.length, 0);
});
test('invalid data and unsupported rules fail closed', () => {
  for (const p of [null, { ...puzzles[0], rulesVersion: 'unknown' }, { ...puzzles[0], solution: [[1]] }, { ...puzzles[0], expectedCounts: { 5: 4, 1: 1, 3: 3 } }]) {
    const f = fixture(p); assert.equal(f.session.state, 'error'); assert.equal(f.session.submit().solved, false);
    f.session.close(); assert.equal(f.results[0].result.outcome, 'failed');
  }
});
test('missing host identity cannot start', () => {
  const s = new SudokuSession(puzzles[0], {}); assert.equal(s.state, 'error'); assert.equal(s.submit().solved, false);
});
test('corrupt/mismatched snapshots do not invent success or assistance', () => {
  const f = fixture(); const original = f.session.getSnapshot();
  for (const patch of [{ puzzleId: 'other' }, { state: 'solved-feedback' }, { answers: { 5: 5, 1: 1, 3: 3 } }, { cumulativeActiveMs: -1 }, { hintStage: 7 }, { cumulativeHintsUsed: 3 }]) {
    const restored = fixture(puzzles[0], { ...original, ...patch }); assert.equal(restored.session.state, 'error');
    restored.session.close(); assert.equal(restored.results[0].result.outcome, 'failed');
  }
});
test('snapshots are defensive copies and verified feedback can resume', () => {
  const f = fixture(); f.answer(); f.session.submit();
  const s = f.session.getSnapshot(); const restored = fixture(puzzles[0], s);
  s.answers[5] = 4; assert.equal(f.session.answers[5], 2); assert.equal(restored.session.answers[5], 2);
  restored.session.complete(); assert.equal(restored.results[0].result.outcome, 'solved');
});
test('host rejects wrong identity/version or forged solved evidence', () => {
  const f = fixture(); f.answer(); f.session.submit(); const result = f.session.complete();
  for (const patch of [{ attemptId: 'old' }, { stageId: 'gyaru' }, { slotId: 'other' }, { puzzleId: 'other' }, { validatorVersion: 'wrong' }, { moduleId: 'boss' }, { activeMs: NaN }, { hintsUsed: -1 }, { answerEvidence: { ...result.answerEvidence, counts: { 5: 0, 1: 0, 3: 0 } } }]) {
    assert.equal(validateHostResult(puzzles[0], context, { ...result, ...patch }), false);
  }
});
test('multiple mount sessions stay isolated', () => {
  const a = fixture(); a.session.choose(5, 4); a.session.hint();
  const b = fixture(); assert.equal(b.session.answers[5], null); assert.equal(b.session.hintStage, 0);
  a.session.close(); b.session.close(); assert.equal(a.results.length, 1); assert.equal(b.results.length, 1);
});

test('legacy snapshots resume the main puzzle without changing answers or hints', () => {
  const f = fixture(); f.session.choose(5, 0); f.session.hint();
  const saved = f.session.getSnapshot(); delete saved.learning; delete saved.timing;
  saved.guide = { expanded:true, proofOpen:true, proofStep:2 };
  const restored = fixture(puzzles[0], saved);
  assert.equal(restored.session.learning.view, 'main');
  assert.deepEqual(restored.session.answers, f.session.answers);
  assert.equal(restored.session.hintStage, 1);
});

test('interactive proof survives cancel/reopen and snapshots are independent', () => {
  const f = fixture(); f.session.choose(5, 0);
  f.session.interact('proof-open'); f.session.interact('proof-line','r0');
  f.session.close();
  const saved = f.results[0].snapshot, restored = fixture(puzzles[0], saved);
  assert.deepEqual(restored.session.learning.snapshot(), saved.learning);
  saved.learning.proof.lines.push('r1');
  assert.deepEqual(restored.session.learning.snapshot().proof.lines, ['r0']);
  const copy = restored.session.getSnapshot(); copy.learning.view = 'main';
  assert.equal(restored.session.learning.view, 'proof');
  assert.equal(restored.session.answers[5], 0);
});

test('learning and proof never use hints, select main answers, or complete', () => {
  const f = fixture(puzzles[0], null, true);
  assert.equal(f.session.choose(5,2), false);
  assert.equal(f.session.hint(), false);
  f.session.interact('select'); f.session.interact('digit',3);
  assert.equal(f.session.submit().solved, false);
  f.session.interact('skip'); f.session.interact('proof-open');
  f.session.interact('proof-line','r0');
  assert.equal(f.session.choose(5,2), false);
  f.advance(600000);
  assert.equal(f.session.complete(), null);
  const s = f.session.getSnapshot();
  assert.deepEqual(Object.values(s.answers), [null, null, null]);
  assert.equal(s.assistanceUsed, 'none'); assert.equal(s.cumulativeHintsUsed, 0);
  assert.equal(s.state, 'playing'); assert.equal(f.results.length, 0);
  f.session.close(); assert.equal(f.results[0].result.outcome, 'cancelled');
});

test('corrupt learning progress restarts education without discarding main answers', () => {
  const saved = fixture().session.getSnapshot();
  saved.answers[5] = 0;
  saved.learning = { version:1, view:'proof', proof:{step:99} };
  saved.timing = { guideMs: Infinity };
  const f = fixture(puzzles[0], saved);
  assert.equal(f.session.state, 'playing');
  assert.equal(f.session.learning.view, 'learn');
  assert.equal(f.session.learning.data.step, 0);
  assert.equal(f.session.answers[5], 0);
  assert.equal(f.session.getSnapshot().timing.guideMs, 0);
});

test('learning and main timing follow actual views, pause in background and resume', () => {
  const f = fixture(puzzles[0], null, true); f.advance(500); f.session.interact('skip'); f.session.choose(5, 2); f.advance(300);
  f.session.interact('proof-open'); f.advance(200);
  f.session.setActive(false); f.advance(10000); f.session.setActive(true); f.advance(100);
  f.session.interact('proof-back'); f.session.choose(1, 1); f.advance(400); f.session.close();
  const saved = f.results[0].snapshot;
  assert.deepEqual(saved.timing, { guideMs: 800, solveMs: 700, phase: 'solve' });
  assert.equal(saved.cumulativeActiveMs, 1500);
  const next = fixture(puzzles[0], saved); next.advance(250);
  assert.deepEqual(next.session.getSnapshot().timing, { guideMs: 800, solveMs: 950, phase: 'solve' });
});

test('solved and destroyed sessions reject educational changes and freeze timing', () => {
  for (const finish of ['solve', 'destroy']) {
    const f = fixture(); f.advance(100);
    if (finish === 'solve') { f.answer(); f.session.submit(); } else f.session.destroy();
    const saved = f.session.getSnapshot(); f.advance(5000);
    assert.equal(f.session.interact('replay').changed, false);
    assert.deepEqual(f.session.getSnapshot(), saved);
  }
});
