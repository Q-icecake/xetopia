import { VERSION, sha256, canonical } from './io.mjs';
import { links } from './runs.mjs';
import { hasSupersession } from './registry.mjs';

const cell = (v, max = 65) => { const s = String(v ?? '-').replaceAll('|', '/').replace(/[\r\n]+/g, ' '); return s.length > max ? s.slice(0, max - 1) + '…' : s; };
function section(items, max) { return [...items.slice(0, max), ...(items.length > max ? [`(+${items.length - max} more)`] : [])].join('\n'); }
export const sourceDigest = sources => sha256(canonical(sources));

export function statusText(ctx, sources) {
  const { reg, runs } = ctx;
  const pending = reg.tasks.filter(t => t.state === 'awaiting_approval' || (typeof t.id === 'string' && t.id.startsWith('D-') && !['done', 'cancelled'].includes(t.state)));
  const active = reg.tasks.filter(t => !['done', 'cancelled'].includes(t.state) && !hasSupersession(t));
  const closed = reg.tasks.filter(t => ['done', 'cancelled'].includes(t.state));
  const awaitingReview = active.filter(t => t.state === 'reviewed');
  const superseded = reg.tasks.filter(hasSupersession);
  const newest = sources.map(s => s.mtime).sort().at(-1) ?? '-';
  function render(max, width) {
    const sourceRows = sources.map(s => `- ${s.path} | ${s.mtime} | ${s.size}${s.sha256 ? ` | sha256=${s.sha256}` : ''}${s.available === false ? ' | unavailable' : ''}`);
    const blocked = runs.blocking.map(r => `- ${cell(r.name)} | ${r.repo} | ${r.status} | ${r.reason}${r.resolutionInvalid ? ` (${r.resolutionInvalid.join(',')})` : ''}`);
    const unchecked = runs.all.filter(r => r.processUnchecked);
    const uncheckedText = `\nprocessUnchecked: ${unchecked.length}${unchecked.length ? ' (' + unchecked.slice(0, 3).map(r => `${r.repo}:${r.name}`).join(', ') + (unchecked.length > 3 ? `, +${unchecked.length - 3} more` : '') + ')' : ''}`;
    const rows = active.map(t => {
      const linked = links(t, runs.all), latest = linked.actual.at(-1);
      const reasons = [...(Array.isArray(t.blockers) ? t.blockers.map(b => b.kind + ':' + b.note) : []), ...linked.issues.map(i => i.reason)];
      if (runs.blocking.length) reasons.push(`미해결 실행 ${runs.blocking.length}`);
      return `| ${cell(t.id)} | ${cell(t.state)} | ${cell(t.owner?.session, width)} | ${cell(t.next, width)} | ${cell(reasons.join('; ') || '없음', width)} | ${cell(latest ? `${latest.name}:${latest.status}` : '없음', width)} |`;
    });
    const supersessionRows = superseded.slice(0, max).map(t => `${cell(t.id)}→${cell(t.supersededBy?.id)}`);
    if (superseded.length > max) supersessionRows.push(`(+${superseded.length - max} more)`);
    const supersessionLine = `대체됨 ${superseded.length}개${supersessionRows.length ? ': ' + supersessionRows.join(', ') : ''}`;
    const reviewRows = awaitingReview.map(t => `- ${t.id}: ${cell(t.title, width)} — ${cell(t.next, width)}`);
    return `# XETOPIA Control Plane\ngeneratedAt: ${ctx.generatedAt}\nversion: ${VERSION}\n생성물 — 손으로 고치지 말 것\n원본 ${sources.length}개 / 최신 mtime ${newest}\n원본 목록 SHA-256: ${sourceDigest(sources)}\n\n## 막는 실행 (두 저장소)\n${section(blocked, max) || '없음'}\n해결된 기록: ${runs.resolved.length}${uncheckedText}\n\n## 사용자 승인·결정 대기\n${section(pending.map(t => `- ${t.id}: ${cell(t.title, width)}`), max) || '없음'}\n\n## 사용자 확인 대기\n${section(reviewRows, max) || '없음'}\n\n## 작업\n| ID | 상태 | 소유 세션 | 다음 | 차단 | 최근 실행 |\n|---|---|---|---|---|---|\n${section(rows, Math.max(max, 15))}\n${supersessionLine}\n완료/취소: ${closed.map(t => `${t.id}:${t.state}`).join(', ') || '없음'}\n\n## 레지스트리·실행 기록 경고\n${section([...reg.issues.map(i => `- ${cell(i.file)}: ${i.reason}`), ...runs.issues.map(i => `- ${i.reason}${i.line ? ` line=${i.line}` : ''}`)], max) || '없음'}\n\n## 원본 목록 (경로 / mtime / bytes / 작업 SHA-256)\n${section(sourceRows, Math.min(max, 4))}\n\n## 한계\n검사 도구이며 접근 제어가 아니다. 협조 규칙이다. 다른 PC·다른 폴더 실행은 보지 못한다. ACL·OneDrive는 check에서만 검사한다. 축약된 목록은 (+N more)로 표시한다.\n`;
  }
  let text = render(15, 65);
  for (const [max, width] of [[10, 45], [5, 32], [2, 20]]) if (Buffer.byteLength(ctx.clean(text)) > 8192) text = render(max, width);
  if (Buffer.byteLength(ctx.clean(text)) > 8192) {
    // Extremely large registries: retain complete rows only and state the omitted count.
    const lines = text.split('\n'); let removed = 0;
    while (Buffer.byteLength(ctx.clean(lines.join('\n'))) > 8100) {
      const i = lines.findLastIndex(l => /^\| [GVAIED]-/.test(l));
      if (i < 0) throw new Error('status-size-limit');
      lines.splice(i, 1); removed++;
    }
    text = lines.join('\n') + `\n(+${removed} more task rows)\n`;
  }
  return text;
}
