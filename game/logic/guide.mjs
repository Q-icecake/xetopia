/** Presentation-only region weights. No hidden Sudoku values are used. */
export function diagramWeights(kind) {
  return Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => {
    const outer = n => [0, 1, 7, 8].includes(n);
    const lines = Number(outer(r)) + Number(outer(c));
    const boxes = Number(!(r >= 3 && r <= 5 && c >= 3 && c <= 5));
    const common = Number(r < 2 || r > 6 || c < 2 || c > 6);
    return { lines, boxes, common, corners: lines - common, ring: boxes - common }[kind] ?? 0;
  }));
}

export function restoreGuide(saved) {
  const g = saved && typeof saved === 'object' ? saved : {};
  return {
    expanded: typeof g.expanded === 'boolean' ? g.expanded : true,
    proofOpen: g.proofOpen === true,
    proofStep: Number.isInteger(g.proofStep) && g.proofStep >= 0 && g.proofStep <= 2 ? g.proofStep : 0,
    highlight: ['none', 'row', 'column', 'box', 'regions', 'example'].includes(g.highlight) ? g.highlight : 'example',
  };
}
