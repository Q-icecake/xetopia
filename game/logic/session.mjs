import { RULES_VERSION, parseCount, validatePuzzle, validateAnswer } from './rules.mjs';
import { LearningFlow, trainingValid } from './learning.mjs';

export const CONTRACT = 'XETO-10M-2.0';
export const MODULE = 'kanghee-sudoku';
const level = n => n >= 3 ? 'guided' : n > 0 ? 'hint' : 'none';
const finiteCount = n => Number.isFinite(n) && n >= 0;
const validContext = c => c && ['stageId', 'slotId', 'attemptId'].every(k => typeof c[k] === 'string' && c[k].trim());

/** One mount, at most one result. This class owns no DOM, timer, HP or map state. */
export class SudokuSession {
  constructor(puzzle, context, { snapshot = null, clock = () => performance.now(), onEnd = () => {}, videoLesson = false } = {}) {
    this.puzzle = structuredClone(puzzle);
    this.context = { ...context };
    this.clock = clock;
    this.onEnd = onEnd;
    this.state = 'playing';
    this.error = null;
    this.ended = false;
    this.destroyed = false;
    this.activeMs = 0;
    this.hintsUsed = 0;
    this.baseMs = 0;
    this.baseHints = 0;
    this.hintStage = 0;
    this.startedAt = null;
    this.answers = {};
    this.learning = new LearningFlow(snapshot?.learning, !!snapshot && !Object.hasOwn(snapshot, 'learning'),videoLesson);
    this.timePhase = this.learning.view === 'main' ? 'solve' : 'guide';
    this.guideMs = 0;
    this.baseGuideMs = 0;
    const valid = validatePuzzle(this.puzzle);
    if (!valid.ok || !validContext(context) || !trainingValid) {
      this.state = 'error';
      this.error = !valid.ok ? valid.reason : !trainingValid ? 'learning_data' : 'context';
      return;
    }
    this.answers = Object.fromEntries(puzzle.targetDigits.map(d => [d, null]));
    if (snapshot) {
      const keys = puzzle.targetDigits.map(String);
      const compatible = snapshot.schemaVersion === 1 && snapshot.puzzleId === puzzle.puzzleId &&
        snapshot.rulesVersion === RULES_VERSION && snapshot.answers && !Array.isArray(snapshot.answers) &&
        Object.keys(snapshot.answers).length === keys.length &&
        keys.every(k => Object.hasOwn(snapshot.answers, k) && (snapshot.answers[k] === null || parseCount(snapshot.answers[k]).ok)) &&
        Number.isInteger(snapshot.hintStage) && snapshot.hintStage >= 0 && snapshot.hintStage <= 3 &&
        finiteCount(snapshot.cumulativeActiveMs) && Number.isInteger(snapshot.cumulativeHintsUsed) &&
        snapshot.cumulativeHintsUsed === snapshot.hintStage &&
        ['playing', 'solved-feedback'].includes(snapshot.state);
      if (!compatible || (snapshot.state === 'solved-feedback' && !validateAnswer(puzzle, snapshot.answers).solved)) {
        this.state = 'error'; this.error = 'snapshot'; return;
      }
      this.answers = Object.fromEntries(keys.map(k => [k, snapshot.answers[k] === null ? null : parseCount(snapshot.answers[k]).value]));
      this.hintStage = snapshot.hintStage;
      this.baseHints = snapshot.cumulativeHintsUsed;
      this.baseMs = snapshot.cumulativeActiveMs;
      const previousGuideMs = snapshot.timing?.guideMs;
      this.baseGuideMs = finiteCount(previousGuideMs) && previousGuideMs <= this.baseMs ? previousGuideMs : 0;
      this.state = snapshot.state;
      if (this.state === 'solved-feedback') {
        this.learning.data.view = 'main';
        if (this.learning.data.status === 'in-progress') this.learning.data.status = 'skipped';
      }
      this.timePhase = this.learning.view === 'main' ? 'solve' : 'guide';
    }
  }
  sync() {
    if (this.startedAt !== null) {
      const now = this.clock();
      const delta = Math.max(0, now - this.startedAt);
      this.activeMs += delta;
      if (this.timePhase === 'guide') this.guideMs += delta;
      this.startedAt = now;
    }
  }
  setActive(active) {
    this.sync();
    this.startedAt = active && this.state === 'playing' && !this.ended && !this.destroyed ? this.clock() : null;
  }
  choose(digit, value) {
    if (!this.canAnswer || !Object.hasOwn(this.answers, digit)) return false;
    const parsed = parseCount(value);
    if (!parsed.ok) return false;
    this.setTimePhase('solve');
    this.answers[digit] = parsed.value;
    return true;
  }
  reset() {
    if (!this.canAnswer) return false;
    this.setTimePhase('solve');
    Object.keys(this.answers).forEach(k => { this.answers[k] = null; });
    return true;
  }
  hint() {
    if (!this.canAnswer) return false;
    this.setTimePhase('solve');
    if (this.hintStage < 3) { this.hintStage++; this.hintsUsed++; }
    return true;
  }
  submit() {
    if (!this.canAnswer) return { ok: false, solved: false, reason: 'inactive' };
    this.setTimePhase('solve');
    const result = validateAnswer(this.puzzle, this.answers);
    if (result.solved) {
      this.setActive(false);
      this.state = 'solved-feedback';
    }
    return result;
  }
  complete() { if (this.state === 'solved-feedback') return this.end('solved'); return null; }
  close() { return this.end(this.state === 'solved-feedback' ? 'solved' : this.state === 'error' ? 'failed' : 'cancelled'); }
  end(outcome) {
    if (this.ended || this.destroyed) return null;
    // Recheck even when closing the success feedback screen.
    if (outcome === 'solved' && !validateAnswer(this.puzzle, this.answers).solved) return null;
    this.setActive(false);
    this.ended = true;
    const result = {
      contractVersion: CONTRACT,
      stageId: this.context.stageId, slotId: this.context.slotId,
      moduleId: MODULE, puzzleId: this.puzzle?.puzzleId ?? 'unavailable', attemptId: this.context.attemptId,
      outcome,
      answerEvidence: { rulesVersion: RULES_VERSION, targetDigits: [...(this.puzzle?.targetDigits ?? [])], counts: { ...this.answers } },
      assistanceUsed: level(this.hintStage), activeMs: Math.round(this.activeMs), hintsUsed: this.hintsUsed,
      validatorVersion: RULES_VERSION,
      ...(this.error ? { error: this.error } : {}),
    };
    this.onEnd(result, this.getSnapshot());
    return result;
  }
  getSnapshot() {
    this.sync();
    const total = Math.round(this.baseMs + this.activeMs);
    const guide = Math.round(this.baseGuideMs + this.guideMs);
    return {
      schemaVersion: 1, puzzleId: this.puzzle?.puzzleId, rulesVersion: RULES_VERSION,
      state: this.state, answers: { ...this.answers }, hintStage: this.hintStage,
      assistanceUsed: level(this.hintStage),
      cumulativeActiveMs: total, cumulativeHintsUsed: this.baseHints + this.hintsUsed,
      learning: this.learning.snapshot(), timing: { guideMs: guide, solveMs: total - guide, phase: this.timePhase },
    };
  }
  setTimePhase(phase) { this.sync(); this.timePhase = phase; }
  get canAnswer() { return this.state === 'playing' && !this.ended && !this.destroyed && this.learning.view === 'main'; }
  interact(action, value) {
    if (this.state !== 'playing' || this.ended || this.destroyed) return { changed:false, ok:false, reason:'inactive' };
    this.sync();
    const result = this.learning.act(action, value);
    this.timePhase = this.learning.view === 'main' ? 'solve' : 'guide';
    return result;
  }
  destroy() { this.setActive(false); this.destroyed = true; }
}

/** The host must additionally reject consumed attempt IDs and already solved slots. */
export function validateHostResult(puzzle, context, result) {
  if (!result || !validContext(context) || result.contractVersion !== CONTRACT || result.moduleId !== MODULE ||
      result.puzzleId !== puzzle.puzzleId || result.validatorVersion !== RULES_VERSION ||
      ['stageId', 'slotId', 'attemptId'].some(k => result[k] !== context[k]) ||
      !['solved', 'cancelled', 'failed'].includes(result.outcome) ||
      !['none', 'hint', 'guided'].includes(result.assistanceUsed) || !finiteCount(result.activeMs) ||
      !Number.isInteger(result.hintsUsed) || result.hintsUsed < 0 || result.hintsUsed > 3) return false;
  if (result.outcome !== 'solved') return true;
  return result.answerEvidence?.rulesVersion === RULES_VERSION &&
    JSON.stringify(result.answerEvidence?.targetDigits) === JSON.stringify(puzzle.targetDigits) &&
    validateAnswer(puzzle, result.answerEvidence?.counts).solved;
}
