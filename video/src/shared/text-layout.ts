// Break only at existing spaces; joining slices reproduces the approved text exactly.
export const comicLines = (text: string): string[] => {
  const count = Math.min(3, Math.ceil(text.length / 22));
  const breaks = [...text.matchAll(/ /g)].map(match => match.index! + 1);
  let best = [text], score = Infinity;
  const consider = (ends: number[]) => {
    const points = [0, ...ends, text.length];
    const lines = points.slice(0, -1).map((start, i) => text.slice(start, points[i + 1]));
    const lengths = lines.map(line => line.trim().length);
    const cost = Math.max(...lengths) * 100 + lengths.reduce((sum, n) => sum + (n - text.length / count) ** 2, 0);
    if (cost < score) {best = lines; score = cost;}
  };
  if (count === 1) return best;
  for (const a of breaks) {
    if (count === 2) consider([a]);
    else for (const b of breaks) if (b > a) consider([a, b]);
  }
  return best;
};
