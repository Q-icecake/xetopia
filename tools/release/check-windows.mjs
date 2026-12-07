import assert from 'node:assert/strict';
import { hash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { files } from './zip.mjs';

const tag = process.argv[2] ?? 'v0.1.0';
assert(['v0.1.0', 'v0.2.0', 'v0.3.0', 'v0.3.1'].includes(tag));
const root = resolve(import.meta.dirname, '../..'), dist = join(root, 'release', tag);
const evidence = join(root, 'docs/evidence', tag === 'v0.3.1' ? 'I-09' : tag === 'v0.3.0' ? 'I-06' : tag === 'v0.2.0' ? 'I-04' : 'R-01');
const windows = join(dist, 'windows'), zipName = `XETOPIA-${tag}-Windows.zip`;
const listing = files(windows);
// CRC와 전체 바이트를 독립 ZIP 판독기로 비교한 트리에서 실행한다.
const patched = tag === 'v0.3.1';
const unpacked = patched ? windows : join(evidence, 'unpacked');
if (patched) {
  execFileSync('python', ['-B', join(import.meta.dirname, 'verify-windows-zip.py'), tag],
    {cwd:root, stdio:'inherit'});
} else {
  assert.deepEqual(files(unpacked), listing);
  for (const file of listing) assert.equal(hash('sha256', readFileSync(join(unpacked, file))),
    hash('sha256', readFileSync(join(windows, file))), file);
}
const webFiles = files(join(dist, 'web'));
assert.deepEqual(webFiles, files(join(unpacked, '자료/web')));
for (const file of webFiles)
  assert(readFileSync(join(dist, 'web', file)).equals(readFileSync(join(unpacked, '자료/web', file))), file);
const result = { zipSha256: hash('sha256', readFileSync(join(dist, zipName))), ...(patched ? {crcAndByteCompared: listing.length, extractedCopyBytes: 0} : {extractedFiles: listing.length}),
  webFiles: webFiles.length, executablePathEnvironment: '', preferredPort: 5173 };
const blocker = createServer(socket => socket.end());
try { await new Promise((ok, fail) => blocker.once('error', fail).listen(5173, '127.0.0.1', ok)); }
catch (error) { if (error.code !== 'EADDRINUSE') throw error; }
let proc, exit, address;
try {
  // PATH의 별칭까지 모두 제외한다. 시스템의 기본 브라우저 선택은 그대로 사용한다.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^path$|^node_/i.test(k)));
  env.PATH = '';
  proc = spawn(join(unpacked, 'XETOPIA 시작.exe'), [], { env, cwd: evidence, windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'] });
  exit = once(proc, 'exit');
  let printed = '';
  const output = new Promise((accept, reject) => {
    proc.once('error', reject);
    proc.stdout.setEncoding('utf8').on('data', chunk => {
      printed += chunk;
      const match = printed.match(/http:\/\/127\.0\.0\.1:\d+\//);
      if (match && printed.includes('이 창을 닫으면 게임이 꺼집니다')) accept(match[0]);
    });
    proc.once('exit', () => reject(Error('주소 표시 전 종료')));
  });
  let timer;
  try { address = await Promise.race([output, new Promise((_, fail) => {
    timer = setTimeout(() => fail(Error('시작 시간 초과')), 15000); })]); } finally { clearTimeout(timer); }
  result.selectedPort = Number(new URL(address).port);
  assert(result.selectedPort > result.preferredPort);
  result.stdout = printed.trim().split(/\r?\n/);
  const entry = await fetch(address);
  assert.equal(entry.status, 200);
  assert(Buffer.from(await entry.arrayBuffer()).equals(readFileSync(join(dist, 'web/index.html'))));
  const movie = webFiles.find(name => name.endsWith('.mp4'));
  const range = await fetch(address + movie, { headers: { Range: 'bytes=4-31' } });
  assert.equal(range.status, 206);
  assert(Buffer.from(await range.arrayBuffer()).equals(readFileSync(join(dist, 'web', movie)).subarray(4, 32)));
  result.range = range.headers.get('content-range');
  const args = tag !== 'v0.1.0' ? [tag, address] : [address];
  execFileSync(process.execPath, [join(import.meta.dirname, 'playtest.mjs'), ...args], { cwd: root, stdio: 'inherit' });
} finally {
  if (proc && proc.exitCode === null && proc.pid) { proc.kill(); await exit; }
  if (blocker.listening) await new Promise(ok => blocker.close(ok));
}
await assert.rejects(() => fetch(address, { signal: AbortSignal.timeout(2000) }));
result.stopped = true;
writeFileSync(join(evidence, 'windows-zip.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
