import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { runControl, HELP } from './cp.mjs';
import { canonical, sha256, specHash, walk, normalize, overlaps, matches, reader } from './lib/io.mjs';
import { collectRuns } from './lib/runs.mjs';
import { sanitizer, secretFindings } from './lib/providers.mjs';

const NOW = new Date('2026-11-20T06:00:00.000Z'), HEAD = 'a'.repeat(40);
const TEXT = '명세를 읽고 수행한다. git add·commit·push는 하지 않는다.';
function fixture(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'xetopia-cp-test-'));
  t.after(() => {
    assert.ok(path.resolve(base).startsWith(path.resolve(os.tmpdir()) + path.sep));
    fs.rmSync(base, { recursive: true, force: true });
  });
  const root = path.join(base, 'main'), guide = path.join(base, 'guide');
  const put = (file, data) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data)); return file; };
  for (const repo of [root, guide]) { fs.mkdirSync(path.join(repo, '.codex-runs'), { recursive: true }); fs.mkdirSync(path.join(repo, '.git')); }
  put(path.join(root, 'AGENTS.md'), 'rules');
  put(path.join(root, 'docs/roles/engineering.md'), 'engineering');
  put(path.join(root, 'docs/control/config.json'), { schema: 1, repos: { main: '.', guide: '../guide' }, runsLog: '../records/runs.jsonl', dispatch: { config: '../records/config.json', skillDir: '../skills' }, alwaysProtect: ['protected/**'], staleMinutes: 120, executorEnv: 'XETOPIA_EXECUTOR', approvalMarker: '<!-- cp:approval-end -->' });
  put(path.join(base, 'records/config.json'), { agents: { codex: { model: 'local-model', effort: 'high', tier: null, sandbox: 'workspace-write' } } });
  put(path.join(base, 'records/runs.jsonl'), '');
  put(path.join(root, 'docs/control/run-resolutions.json'), { schema: 1, entries: [] });
  const providers = {
    env: () => ({ COMPUTERNAME: 'EXECUTOR_FIXTURE', XETOPIA_EXECUTOR: 'executor_fixture' }),
    now: () => NOW,
    processes: () => [],
    acl: files => files.map(file => ({ path: file, sandbox: true, inherited: true })),
    attributes: files => files.map(file => ({ path: file, bits: 0 })),
    git: () => ({ head: HEAD, staged: 0, changed: [] }),
  };
  const task = (id = 'E-09', extra = {}) => {
    put(path.join(root, `docs/specs/${id}.md`), '# spec\n\n<!-- cp:approval-end -->\nexecution history\n');
    const value = { schema: 1, id, title: `${id} task`, area: 'env', owner: { role: 'engineering', session: `owner-${id}`, sessionId: 'local_fixture', machine: 'executor' }, state: 'draft', approval: { required: false, status: 'none' }, acceptance: { required: true }, next: `next-${id}`, rev: 1, updated: '2026-11-20', log: [], repo: 'main', baseline: { commit: HEAD, checkpoint: null }, spec: `docs/specs/${id}.md`, paths: { read: [], write: ['src/**'], protect: [] }, exec: { model: 'local-model', effort: 'high', tier: null, sandbox: 'workspace-write' }, dispatch: { text: TEXT, name: `${id}-r1` }, ...extra };
    save(value); return value;
  };
  const save = value => put(path.join(root, `docs/control/tasks/${value.id}.json`), value);
  const logs = [];
  const run = async (command = 'check', id = 'E-09', opts = {}) => runControl([command, ...(command === 'check' ? [id] : []), '--root', root], { providers, log: line => logs.push(line), ...opts });
  function approve(value) {
    const s = { taskId: value.id, repo: value.repo, baseline: value.baseline, specPath: value.spec, specSha256: specHash(fs.readFileSync(path.join(root, value.spec), 'utf8')), dispatchText: value.dispatch.text, dispatchTextSha256: sha256(value.dispatch.text), write: value.paths.write, protect: value.paths.protect, protectExceptions: [], ...value.exec, costFlags: [] };
    value.approval = { required: true, status: 'verified', quote: '사용자 승인 원문', scope: structuredClone(s), scopeSha256: sha256(canonical(s)) }; save(value);
  }
  const events = [];
  function event(e) { events.push(e); put(path.join(base, 'records/runs.jsonl'), events.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join('\n') + '\n'); }
  function start(name = 'E-09-r1', repo = 'main', pid = 10) {
    const id = `${repo}-${name}-id`;
    event({ event: 'start', id, name, repo: repo === 'main' ? root : guide, pid, started: NOW.getTime() - 600000 }); return id;
  }
  function progress(name = 'E-09-r1', text = 'progress\n', age = 0, repo = 'main') {
    const file = put(path.join(repo === 'main' ? root : guide, '.codex-runs', `${name}.progress.log`), text);
    const time = new Date(NOW.getTime() - age); fs.utimesSync(file, time, time); return file;
  }
  const report = (name = 'E-09-r1', repo = 'main') => put(path.join(repo === 'main' ? root : guide, '.codex-runs', `${name}.md`), 'report');
  task();
  return { base, root, guide, put, providers, task, save, approve, logs, run, event, start, progress, report };
}
const c = (r, code) => r.result.checks.find(x => x.code === code);
const reasons = (r, code) => c(r, code).items.map(i => i.reason);

test('T01 damaged JSON and required fields fail target and appear in status', async t => {
  const f = fixture(t), file = path.join(f.root, 'docs/control/tasks/E-09.json');
  f.put(file, '{broken'); let r = await f.run(); assert.equal(c(r, 'C02').verdict, 'FAIL');
  await f.run('status'); assert.match(fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8'), /invalid-json/);
  const value = f.task(); delete value.title; f.save(value); r = await f.run(); assert.ok(reasons(r, 'C02').includes('missing-title'));
});
test('T02 duplicate content ID and malformed filename are detected', async t => {
  const f = fixture(t), value = f.task(); f.put(path.join(f.root, 'docs/control/tasks/E-08.json'), value);
  let r = await f.run(); assert.ok(reasons(r, 'C02').includes('duplicate-id'));
  f.put(path.join(f.root, 'docs/control/tasks/conflict (1).json'), value);
  r = await f.run(); assert.ok(reasons(r, 'C02').includes('unexpected-file'));
});
test('T03 missing predecessors, mutual cycles and self cycles', async t => {
  const f = fixture(t); f.task('E-09', { after: ['E-08'] });
  let r = await f.run(); assert.ok(reasons(r, 'C02').includes('missing-after:E-08')); assert.equal(c(r, 'C03').verdict, 'FAIL');
  f.task('E-08', { after: ['E-09'] }); r = await f.run(); assert.ok(reasons(r, 'C02').includes('dependency-cycle'));
  f.task('E-09', { after: ['E-09'] }); r = await f.run(); assert.ok(reasons(r, 'C02').includes('dependency-cycle'));
});
test('T04 approval marker excludes history but detects approved spec changes', async t => {
  const f = fixture(t), value = f.task(); f.approve(value);
  let r = await f.run(); assert.equal(c(r, 'C04').verdict, 'PASS');
  const file = path.join(f.root, value.spec), original = fs.readFileSync(file, 'utf8');
  f.put(file, '\uFEFF' + original.replaceAll('\n', '\r\n') + 'new history');
  r = await f.run(); assert.equal(c(r, 'C04').verdict, 'PASS');
  f.put(file, 'changed\n' + original); r = await f.run(); assert.ok(reasons(r, 'C04').includes('scope-mismatch:specSha256'));
});
test('T05 missing runs log and incomplete start stay unknown', async t => {
  const f = fixture(t); fs.unlinkSync(path.join(f.base, 'records/runs.jsonl'));
  let r = await f.run(); assert.ok(reasons(r, 'C05').includes('runs-log-unavailable'));
  f.start(); r = await f.run(); assert.equal(r.result.runs.blocking[0].status, 'UNKNOWN');
});
test('T06 automatic run suffix warns as unlisted and declared missing run warns', async t => {
  const f = fixture(t); f.start('E-09-r1-2');
  f.task('E-09', { runs: [{ name: 'E-09-r1', repo: 'main' }] });
  const r = await f.run(); assert.ok(reasons(r, 'C05').includes('unlisted-run')); assert.ok(reasons(r, 'C05').includes('missing-run'));
});
test('T07 live managed process stays running with old log; interrupted is distinct', async t => {
  const f = fixture(t); f.start(); f.progress(undefined, 'old\n', 3 * 3600000);
  f.providers.processes = () => [{ pid: 10, name: 'node.exe', created: NOW.getTime() - 700000 }];
  let r = await f.run(); assert.equal(r.result.runs.blocking[0].status, 'RUNNING');
  const id = f.start('E-09-r2', 'main', 20); f.event({ event: 'interrupted', id, at: NOW.getTime() });
  const value = f.task('E-09', { runs: [{ name: 'E-09-r2' }] }); f.save(value);
  await f.run('status'); assert.match(fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8'), /E-09-r2:INTERRUPTED/);
});
test('T08 failed end, stale orphaned process, and progress-only failed marker', async t => {
  const f = fixture(t), id = f.start(); f.event({ event: 'end', id, exit: 1, at: NOW.getTime() });
  f.progress(undefined, '=== Codex 结束：exit=1\n');
  let r = await f.run(); assert.equal(r.result.runs.blocking.length, 0);
  const second = f.start('E-09-r2'); assert.ok(second); f.progress('E-09-r2', 'old', 3 * 3600000);
  r = await f.run(); assert.equal(r.result.runs.blocking[0].status, 'STALE');
  f.progress('E-09-r3', '=== Codex 结束：exit=9 duration\n');
  await f.run('status'); const status = fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8'); assert.match(status, /FAILED/);
});
test('T09 protected writes, active overlap and narrow approved exception', async t => {
  const f = fixture(t), value = f.task('E-09', { paths: { write: ['protected/file.txt'], read: [], protect: [] } });
  let r = await f.run(); assert.equal(c(r, 'C06').verdict, 'FAIL');
  value.approval.scope = { protectExceptions: ['protected/file.txt'] }; f.save(value);
  r = await f.run(); assert.equal(c(r, 'C06').verdict, 'PASS');
  f.task('E-08', { state: 'ready', paths: { write: ['protected/**'], read: [], protect: [] } });
  r = await f.run(); assert.ok(reasons(r, 'C06').includes('active-write-overlap'));
  value.paths.write = ['protected/**']; f.save(value); r = await f.run(); assert.ok(reasons(r, 'C06').includes('protected-path'));
});
test('T10 Windows separator, case folding, boundary and glob semantics', async t => {
  assert.equal(normalize('./Game\\World\\src\\X.ts'), 'game/world/src/x.ts');
  assert.equal(overlaps('Game\\World\\src\\X.ts', 'game/world/src/x.ts'), true);
  assert.equal(overlaps('game/a/**', 'game/ab/**'), false);
  assert.equal(overlaps('game/a/*.ts', 'GAME/A/sub/**'), true);
  assert.equal(matches('game/**/?.ts', 'Game/X.ts'), true);
  const f = fixture(t); f.task('E-09', { paths: { write: ['Game\\World\\src\\X.ts'], protect: ['game/world/src/x.ts'], read: [] } });
  const r = await f.run(); assert.equal(c(r, 'C06').verdict, 'FAIL');
});
test('T11 another task running blocks the target globally', async t => {
  const f = fixture(t); f.start('E-08-r1'); f.providers.processes = () => [{ pid: 10, name: 'codex', created: NOW.getTime() - 700000 }];
  const r = await f.run(); assert.equal(c(r, 'C05').verdict, 'FAIL'); assert.equal(r.result.runs.blocking[0].name, 'E-08-r1');
});
test('T12 secret in log fails with no value or machine name in output', async t => {
  const f = fixture(t), token = ['sk', 'A'.repeat(25)].join('-');
  f.progress('E-09-r1', 'value ' + token + '\n');
  const value = f.task(); value.dispatch.text = TEXT + ' ' + token; f.save(value);
  const r = await f.run(); assert.equal(c(r, 'C11').verdict, 'FAIL');
  const output = fs.readFileSync(path.join(f.root, 'docs/control/out/check-E-09.json'), 'utf8') + f.logs.join('\n');
  assert.ok(!output.includes(token)); assert.ok(!output.includes('A'.repeat(10))); assert.ok(!output.includes('EXECUTOR_FIXTURE'));
  assert.ok(c(r, 'C11').items.every(i => !('value' in i)));
});
test('T13 OneDrive numbered and uppercase copies and recall bits', async t => {
  const f = fixture(t); f.put(path.join(f.root, 'src/file.txt'), 'base'); f.put(path.join(f.root, 'src/file-PC-123.txt'), 'copy'); f.put(path.join(f.root, 'src/file (2).txt'), 'copy');
  f.providers.attributes = files => files.map(file => ({ path: file, bits: file.endsWith('file.txt') ? 0x400000 : 0 }));
  const r = await f.run(); assert.equal(c(r, 'C09').verdict, 'FAIL'); assert.equal(reasons(r, 'C09').filter(x => x === 'possible-conflict-copy').length, 2);
});
test('T14 original hashes stay identical and all new files are under out', async t => {
  const f = fixture(t), id = f.start(); f.progress(undefined, '=== Codex 结束：exit=0\n', 10000); f.report(); f.event({ event: 'end', id, exit: 0, at: NOW.getTime() });
  const snapshot = () => Object.fromEntries(walk(f.base).filter(x => !x.includes(`${path.sep}out${path.sep}`)).map(x => [x, sha256(fs.readFileSync(x))]));
  const before = snapshot(); await f.run('status'); await f.run(); assert.deepEqual(snapshot(), before);
  assert.deepEqual(walk(path.join(f.root, 'docs/control/out')).map(x => path.basename(x)).sort(), ['STATUS.md', 'check-E-09.json']);
});
test('T15 status restores owner, state, next, blockers, latest run and closed summary', async t => {
  const f = fixture(t); f.task('E-09', { state: 'blocked', runs: [{ name: 'old-name' }], blockers: [{ kind: 'dependency', note: 'needs-other' }] });
  f.progress('old-name', '=== Codex 结束：exit=2\n'); f.task('D-01', { state: 'done' });
  await f.run('status'); const text = fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8');
  for (const s of ['owner-E-09', 'blocked', 'next-E-09', 'dependency:needs-other', 'old-name:FAILED', 'D-01:done']) assert.ok(text.includes(s), s);
  assert.ok(Buffer.byteLength(text) <= 8192);
});

test('A1 guide-only running process blocks main task', async t => {
  const f = fixture(t); f.start('G-09-r1', 'guide'); f.providers.processes = () => [{ pid: 10, name: 'codex.exe', created: NOW.getTime() - 700000 }];
  const r = await f.run(); assert.equal(c(r, 'C05').verdict, 'FAIL'); assert.equal(r.result.runs.blocking[0].repo, 'guide');
});
test('A2 resolution requires evidence, current fingerprint, process check and abandonment quote', async t => {
  const f = fixture(t), file = f.progress(undefined, 'unfinished', 3 * 3600000);
  const entry = { repo: 'main', name: 'E-09-r1', resolvedAs: 'ENDED', evidence: [{ kind: 'commit', ref: 'abc' }], processCheck: { at: '2026-11-20', result: 'none' }, fingerprint: { progressSize: fs.statSync(file).size, progressSha256: sha256(fs.readFileSync(file)) } };
  const resolution = value => f.put(path.join(f.root, 'docs/control/run-resolutions.json'), { entries: [value] });
  let r = await f.run(); assert.equal(r.result.runs.blocking.length, 1);
  resolution(entry); r = await f.run(); assert.equal(r.result.runs.resolved[0].status, 'RESOLVED(ENDED)');
  for (const mutation of [{ evidence: [] }, { fingerprint: { progressSize: 0, progressSha256: 'wrong' } }, { resolvedAs: 'ABANDONED' }, { processCheck: null }]) {
    resolution({ ...entry, ...mutation }); r = await f.run(); assert.equal(r.result.runs.blocking.length, 1);
  }
  resolution({ ...entry, resolvedAs: 'ABANDONED', userQuote: '사용자가 포기함' }); r = await f.run(); assert.equal(r.result.runs.blocking.length, 0);
  f.start(); f.providers.processes = () => [{ pid: 10, name: 'node', created: NOW.getTime() - 700000 }]; r = await f.run(); assert.equal(r.result.runs.blocking[0].status, 'RUNNING');
});
test('A3 recent logs, recycled PID, provider failure and progress after end stay unknown', async t => {
  const f = fixture(t), id = f.start(); f.progress();
  let r = await f.run(); assert.equal(r.result.runs.blocking[0].reason, 'recent-progress-no-process');
  f.providers.processes = () => [{ pid: 10, name: 'node', created: NOW.getTime() }];
  r = await f.run(); assert.equal(r.result.runs.blocking[0].reason, 'pid-conflict');
  f.providers.processes = () => { throw new Error('unavailable'); };
  r = await f.run(); assert.equal(r.result.runs.blocking[0].reason, 'process-unavailable');
  f.event({ event: 'end', id, exit: 0, at: NOW.getTime() - 121000 }); f.report();
  f.progress(undefined, '=== Codex 结束：exit=0\n');
  r = await f.run(); assert.equal(r.result.runs.blocking[0].reason, 'progress-after-end');
});
test('A4 approved repo and current HEAD must match; unavailable Git cannot verify baseline', async t => {
  const f = fixture(t), value = f.task(); f.approve(value);
  value.repo = 'guide'; f.save(value); let r = await f.run(); assert.ok(reasons(r, 'C04').includes('scope-mismatch:repo'));
  value.repo = 'main'; f.save(value); f.providers.git = () => ({ head: 'b'.repeat(40), staged: 0, changed: [] });
  r = await f.run(); assert.ok(reasons(r, 'C04').includes('scope-mismatch:baseline.commit'));
  f.providers.git = () => { throw new Error(); }; r = await f.run(); assert.ok(reasons(r, 'C04').includes('baseline-unverified'));
});
test('A5 scope detects all execution changes and supports DispatchDock defaults', async t => {
  const f = fixture(t), original = f.task(); f.approve(original);
  for (const [key, value] of [['model', 'different'], ['effort', 'xhigh'], ['effort', 'max'], ['sandbox', 'danger-full-access'], ['tier', 'priority']]) {
    const changed = structuredClone(original); changed.exec[key] = value; f.save(changed);
    const r = await f.run(); assert.equal(c(r, 'C04').verdict, 'FAIL', key);
    if (value === 'max' || value === 'danger-full-access') assert.ok(reasons(r, 'C04').some(x => x.startsWith('scope-mismatch:costFlags:')));
  }
  for (const mutation of [v => v.dispatch.text += 'changed', v => v.paths.write.push('new/**')]) {
    const changed = structuredClone(original); mutation(changed); f.save(changed); assert.equal(c(await f.run(), 'C04').verdict, 'FAIL');
  }
  delete original.exec.tier; delete original.exec.sandbox;
  f.save(original); assert.equal(c(await f.run(), 'C04').verdict, 'PASS');
  original.approval.scopeSha256 = 'wrong'; f.save(original); assert.ok(reasons(await f.run(), 'C04').includes('scope-hash-mismatch'));
});
test('A6 design needs known preferences, keep and a spec heading', async t => {
  const f = fixture(t), value = f.task('G-09', { area: 'game' });
  let r = await f.run('check', 'G-09'); assert.equal(c(r, 'C13').verdict, 'WARN');
  value.design = { prefs: ['W9'], keep: ['keep it'] }; f.save(value);
  r = await f.run('check', 'G-09'); assert.ok(reasons(r, 'C13').includes('unknown-pref'));
  f.put(path.join(f.root, 'docs/design/PREFERENCES.md'), '| W9 | known |\n');
  f.put(path.join(f.root, value.spec), '# 유지할 장점\nkeep it\n');
  r = await f.run('check', 'G-09'); assert.equal(c(r, 'C13').verdict, 'PASS');
});
test('A7 source header, newer output guard and atomic retry failure preserve old bytes', async t => {
  const f = fixture(t); await f.run('status');
  const status = fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8'); assert.match(status, /generatedAt: .*Z/); assert.match(status, /config\.json.*\d+.*\d+/);
  const file = path.join(f.root, 'docs/control/out/check-E-09.json');
  const original = JSON.stringify({ generatedAt: '2026-11-21T00:00:00+00:00', marker: 'newer' }); f.put(file, original);
  let r = await f.run(); assert.equal(r.skipped, true); assert.equal(fs.readFileSync(file, 'utf8'), original);
  f.put(file, 'old artifact'); let attempts = 0, pauses = 0;
  r = await f.run('check', 'E-09', { outputOps: { rename: () => { attempts++; throw Object.assign(new Error(), { code: 'EPERM' }); }, pause: async ms => { assert.equal(ms, 200); pauses++; } } });
  assert.equal(r.exitCode, 3); assert.equal(attempts, 6); assert.equal(pauses, 5); assert.equal(fs.readFileSync(file, 'utf8'), 'old artifact');
  assert.ok(!walk(path.dirname(file)).some(x => x.endsWith('.tmp')));
});
test('A8 corrupt referring record and zero exit without report never become executed', async t => {
  const f = fixture(t), id = f.start(); f.event({ event: 'end', id, exit: 0, at: NOW.getTime() });
  f.progress(undefined, '=== Codex 结束：exit=0\n');
  let r = await f.run(); assert.equal(r.result.runs.blocking[0].reason, 'report-missing');
  f.report(); f.event('{broken "E-09-r1"'); r = await f.run(); assert.equal(r.result.runs.blocking[0].reason, 'corrupt-record');
  await f.run('status'); assert.match(fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8'), /corrupt-record/);
});
test('A9 console is ASCII including Korean paths and errors; help states inspection limit', async t => {
  const f = fixture(t); f.providers.env = () => ({ COMPUTERNAME: '실행PC', XETOPIA_EXECUTOR: '다른PC' });
  const r = await f.run(); assert.equal(c(r, 'C01').verdict, 'FAIL');
  await runControl(['check', '../../bad'], { log: s => f.logs.push(s) });
  await runControl(['--help'], { log: s => f.logs.push(s) });
  assert.ok(f.logs.every(s => /^[\x00-\x7f]*$/.test(s))); assert.match(HELP, /not access control/);
});

test('B01 unavailable providers, missing ACL, lock, staged and dirty writes', async t => {
  const f = fixture(t); f.providers.acl = files => files.map(p => ({ path: p, sandbox: false, inherited: false }));
  f.providers.attributes = () => { throw new Error(); };
  f.providers.git = () => ({ head: HEAD, staged: 1, changed: ['SRC/file.txt'] });
  f.put(path.join(f.root, '.git/index.lock'), 'lock');
  let r = await f.run(); assert.equal(c(r, 'C08').verdict, 'FAIL'); assert.equal(c(r, 'C09').verdict, 'WARN');
  for (const reason of ['index-lock', 'staged-changes', 'write-uncommitted']) assert.ok(reasons(r, 'C07').includes(reason));
  f.providers.acl = () => { throw new Error(); }; r = await f.run(); assert.ok(reasons(r, 'C08').includes('acl-unverified'));
});
test('B02 invalid UTF-8 fails, BOM warns, unrelated registry errors warn target', async t => {
  const f = fixture(t); f.put(path.join(f.root, 'docs/specs/E-09.md'), Buffer.from([0xc3, 0x28]));
  let r = await f.run(); assert.equal(c(r, 'C10').verdict, 'FAIL');
  f.put(path.join(f.root, 'docs/specs/E-09.md'), '\uFEFFvalid'); f.put(path.join(f.root, 'docs/control/tasks/E-08.json'), '{bad');
  r = await f.run(); assert.equal(c(r, 'C10').verdict, 'WARN'); assert.equal(c(r, 'C02').verdict, 'WARN');
});

test('B03 all required secret kinds and multiline key payload are redacted', () => {
  const values = [
    ['sk', 'z'.repeat(25)].join('-'), ['ghp', 'z'.repeat(36)].join('_'),
    ['xoxb', '1'.repeat(25)].join('-'), 'AK' + 'IA' + 'A'.repeat(16),
    'Bearer ' + 'b'.repeat(25), 'api_' + 'key = ' + 'c'.repeat(20),
    ['-----BEGIN', 'RSA PRIVATE KEY-----'].join(' ') + '\n' + 'd'.repeat(40) + '\n' + ['-----END', 'RSA PRIVATE KEY-----'].join(' '),
  ];
  const clean = sanitizer({});
  for (const value of values) {
    assert.ok(secretFindings(value).length);
    assert.ok(!clean(value).includes(value));
  }
  assert.ok(!clean(values.at(-1)).includes('d'.repeat(10)));
});
test('B04 unreadable progress stays unknown and resolution fingerprint is unverified', t => {
  const f = fixture(t), file = f.progress(), rd = reader(f.root), originalRead = rd.read;
  rd.read = (p, hash) => path.resolve(p) === path.resolve(file) ? null : originalRead(p, hash);
  const runs = collectRuns({ config: { staleMinutes: 120 }, repos: { main: f.root, guide: f.guide }, rd, observations: { processes: { available: true, value: [] } }, started: NOW.getTime(), runsLog: path.join(f.base, 'records/runs.jsonl'), resolutions: { entries: [{ repo: 'main', name: 'E-09-r1', resolvedAs: 'ENDED', evidence: [{ kind: 'commit', ref: 'x' }], processCheck: { at: 'now', result: 'none' }, fingerprint: {} }] } });
  assert.equal(runs.blocking[0].reason, 'progress-unavailable');
  assert.ok(runs.blocking[0].resolutionInvalid.includes('fingerprint-unverified'));
  assert.equal(runs.blocking[0].observedAt, null);
});
test('B05 target run logs over 1MB are scanned; source write text retains size cap', async t => {
  const f = fixture(t), token = ['sk', 'q'.repeat(25)].join('-');
  f.progress('E-09-r1', 'text '.repeat(220000) + token);
  const r = await f.run(); assert.equal(c(r, 'C11').verdict, 'FAIL');
  assert.ok(!JSON.stringify(r.result).includes(token));
});
test('B06 atomic retry stops if a newer writer wins; status is also guarded', async t => {
  const f = fixture(t), file = path.join(f.root, 'docs/control/out/check-E-09.json'); let attempts = 0;
  const newer = JSON.stringify({ generatedAt: '2026-11-21T00:00:00Z' });
  const r = await f.run('check', 'E-09', { outputOps: { rename: () => { attempts++; f.put(file, newer); throw Object.assign(new Error(), { code: 'EBUSY' }); }, pause: async () => {} } });
  assert.equal(r.skipped, true); assert.equal(attempts, 1); assert.equal(fs.readFileSync(file, 'utf8'), newer);
  const status = path.join(f.root, 'docs/control/out/STATUS.md'); f.put(status, 'generatedAt: 2026-11-21T00:00:00Z\nnewer');
  assert.equal((await f.run('status')).skipped, true);
});
test('B07 exit codes, process-only report-free status, and 8KB status cap', async t => {
  const f = fixture(t); assert.equal((await f.run()).exitCode, 0);
  f.providers.env = () => ({}); assert.equal((await f.run()).exitCode, 1);
  f.start(); assert.equal((await f.run()).exitCode, 2);
  for (let i = 10; i < 60; i++) f.task(`G-${i}`, { next: 'very long next '.repeat(100), blockers: [{ kind: 'other', note: 'long note '.repeat(100) }] });
  await f.run('status'); const text = fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8');
  assert.ok(Buffer.byteLength(text) <= 8192); assert.match(text, /\(\+\d+ more/);
  const r = await runControl(['bad'], { log: () => {} }); assert.equal(r.exitCode, 3);
});
test('B08 malformed ID and null run entries are registry errors without crashing status', async t => {
  const f = fixture(t), value = f.task(); value.runs = [null]; f.save(value);
  f.put(path.join(f.root, 'docs/control/tasks/E-08.json'), { ...value, id: 8 });
  const r = await f.run(); assert.equal(c(r, 'C02').verdict, 'FAIL');
  const status = await f.run('status'); assert.notEqual(status.exitCode, 3);
  assert.match(fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8'), /id-filename-mismatch/);
});

// End-event fixtures keep the same ID, marker and timestamp as DispatchDock.
function ended(f, { exit = 0, marker = exit, offset = 1, report = exit === 0 } = {}) {
  const id = f.start(), at = NOW.getTime() - 10000;
  f.event({ event: 'end', id, exit, at });
  f.progress(undefined, marker === null ? 'unfinished\n' : `=== Codex 结束：exit=${marker} duration\n\n`, 10000 - offset);
  if (report) f.report();
  f.task('E-09', { runs: [{ name: 'E-09-r1', repo: 'main' }] });
  return { id, at };
}
function grace(f, value) {
  const file = path.join(f.root, 'docs/control/config.json');
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  config.endGraceSeconds = value; f.put(file, config);
}

test('R01 end plus 1ms with matching marker and report is executed and unblocked', async t => {
  const f = fixture(t); ended(f);
  const r = await f.run(); assert.equal(c(r, 'C05').verdict, 'PASS'); assert.equal(r.result.runs.blocking.length, 0);
  await f.run('status'); assert.match(fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8'), /E-09-r1:EXECUTED/);
  // The grace boundary is inclusive, with the default used when the setting is invalid.
  for (const value of [undefined, null, -1, '5', 'invalid']) {
    grace(f, value); f.progress(undefined, '=== Codex 结束：exit=0\n', 10000 - 120000);
    assert.equal((await f.run()).result.runs.blocking.length, 0);
  }
});

test('R02 mtime beyond grace plus one second remains blocking unknown', async t => {
  const f = fixture(t); ended(f, { offset: 121000 });
  const r = await f.run(); assert.equal(c(r, 'C05').verdict, 'FAIL');
  assert.equal(r.result.runs.blocking[0].reason, 'progress-after-end');
  assert.equal(r.result.runs.blocking[0].status, 'UNKNOWN');
});

test('R03 progress exit must match the single integer end exit', async t => {
  const f = fixture(t); const { id, at } = ended(f, { marker: 1 });
  assert.equal((await f.run()).result.runs.blocking[0].reason, 'progress-end-mismatch');
  f.progress(undefined, '=== Codex 结束：exit=0\n', 9999);
  f.event({ event: 'end', id, exit: 0, at });
  assert.equal((await f.run()).result.runs.blocking[0].reason, 'multiple-end-events');
  for (const [exit, time, reason] of [['0', at, 'invalid-exit'], [0, 'bad', 'invalid-end-time']]) {
    const g = fixture(t), runId = g.start(); g.event({ event: 'end', id: runId, exit, at: time });
    g.progress(undefined, '=== Codex 结束：exit=0\n'); g.report();
    assert.equal((await g.run()).result.runs.blocking[0].reason, reason);
  }
});

test('R04 end without a final matching progress marker remains unknown', async t => {
  const f = fixture(t); ended(f, { marker: null });
  assert.equal((await f.run()).result.runs.blocking[0].reason, 'progress-end-mismatch');
  f.progress(undefined, '=== Codex 结束：exit=0\nmore activity\n');
  assert.equal((await f.run()).result.runs.blocking[0].reason, 'progress-end-mismatch');
  // A final marker cannot compensate for a missing zero-exit report.
  const g = fixture(t); ended(g, { report: false });
  assert.equal((await g.run()).result.runs.blocking[0].reason, 'report-missing');
});

test('R05 only plausible processes connected to this run conflict with its end', async t => {
  const f = fixture(t); const { id } = ended(f);
  for (const pid of [10, 20]) {
    f.providers.processes = () => [{ pid, name: 'codex.exe', created: NOW.getTime() - 700000 }];
    if (pid === 20) f.event({ event: 'spawned', id, codexPid: 20 });
    assert.equal((await f.run()).result.runs.blocking[0].reason, 'pid-alive-after-end');
  }
  for (const process of [{ pid: 99, name: 'codex', created: NOW.getTime() - 700000 }, { pid: 10, name: 'other', created: NOW.getTime() - 700000 }, { pid: 10, name: 'node', created: NOW.getTime() }]) {
    f.providers.processes = () => [process]; assert.equal((await f.run()).result.runs.blocking.length, 0);
  }
});

test('R06 unavailable processes retain completed verdict and display processUnchecked', async t => {
  const f = fixture(t); ended(f); f.providers.processes = () => { throw new Error('unavailable'); };
  const r = await f.run(); assert.equal(c(r, 'C05').verdict, 'PASS');
  assert.equal(r.result.runs.blocking.length, 0);
  assert.equal(r.result.runs.processUnchecked[0].status, 'EXECUTED');
  assert.equal(r.result.runs.processUnchecked[0].processUnchecked, true);
  const json = JSON.parse(fs.readFileSync(path.join(f.root, 'docs/control/out/check-E-09.json'), 'utf8'));
  assert.equal(json.runs.processUnchecked[0].processUnchecked, true);
  await f.run('status'); assert.match(fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8'), /processUnchecked: 1 \(main:E-09-r1\)/);
});

test('R07 configured grace controls the same end plus ten second record', async t => {
  const f = fixture(t); ended(f, { offset: 10000 }); grace(f, 5);
  assert.equal((await f.run()).result.runs.blocking[0].reason, 'progress-after-end');
  grace(f, 120); assert.equal((await f.run()).result.runs.blocking.length, 0);
  grace(f, 0); assert.equal((await f.run()).result.runs.blocking[0].reason, 'progress-after-end');
});

test('R08 matching nonzero end needs no report and is failed without blocking', async t => {
  const f = fixture(t); ended(f, { exit: 2 });
  assert.equal((await f.run()).result.runs.blocking.length, 0);
  await f.run('status'); assert.match(fs.readFileSync(path.join(f.root, 'docs/control/out/STATUS.md'), 'utf8'), /E-09-r1:FAILED/);
  // A reused basename must remain ambiguous even when both IDs ended cleanly.
  const id = 'second-id';
  f.event({ event: 'start', id, name: 'E-09-r1', repo: f.root, pid: 30, started: NOW.getTime() - 600000 });
  f.event({ event: 'end', id, exit: 2, at: NOW.getTime() - 10000 });
  const r = await f.run(); assert.equal(r.result.runs.blocking.length, 2);
  assert.ok(r.result.runs.blocking.every(x => x.reason === 'name-reused'));
});

test('R09 guide running run still blocks main after main end is verified', async t => {
  const f = fixture(t); ended(f); f.start('G-09-r1', 'guide', 99);
  f.providers.processes = () => [{ pid: 99, name: 'node.exe', created: NOW.getTime() - 700000 }];
  const r = await f.run(); assert.equal(c(r, 'C05').verdict, 'FAIL');
  assert.equal(r.result.runs.blocking.length, 1); assert.equal(r.result.runs.blocking[0].repo, 'guide');
  assert.equal(r.result.runs.blocking[0].status, 'RUNNING');
});

test('R10 implicit model and effort fail; explicit DispatchDock defaults are compared', async t => {
  const f = fixture(t), value = f.task(); f.approve(value); delete value.exec; f.save(value);
  const defaultsFile = path.join(f.base, 'records/config.json');
  const defaults = { model: 'local-model', effort: 'high', tier: null, sandbox: 'workspace-write' };
  for (const key of ['model', 'effort']) for (const blank of [undefined, null, '', ' ']) {
    f.put(defaultsFile, { agents: { codex: { ...defaults, [key]: blank } } });
    assert.ok(reasons(await f.run(), 'C04').includes(`implicit-${key}`));
  }
  f.put(defaultsFile, { agents: { codex: defaults } });
  let result = await f.run();
  assert.equal(c(result, 'C04').verdict, 'FAIL');
  assert.deepEqual(reasons(result, 'C04'), ['implicit-model', 'implicit-effort']);
  value.exec = { model: '', effort: ' ' }; f.save(value);
  result = await f.run();
  assert.equal(c(result, 'C04').verdict, 'FAIL');
  assert.deepEqual(reasons(result, 'C04'), ['implicit-model', 'implicit-effort']);
  f.put(defaultsFile, { agents: { codex: { ...defaults, model: 'different' } } });
  assert.ok(reasons(await f.run(), 'C04').includes('scope-mismatch:model'));
  value.approval = { required: false, status: 'none' }; f.save(value);
  f.put(defaultsFile, { agents: { codex: { sandbox: 'workspace-write' } } });
  const r = await f.run(); assert.ok(reasons(r, 'C04').includes('implicit-model')); assert.ok(reasons(r, 'C04').includes('implicit-effort'));
});

test('R11 an unspecified model fails independently of explicit effort with defaults', async t => {
  const f = fixture(t), value = f.task(); f.approve(value);
  for (const model of [undefined, null, '', ' \t']) {
    value.exec.model = model; f.save(value);
    const r = await f.run();
    assert.equal(c(r, 'C04').verdict, 'FAIL');
    assert.deepEqual(reasons(r, 'C04'), ['implicit-model']);
  }
});

test('R12 explicit model and effort take precedence over different defaults in scope comparison', async t => {
  const f = fixture(t);
  const value = f.task('E-09', { exec: { model: 'approved-model', effort: 'medium', tier: null, sandbox: 'workspace-write' } });
  f.approve(value);
  const r = await f.run();
  assert.equal(c(r, 'C04').verdict, 'PASS');
  assert.deepEqual(reasons(r, 'C04'), ['ok']);
});

test('R13 default tier and sandbox are compared and the default sandbox requires a cost flag', async t => {
  const f = fixture(t), value = f.task();
  const defaults = { ...value.exec, tier: 'priority', sandbox: 'danger-full-access' };
  f.put(path.join(f.base, 'records/config.json'), { agents: { codex: defaults } });
  value.exec = { ...defaults }; f.approve(value);
  delete value.exec.tier; delete value.exec.sandbox; f.save(value);
  const r = await f.run();
  assert.equal(c(r, 'C04').verdict, 'FAIL');
  assert.deepEqual(reasons(r, 'C04'), ['scope-mismatch:costFlags:danger-full-access']);

  value.approval.scope.costFlags.push('danger-full-access');
  value.approval.scopeSha256 = sha256(canonical(value.approval.scope)); f.save(value);
  assert.equal(c(await f.run(), 'C04').verdict, 'PASS');
});
