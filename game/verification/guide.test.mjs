import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { diagramWeights } from '../logic/guide.mjs';
import { CORNER_CELLS, RING_CELLS, countDigits } from '../logic/rules.mjs';

test('proof subtraction leaves precisely the two named 16-cell regions', () => {
  const lines = diagramWeights('lines'), boxes = diagramWeights('boxes'), common = diagramWeights('common');
  const corners = diagramWeights('corners'), ring = diagramWeights('ring');
  const coordinates = grid => grid.flatMap((row, r) => row.flatMap((value, c) => value ? [[r, c]] : []));
  assert.deepEqual(coordinates(corners), CORNER_CELLS);
  assert.deepEqual(coordinates(ring), RING_CELLS);
  assert.equal(common.flat().filter(Boolean).length, 56);
  assert.equal(lines.flat().filter(n => n === 2).length, 16);
  assert.equal(boxes.flat().filter(Boolean).length, 72);
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    assert.equal(lines[r][c] - common[r][c], corners[r][c]);
    assert.equal(boxes[r][c] - common[r][c], ring[r][c]);
  }
});

test('both proof sums count each digit exactly eight times in 1000 complete grids', () => {
  const grids = JSON.parse(readFileSync(new URL('./grids.1000.json', import.meta.url)));
  for (const kind of ['lines', 'boxes']) {
    const weights = diagramWeights(kind);
    for (const grid of grids) {
      const counts = Array(10).fill(0);
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) counts[grid[r][c]] += weights[r][c];
      assert.deepEqual(counts.slice(1), Array(9).fill(8));
    }
  }
});

test('puzzle001 example is a non-question digit and its count comes from public corners', () => {
  const { puzzles } = JSON.parse(readFileSync(new URL('../data/puzzles.proposed.json', import.meta.url)));
  const p = puzzles[0];
  assert.ok(!p.targetDigits.includes(2));
  assert.equal(countDigits(p.solution, CORNER_CELLS)[2], 1);
  assert.equal(countDigits(p.solution, RING_CELLS)[2], 1);
});
