// E-03 evidence runner: no fake providers, no source mutations.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { reader, expand, sha256, walk, VERSION } from './lib/io.mjs';
import { sanitizer } from './lib/providers.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const clean = sanitizer(process.env);
const rd = reader(root);
const config = rd.json(path.join(root, 'docs/control/config.json'));
const repos = Object.fromEntries(Object.entries(config.repos).map(([k, p]) => [k, path.resolve(root, expand(p, process.env))]));
const started = new Date().toISOString();
function snapshot() {
  const errors = [];
  const files = [
    ...walk(path.join(root, 'docs/control'), f => errors.push(path.relative(root, f))).filter(f => !f.startsWith(path.join(root, 'docs/control/out') + path.sep)),
    ...Object.values(repos).flatMap(repo => walk(path.join(repo, '.codex-runs'), f => errors.push(path.relative(root, f)))),
  ];
  const entries = files.sort().map(file => {
    try { const b = fs.readFileSync(file); return { path: path.relative(root, file).replaceAll('\\', '/'), size: b.length, sha256: sha256(b) }; }
    catch { errors.push(path.relative(root, file)); return { path: path.relative(root, file).replaceAll('\\', '/'), unavailable: true }; }
  });
  return { at: new Date().toISOString(), entries, errors };
}
const before = snapshot(), commands = [];
for (const args of [['status'], ['check', 'E-03'], ['check', 'I-01']]) {
  const at = Date.now();
  const p = spawnSync(process.execPath, [path.join(root, 'tools/control/cp.mjs'), ...args], { cwd: root, encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 16 * 1024 * 1024 });
  const record = { command: `node tools/control/cp.mjs ${args.join(' ')}`, exitCode: p.status, signal: p.signal, elapsedMs: Date.now() - at, stdout: p.stdout, stderr: p.stderr, ...(p.error ? { error: 'process-unavailable-or-timeout' } : {}) };
  commands.push(record);
}
const after = snapshot();
const b = new Map(before.entries.map(e => [e.path, e])), a = new Map(after.entries.map(e => [e.path, e]));
const changes = [...new Set([...b.keys(), ...a.keys()])].filter(file => b.get(file)?.sha256 !== a.get(file)?.sha256).map(file => ({ path: file, before: b.get(file) ?? null, after: a.get(file) ?? null }));
const artifact = clean({ tool: 'E-03-live-verification', version: VERSION, started, ended: new Date().toISOString(), node: process.version, commands, before, after, comparison: { identical: changes.length === 0, changes }, limits: ['샌드박스 실제 계정의 관찰이다. 자동 전달 wrapper는 이 프로세스 밖에서 활성 E-03 로그를 바꿀 수 있다.'] });
fs.writeFileSync(path.join(import.meta.dirname, 'live-verification.json'), JSON.stringify(artifact, null, 2) + '\n');
console.log(JSON.stringify({ commands: commands.map(({ command, exitCode, elapsedMs, stdout, stderr }) => ({ command, exitCode, elapsedMs, stdout, stderr })), compared: before.entries.length, changes: changes.map(e => e.path), unreadable: [...before.errors, ...after.errors].length }, null, 2));
