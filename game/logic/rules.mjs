/** Xetopia sudoku count-only reference rules. Pure functions; no host/UI effects. */
export const RULES_VERSION = 'ring-total-count/0.1';
const freezeCells = (cells) => Object.freeze(cells.map((p) => Object.freeze(p)));
export const CORNER_CELLS = freezeCells([0, 1, 7, 8].flatMap(r => [0, 1, 7, 8].map(c => [r, c])));
export const RING_CELLS = freezeCells(Array.from({ length: 5 }, (_, i) => i + 2)
  .flatMap(r => Array.from({ length: 5 }, (_, i) => i + 2)
    .filter(c => r === 2 || r === 6 || c === 2 || c === 6).map(c => [r, c])));

export function validateSolvedGrid(grid) {
  if (!Array.isArray(grid) || grid.length !== 9 || grid.some(row => !Array.isArray(row) || row.length !== 9)) {
    return { ok: false, reason: 'shape' };
  }
  if (grid.some(row => row.some(n => !Number.isInteger(n) || n < 1 || n > 9))) {
    return { ok: false, reason: 'digits' };
  }
  const complete = values => new Set(values).size === 9;
  if (!grid.every(complete)) return { ok: false, reason: 'rows' };
  for (let c = 0; c < 9; c++) {
    if (!complete(grid.map(row => row[c]))) return { ok: false, reason: 'columns' };
  }
  for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) {
    const box = [];
    for (let r = br; r < br + 3; r++) for (let c = bc; c < bc + 3; c++) box.push(grid[r][c]);
    if (!complete(box)) return { ok: false, reason: 'boxes' };
  }
  return { ok: true };
}

export function countDigits(grid, cells) {
  const result = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [String(i + 1), 0]));
  for (const [r, c] of cells) result[String(grid[r][c])]++;
  return result;
}

/** Never trust the supplied answer key; recompute from the validated witness grid. */
export function validatePuzzle(puzzle) {
  if (!puzzle || typeof puzzle !== 'object') return { ok: false, reason: 'puzzle' };
  if (typeof puzzle.puzzleId !== 'string' || !puzzle.puzzleId.trim()) return { ok: false, reason: 'id' };
  if (puzzle.rulesVersion !== RULES_VERSION || puzzle.mode !== 'ring-total-count') {
    return { ok: false, reason: 'unsupported_rules' };
  }
  const validity = validateSolvedGrid(puzzle.solution);
  if (!validity.ok) return { ok: false, reason: `grid_${validity.reason}` };
  const targets = puzzle.targetDigits;
  if (!Array.isArray(targets) || targets.length < 1 || targets.length > 9 ||
      new Set(targets).size !== targets.length || targets.some(n => !Number.isInteger(n) || n < 1 || n > 9)) {
    return { ok: false, reason: 'targets' };
  }
  const policy = puzzle.displayPolicy;
  if (!policy || policy.corners !== 'visible' || policy.ring !== 'hidden' || policy.other !== 'masked') {
    return { ok: false, reason: 'display_policy' };
  }
  const a = countDigits(puzzle.solution, CORNER_CELLS);
  const b = countDigits(puzzle.solution, RING_CELLS);
  if (Object.keys(a).some(d => a[d] !== b[d])) return { ok: false, reason: 'ring_identity' };
  if (Object.values(a).some(n => n < 0 || n > 4) || Object.values(a).reduce((s, n) => s + n, 0) !== 16) {
    return { ok: false, reason: 'count_range' };
  }
  const expected = Object.fromEntries(targets.map(n => [String(n), a[String(n)]]));
  if (!puzzle.expectedCounts || Object.keys(puzzle.expectedCounts).length !== targets.length ||
      targets.some(n => puzzle.expectedCounts[String(n)] !== expected[String(n)])) {
    return { ok: false, reason: 'answer_key' };
  }
  if (!puzzle.allDigitCounts || Object.keys(puzzle.allDigitCounts).length !== 9 ||
      Object.keys(a).some(d => puzzle.allDigitCounts[d] !== a[d])) {
    return { ok: false, reason: 'all_digit_counts' };
  }
  return { ok: true, expected };
}

/** UI parser. Empty input is not 0; reject decimals/exponents/signs/booleans. */
export function parseCount(value) {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 4) {
    return { ok: true, value };
  }
  if (typeof value === 'string' && /^[0-4]$/.test(value.trim())) {
    return { ok: true, value: Number(value.trim()) };
  }
  return { ok: false };
}

/** Stateless correctness result only. Does not unlock a chest or emit callbacks. */
export function validateAnswer(puzzle, submitted) {
  const checked = validatePuzzle(puzzle);
  if (!checked.ok) return { ok: false, solved: false, reason: `invalid_${checked.reason}` };
  if (!submitted || typeof submitted !== 'object' || Array.isArray(submitted)) {
    return { ok: false, solved: false, reason: 'input_shape' };
  }
  const keys = puzzle.targetDigits.map(String);
  if (Object.keys(submitted).length !== keys.length || keys.some(k => !Object.hasOwn(submitted, k))) {
    return { ok: false, solved: false, reason: 'missing_or_extra_answer' };
  }
  const normalized = {};
  for (const d of keys) {
    const parsed = parseCount(submitted[d]);
    if (!parsed.ok) return { ok: false, solved: false, reason: 'invalid_count', digit: Number(d) };
    normalized[d] = parsed.value;
  }
  const correct = keys.every(d => normalized[d] === checked.expected[d]);
  return { ok: true, solved: correct, reason: correct ? 'correct' : 'incorrect', normalized };
}
