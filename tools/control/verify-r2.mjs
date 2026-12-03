// Local E-03-r2 evidence only; does not dispatch or alter any source records.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { reader, expand, sha256, walk, VERSION, specHash, canonical } from './lib/io.mjs';
import { realProviders, observe, sanitizer } from './lib/providers.mjs';
import { collectRuns } from './lib/runs.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const evidence = path.join(import.meta.dirname, 'r2-evidence');
const clean = sanitizer(process.env);
const config = JSON.parse(fs.readFileSync(path.join(root, 'docs/control/config.json'), 'utf8'));
const repos = Object.fromEntries(Object.entries(config.repos).map(([k, p]) => [k, path.resolve(root, expand(p, process.env))]));
const runsLog = expand(config.runsLog, process.env);
function snapshot() {
  const errors = [];
  const files = [...walk(path.join(root, 'docs/control'), f => errors.push(path.relative(root, f))).filter(f => !f.startsWith(path.join(root, 'docs/control/out') + path.sep)),
    ...Object.values(repos).flatMap(repo => walk(path.join(repo, '.codex-runs'), f => errors.push(path.relative(root, f)))),
    ...['AGENTS.md', 'docs/roles/engineering.md', 'docs/specs/E-03_CONTROL_PLANE_PHASE1.md', 'docs/design/PREFERENCES.md', '.git/index'].map(f => path.join(root, f)), runsLog];
  const entries = [...new Set(files)].sort().map(file => {
    const name = path.relative(root, file).replaceAll('\\', '/');
    try { const b = fs.readFileSync(file); return { path: name, size: b.length, sha256: sha256(b) }; }
    catch { errors.push(name); return { path: name, unavailable: true }; }
  });
  return { at: new Date().toISOString(), entries, errors };
}
function compare(before, after) {
  const b = new Map(before.entries.map(e => [e.path, e])), a = new Map(after.entries.map(e => [e.path, e]));
  const changes = [...new Set([...b.keys(), ...a.keys()])].filter(f => !b.has(f) || !a.has(f) || b.get(f)?.sha256 !== a.get(f)?.sha256).map(f => ({ path: f, before: b.get(f) ?? null, after: a.get(f) ?? null }));
  return { identical: changes.length === 0, changes };
}
async function distribution() {
  const rd = reader(root), providers = realProviders();
  const processes = await observe(providers.processes);
  const runs = collectRuns({ config, repos, rd, runsLog, resolutions: rd.json(path.join(root, 'docs/control/run-resolutions.json')), observations: { processes }, started: Date.now() });
  const counts = {};
  for (const r of runs.all) { counts[r.repo] ??= {}; counts[r.repo][r.status] = (counts[r.repo][r.status] ?? 0) + 1; }
  return { at: new Date().toISOString(), processProviderAvailable: processes.available, counts, ...runs };
}
function save(name, value) {
  fs.writeFileSync(path.join(evidence, name), JSON.stringify(clean(value), null, 2) + '\n', { flag: 'wx' });
}
const mode = process.argv[2];
if (mode === 'baseline') {
  fs.mkdirSync(evidence, { recursive: true });
  for (const [from, to] of [['docs/specs/E-03_CONTROL_PLANE_PHASE1.report.md', 'r1-report.md'], ['docs/control/out/STATUS.md', 'r1-STATUS.md'], ['docs/control/out/check-E-03.json', 'r1-check-E-03.json'], ['docs/control/out/check-I-01.json', 'r1-check-I-01.json']]) {
    fs.copyFileSync(path.join(root, from), path.join(evidence, to), fs.constants.COPYFILE_EXCL);
  }
  const task = JSON.parse(fs.readFileSync(path.join(root, 'docs/control/tasks/E-03.json'), 'utf8'));
  const specSha256 = specHash(fs.readFileSync(path.join(root, task.spec), 'utf8'), config.approvalMarker);
  const runs = await distribution();
  save('baseline.json', { version: VERSION, snapshot: snapshot(), runs, approval: { specSha256, specMatches: specSha256 === task.approval.scope.specSha256, scopeMatches: sha256(canonical(task.approval.scope)) === task.approval.scopeSha256 } });
  console.log(JSON.stringify({ mode, counts: runs.counts, blocking: runs.blocking.length }));
} else if (mode === 'live') {
  const started = new Date().toISOString(), before = snapshot(), commands = [];
  for (const args of [['status'], ['check', 'E-03'], ['check', 'I-01']]) {
    const at = Date.now();
    const p = spawnSync(process.execPath, [path.join(import.meta.dirname, 'cp.mjs'), ...args], { cwd: root, encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 16 * 1024 * 1024 });
    commands.push({ command: `node tools/control/cp.mjs ${args.join(' ')}`, exitCode: p.status, signal: p.signal, elapsedMs: Date.now() - at, stdout: p.stdout, stderr: p.stderr, ...(p.error ? { error: 'process-unavailable-or-timeout' } : {}) });
  }
  const after = snapshot(), runs = await distribution();
  save('live.json', { version: VERSION, node: process.version, started, ended: new Date().toISOString(), commands, before, after, comparison: compare(before, after), runs });
  console.log(JSON.stringify({ commands, counts: runs.counts, comparison: compare(before, after), unreadable: before.errors }, null, 2));
} else {
  throw new Error('Use baseline or live; evidence files are never overwritten.');
}
