import fs from 'node:fs';
import path from 'node:path';
import { normalize, sha256 } from './io.mjs';

const millis = v => typeof v === 'number' ? v : Date.parse(v);
const list = v => Array.isArray(v) ? v : v ? [v] : [];
const BLOCKING = new Set(['RUNNING', 'STALE', 'UNKNOWN']);
export function collectRuns(ctx) {
  const { config, repos, rd, observations, started, resolutions } = ctx;
  const issues = [], groups = new Map(), bad = [];
  const data = rd.read(ctx.runsLog);
  if (!data) issues.push({ reason: 'runs-log-unavailable' });
  for (const [i, line] of (data?.toString('utf8') ?? '').split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    try {
      const e = JSON.parse(line);
      if (!e || typeof e.id !== 'string' || !['start', 'spawned', 'end', 'interrupted'].includes(e.event)) throw new Error();
      groups.set(e.id, [...(groups.get(e.id) ?? []), e]);
    } catch { bad.push(line); issues.push({ reason: 'corrupt-record', line: i + 1 }); }
  }
  const runs = [], keys = new Set();
  for (const [id, events] of groups) {
    const starts = events.filter(e => e.event === 'start'), start = starts[0];
    if (!start) { issues.push({ reason: 'orphan-events' }); continue; }
    const repo = Object.keys(repos).find(k => normalize(repos[k]) === normalize(start.repo));
    if (!repo || typeof start.name !== 'string') continue;
    // A name is a basename, never a path from a potentially damaged JSONL record.
    if (!start.name || /[/\\]/.test(start.name) || start.name === '..') { issues.push({ reason: 'invalid-run-name' }); continue; }
    const r = { id, name: start.name, repo, events, start, source: 'runs.jsonl', corrupt: starts.length !== 1 };
    runs.push(r); keys.add(`${repo}:${normalize(r.name)}`);
  }
  for (const [repo, dir] of Object.entries(repos)) {
    let names;
    try { names = fs.readdirSync(path.join(dir, '.codex-runs')); } catch { issues.push({ repo, reason: 'progress-directory-unavailable' }); continue; }
    for (const name of names.filter(n => n.endsWith('.progress.log')).sort()) {
      const n = name.slice(0, -'.progress.log'.length), key = `${repo}:${normalize(n)}`;
      if (!keys.has(key)) { runs.push({ name: n, repo, events: [], source: 'progress-only' }); keys.add(key); }
    }
  }
  const processes = observations.processes.available ? list(observations.processes.value) : null;
  const endGraceSeconds = typeof config.endGraceSeconds === 'number' && Number.isFinite(config.endGraceSeconds) && config.endGraceSeconds >= 0 ? config.endGraceSeconds : 120;
  for (const r of runs) {
    const dir = repos[r.repo], progressFile = path.join(dir, '.codex-runs', `${r.name}.progress.log`);
    const progress = rd.read(progressFile), reportFile = path.join(dir, '.codex-runs', `${r.name}.md`);
    const report = fs.existsSync(reportFile) ? rd.read(reportFile) : null;
    const progressStat = rd.sources.get(path.resolve(progressFile));
    const lastLine = progress?.toString('utf8').trimEnd().split(/\r?\n/).at(-1) ?? '';
    const marker = lastLine.match(/^=== Codex 结束：exit=(-?\d+)(?:\D|$)/);
    const ends = r.events.filter(e => e.event === 'end'), end = ends.at(-1);
    const observedTimes = [r.start?.started, end?.at, progressStat?.mtime].map(millis).filter(Number.isFinite);
    r.observedAt = observedTimes.length ? new Date(Math.max(...observedTimes)).toISOString() : null;
    const unreadableProgress = !progress && fs.existsSync(progressFile);
    if (unreadableProgress) issues.push({ reason: 'progress-unavailable', repo: r.repo, name: r.name });
    const interrupted = r.events.some(e => e.event === 'interrupted');
    const pids = [r.start?.pid, ...r.events.filter(e => e.event === 'spawned').map(e => e.codexPid)].filter(n => Number.isInteger(n) && n > 0);
    const alive = processes?.filter(p => pids.includes(p.pid)) ?? [];
    const valid = alive.filter(p => /^(node|codex)(\.exe)?$/i.test(p.name) && Number.isFinite(millis(p.created)) && millis(p.created) <= millis(r.start?.started) + 120000);
    if (end && !processes) r.processUnchecked = true;
    const set = (status, reason) => { r.status = status; r.reason = reason; };
    if (r.corrupt || bad.some(line => (r.id && line.includes(r.id)) || line.includes(r.name))) set('UNKNOWN', 'corrupt-record');
    else if (runs.some(x => x !== r && x.repo === r.repo && normalize(x.name) === normalize(r.name))) set('UNKNOWN', 'name-reused');
    else if (valid.length && end) set('UNKNOWN', 'pid-alive-after-end');
    else if (valid.length && interrupted) set('UNKNOWN', 'record-process-conflict');
    else if (interrupted) set('INTERRUPTED', 'interrupted-event');
    else if (unreadableProgress && !valid.length) set('UNKNOWN', 'progress-unavailable');
    else if (end) {
      if (ends.length !== 1) set('UNKNOWN', 'multiple-end-events');
      else if (!Number.isInteger(end.exit)) set('UNKNOWN', 'invalid-exit');
      else if (!Number.isFinite(millis(end.at))) set('UNKNOWN', 'invalid-end-time');
      else if (!marker || Number(marker[1]) !== end.exit) set('UNKNOWN', 'progress-end-mismatch');
      else if (!progressStat || !Number.isFinite(millis(progressStat.mtime))) set('UNKNOWN', 'progress-unavailable');
      else if (millis(progressStat.mtime) > millis(end.at) + endGraceSeconds * 1000) set('UNKNOWN', 'progress-after-end');
      else if (end.exit !== 0) set('FAILED', 'end-nonzero');
      else if (!report) set('UNKNOWN', 'report-missing');
      else set('EXECUTED', 'end-and-report');
    } else if (r.start) {
      if (!processes) set('UNKNOWN', 'process-unavailable');
      else if (valid.length) set('RUNNING', 'live-process');
      else if (alive.length) set('UNKNOWN', 'pid-conflict');
      else if (!progressStat || !Number.isFinite(millis(r.start.started))) set('UNKNOWN', 'incomplete-record');
      else if (started - Date.parse(progressStat.mtime) >= (config.staleMinutes ?? 120) * 60000) set('STALE', 'old-progress-no-process');
      else set('UNKNOWN', 'recent-progress-no-process');
    } else if (marker) {
      if (Number(marker[1]) !== 0) set('FAILED', 'progress-nonzero');
      else if (!report) set('UNKNOWN', 'missing-report');
      else set('EXECUTED', 'progress-and-report');
    } else set('UNKNOWN', 'incomplete-progress-only');
    r.observedStatus = r.status;
    const resolution = list(resolutions?.entries).filter(e => e.repo === r.repo && e.name === r.name).at(-1);
    if (resolution && BLOCKING.has(r.status)) {
      const errors = [];
      if (r.status === 'RUNNING') errors.push('running-not-resolvable');
      if (!['ENDED', 'INTERRUPTED', 'ABANDONED'].includes(resolution.resolvedAs)) errors.push('invalid-resolved-as');
      if (!Array.isArray(resolution.evidence) || !resolution.evidence.some(e => e && e.kind && e.ref)) errors.push('missing-evidence');
      if (!resolution.processCheck?.at || !resolution.processCheck?.result) errors.push('missing-process-check');
      if (!progress) errors.push('fingerprint-unverified');
      else if (resolution.fingerprint?.progressSize !== progress.length || resolution.fingerprint?.progressSha256 !== sha256(progress)) errors.push('fingerprint-mismatch');
      if (resolution.resolvedAs === 'ABANDONED' && !resolution.userQuote?.trim()) errors.push('missing-user-quote');
      if (errors.length) r.resolutionInvalid = errors;
      else { r.status = `RESOLVED(${resolution.resolvedAs})`; r.reason = 'evidence-resolution'; }
    }
    r.blocking = BLOCKING.has(r.status);
    delete r.events; delete r.start; delete r.corrupt;
  }
  runs.sort((a, b) => (a.observedAt ?? '').localeCompare(b.observedAt ?? ''));
  return { all: runs, blocking: runs.filter(r => r.blocking), resolved: runs.filter(r => r.status.startsWith('RESOLVED(')), issues };
}
export function links(task, runs) {
  const declared = Array.isArray(task.runs) ? task.runs.filter(d => d && typeof d.name === 'string') : [];
  const repo = task.repo ?? 'main';
  const actual = runs.filter(r => r.repo === repo && (declared.some(d => d.name === r.name && (d.repo ?? repo) === r.repo) || new RegExp(`^${task.id}-r\\d+(?:-\\d+)?$`).test(r.name)));
  const issues = actual.filter(r => !declared.some(d => d.name === r.name && (d.repo ?? repo) === r.repo)).map(r => ({ reason: 'unlisted-run', name: r.name }));
  for (const d of declared) if (!runs.some(r => r.name === d.name && r.repo === (d.repo ?? repo))) issues.push({ reason: 'missing-run', name: d.name });
  return { actual, issues };
}
