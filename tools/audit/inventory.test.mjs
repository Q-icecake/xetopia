import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, utimes, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { collectInventory, consoleSummary, writeInventory } from './inventory.mjs';
import { relativeWithin } from './metadata.mjs';

const here = fileURLToPath(new URL('./', import.meta.url));
const mtime = '2026-11-20T00:00:00.000Z';
const fakeHash = 'a'.repeat(64);
const row = (repo, file, size, attrs = 0) => [repo, 'file', file, size, mtime, attrs];
const metadataFor = (rows) => async (_repos, emit) => rows.forEach(emit);
const sampleOptions = { main: path.join(here, 'main-fixture'), guide: path.join(here, 'guide-fixture'), out: here };

async function fixture(t) {
  const dir = await mkdtemp(path.join(here, '.fixture-'));
  t.after(async () => {
    assert.match(relativeWithin(here, dir), /^\.fixture-[^/]+$/);
    await rm(dir, { recursive: true, force: true });
  });
  const options = { main: path.join(dir, 'main'), guide: path.join(dir, 'guide'), out: path.join(dir, 'main', 'output') };
  await mkdir(options.out, { recursive: true });
  await mkdir(options.guide);
  return { dir, ...options };
}

async function put(root, file, contents) {
  const full = path.join(root, file);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, contents);
}

test('real metadata and content produce totals, depth, extensions, line counts and tags', async (t) => {
  const options = await fixture(t);
  const sources = [
    ['game/world/src/한글.TS', 'a\r\nb\rc\nd'],
    ['video/public/audio/a.txt', Buffer.from('\ufeff가\r\n나\n', 'utf16le')],
    ['dist/cache/c.dat', 'cache'],
    ['README', 'plain'],
    ['empty.md', ''],
  ];
  await mkdir(path.join(options.main, 'game/empty'), { recursive: true });
  for (const [name, contents] of sources) await put(options.main, name, contents);
  await utimes(path.join(options.main, sources[0][0]), 1_700_000_000, 1_700_000_000.00175);
  await put(options.out, 'prior.json', 'excluded');
  await put(options.guide, 'source/app.js', 'start()\n');
  await put(options.guide, 'archive/a.bin', 'a');
  const result = await collectInventory({ ...options, main: options.main + path.sep });
  const { main, guide } = result.repositories;
  assert.deepEqual(main.totals, { files: 5, directories: 9, bytes: 30 });
  assert.deepEqual(main.byDirectory.game, { files: 1, bytes: 8 });
  assert.deepEqual(main.byDirectory['game/empty'], { files: 0, bytes: 0 });
  assert.deepEqual(main.byDirectory['video/public'], { files: 1, bytes: 12 });
  assert.equal(main.byDirectory['game/world/src'], undefined);
  assert.deepEqual(main.byExtension['.ts'], { files: 1, bytes: 8 });
  assert.deepEqual(main.byExtension[''], { files: 1, bytes: 5 });
  assert.equal(main.lines.byExtension['.ts'].lines, 4);
  assert.equal(main.lines.byExtension['.txt'].lines, 2);
  assert.equal(main.lines.byExtension['.txt'].estimatedTokens, 4);
  assert.equal(main.lines.byExtension['.md'].lines, 0);
  assert.deepEqual(main.regenerable.files, 1);
  assert.deepEqual(main.regenerable.bytes, 5);
  assert.deepEqual(main.regenerable.ratio, 5 / 30);
  assert.deepEqual(main.excluded.byReason, { 'audit-output': 1 });
  assert.equal(main.access.count, 0);
  assert.equal(main.metadataStatus, 'available');
  assert.deepEqual(guide.totals, { files: 2, directories: 2, bytes: 9 });
  assert.deepEqual(result.files.find((file) => file.path.endsWith('a.txt')).tags, ['video-source', 'audio']);
  assert.deepEqual(result.files.find((file) => file.path === 'README').tags, ['untagged']);
  assert.deepEqual(result.files.find((file) => file.path.endsWith('app.js')).tags, ['source']);
  assert.deepEqual(result.files.find((file) => file.path.endsWith('a.bin')).tags, ['archive']);
});

test('largest 30 and other results are independent of metadata traversal order', async () => {
  const rows = Array.from({ length: 35 }, (_, index) => row('main', `${String(index).padStart(2, '0')}.bin`, index < 2 ? 0 : index));
  rows.push(row('main', 'a.bin', 34), row('main', 'z.bin', 34));
  const forward = await collectInventory(sampleOptions, { metadata: metadataFor(rows) });
  const backward = await collectInventory(sampleOptions, { metadata: metadataFor([...rows].reverse()) });
  assert.deepEqual(forward, backward);
  const top = forward.repositories.main.largestFiles;
  assert.equal(top.length, 30);
  assert.deepEqual(top.slice(0, 4).map((file) => file.path), ['34.bin', 'a.bin', 'z.bin', '33.bin']);
});

test('Git uses NUL lists and records rename status without retaining raw output', async () => {
  const rows = [
    ['main', 'directory', '.git'],
    row('main', '한글\ntracked.bin', 2), row('main', 'new.bin', 2), row('main', 'ignored.bin', 2),
    row('main', '.git/index', 8),
  ];
  const commands = [];
  const stdout = [
    `${'a'.repeat(40)}\n`, '한글\ntracked.bin\0한글\ntracked.bin\0', 'new.bin\0', 'ignored.bin\0',
    'R  한글\ntracked.bin\0old.bin\0?? new.bin\0',
    'count: 0\nsize: 0 bytes\nin-pack: 2\npacks: 1\nsize-pack: 1.25 MiB\nprune-packable: 0\ngarbage: 0\nsize-garbage: 0 bytes\nalternate: C:/private\n',
  ];
  const result = await collectInventory(sampleOptions, {
    metadata: metadataFor(rows),
    git: (_root, args) => ({ status: 0, stdout: stdout[commands.push(args) - 1] }),
  });
  assert.deepEqual(commands, [
    ['rev-parse', '--verify', 'HEAD'], ['ls-files', '-z'], ['ls-files', '-o', '--exclude-standard', '-z'],
    ['ls-files', '-o', '-i', '--exclude-standard', '-z'], ['status', '--porcelain=v1', '-z'], ['count-objects', '-vH'],
  ]);
  const { git } = result.repositories.main;
  assert.equal(git.status, 'available');
  assert.equal(git.head, 'a'.repeat(40));
  assert.equal(git.tracked, 1);
  assert.deepEqual(git.changes, { total: 2, byCode: { 'R ': 1, '??': 1 } });
  assert.equal(git.objects['size-pack'], '1.25 MiB');
  assert.doesNotMatch(JSON.stringify(git), /private/);
  assert.deepEqual(result.files.map(({ git: status }) => status), ['ignored', 'ignored', 'untracked', 'tracked']);
});

test('unavailable Git records only the reason and leaves file classifications unavailable', async () => {
  const result = await collectInventory(sampleOptions, {
    metadata: metadataFor([['main', 'directory', '.git'], row('main', 'a.bin', 2)]),
    git: () => ({ status: 128, stderr: 'fatal: detected dubious ownership in repository with private account' }),
  });
  assert.deepEqual(result.repositories.main.git, { status: 'unavailable', reason: 'dubious-ownership' });
  assert.equal(result.files[0].git, 'unavailable');
  assert.doesNotMatch(JSON.stringify(result), /private/);
});

test('all three cloud-only attribute bits exclude all content reads, even with Pinned set', async () => {
  const rows = [
    ['main', 'directory', '.git'],
    row('main', 'offline.txt', 1_000_000, 0x1000),
    row('main', 'recall-open.txt', 1_000_000, 0x40000),
    row('main', 'recall-data.txt', 1_000_000, 0x400000 | 0x80000),
    row('main', 'pinned.bin', 1, 0x80000),
    row('main', 'local.bin', 2),
  ];
  const calls = { hash: 0, read: 0, git: 0 };
  const result = await collectInventory(sampleOptions, {
    metadata: metadataFor(rows), hash: () => { calls.hash += 1; }, read: () => { calls.read += 1; },
    git: () => { calls.git += 1; },
  });
  const { main } = result.repositories;
  assert.deepEqual(calls, { hash: 0, read: 0, git: 0 });
  assert.deepEqual(main.storage.cloudOnly, { files: 3, bytes: 3_000_000 });
  assert.deepEqual(main.storage.pinned, { files: 1, bytes: 1 });
  assert.deepEqual(main.storage.ordinary, { files: 1, bytes: 2 });
  assert.equal(main.storage.estimatedLocalBytes, 3);
  assert.equal(main.lines.byExtension['.txt'].skipped.cloudOnly, 3);
  assert.deepEqual(main.duplicates.unhashed.map((file) => file.reason), Array(3).fill('cloud-only'));
  assert.equal(main.excluded.byReason['cloud-only-file'], 3);
  assert.equal(main.git.reason, 'cloud-placeholder-safety');
});

test('access denial records unique relative paths and sanitized error kinds', async () => {
  const rows = [
    ['main', 'access', 'private-dir', 'access-denied'],
    row('main', 'locked.md', 1_000_000), row('main', 'a.bin', 1_000_000),
    row('main', 'large.txt', 2_000_001),
  ];
  const deny = () => { throw Object.assign(new Error('private absolute path'), { code: 'EACCES' }); };
  const result = await collectInventory(sampleOptions, {
    metadata: metadataFor(rows), hash: (_path, file) => file.path === 'locked.md' ? deny() : fakeHash,
    read: deny,
  });
  const { main } = result.repositories;
  assert.deepEqual(main.access, {
    count: 2, byReason: { 'access-denied': 2 }, entries: [
      { path: 'locked.md', stage: 'lines', reason: 'access-denied' },
      { path: 'locked.md', stage: 'sha256', reason: 'access-denied' },
      { path: 'private-dir', stage: 'metadata', reason: 'access-denied' },
    ],
  });
  assert.equal(main.lines.byExtension['.txt'].skipped.overSize, 1);
  assert.equal(main.lines.byExtension['.md'].skipped.readError, 1);
  assert.doesNotMatch(JSON.stringify(result), /private absolute path/);
});

test('the hash budget spans both repositories and accounts for attempts', async () => {
  const rows = ['main', 'guide'].flatMap((repo) => ['a.bin', 'b.bin'].map((file) => row(repo, file, 1_000_000)));
  const opened = [];
  const result = await collectInventory(sampleOptions, {
    metadata: metadataFor(rows), hashLimit: 2_500_000,
    hash: (_absolute, file) => { opened.push(`${file.repo}/${file.path}`); return fakeHash; },
  });
  assert.deepEqual(opened, ['guide/a.bin', 'guide/b.bin']);
  assert.equal(result.hashBudget.reservedBytes, 2_000_000);
  assert.equal(result.hashBudget.hashedFiles, 2);
  assert.equal(result.hashBudget.unhashedFiles, 2);
  assert.deepEqual(result.repositories.main.duplicates.unhashed.map((file) => file.reason), Array(2).fill('hash-budget'));
  assert.equal(result.repositories.guide.duplicates.matchingGroups.length, 1);
});

test('same size different contents stay separate, including cross-checkpoint counts below 1 MB', async (t) => {
  const options = await fixture(t);
  const bytes = Buffer.alloc(1_000_000, 0x61);
  await put(options.main, 'large-a.bin', bytes);
  await put(options.main, 'large-b.bin', bytes);
  await put(options.main, 'large-different.bin', Buffer.alloc(bytes.length, 0x62));
  await put(options.main, 'game/checkpoints/a/f.bin', 'same');
  await put(options.main, 'game/checkpoints/b/f.bin', 'same');
  await put(options.main, 'game/checkpoints/b/different.bin', 'test');
  await mkdir(path.join(options.main, 'game/checkpoints/empty'));
  const result = await collectInventory(options);
  const { duplicates, checkpoints, access } = result.repositories.main;
  assert.equal(access.count, 0);
  assert.equal(duplicates.sameSizeCandidateFiles, 3);
  assert.equal(duplicates.matchingGroups.length, 1);
  assert.deepEqual(duplicates.matchingGroups[0].files.map(({ path: file }) => file), ['large-a.bin', 'large-b.bin']);
  assert.ok(result.files.find((file) => file.path === 'large-different.bin').sha256);
  assert.equal(checkpoints.matchingFilesAcrossCheckpoints, 2);
  assert.equal(checkpoints.matchingGroupsAcrossCheckpoints, 1);
  assert.deepEqual(checkpoints.byId.b, { files: 2, bytes: 8, matchingFilesAcrossCheckpoints: 1 });
  assert.deepEqual(checkpoints.byId.empty, { files: 0, bytes: 0, matchingFilesAcrossCheckpoints: 0 });
});

test('the native scanner does not traverse a junction or symbolic link', async (t) => {
  const options = await fixture(t);
  await put(options.dir, 'outside/hidden.txt', 'do not read');
  await symlink(path.join(options.dir, 'outside'), path.join(options.main, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
  const result = await collectInventory(options);
  assert.equal(result.repositories.main.totals.files, 0);
  assert.equal(result.repositories.main.totals.directories, 0);
  assert.deepEqual(result.repositories.main.excluded.entries.find((entry) => entry.path === 'linked'),
    { path: 'linked', scope: 'tree', reason: 'link' });
});

test('both outputs stage before replacement and a staging failure leaves both old outputs intact', async (t) => {
  const { out } = await fixture(t);
  const detail = path.join(out, 'inventory-files.ndjson');
  const summary = path.join(out, 'inventory.json');
  await writeFile(detail, 'old detail');
  await writeFile(summary, 'old summary');
  const files = {
    *[Symbol.iterator]() {
      assert.equal(readFileSync(detail, 'utf8'), 'old detail');
      assert.equal(readFileSync(summary, 'utf8'), 'old summary');
      yield { repo: 'main', path: '한글.txt' };
    },
  };
  await writeInventory(out, { test: true, durationMs: 8 }, files);
  const oldDetail = await readFile(detail, 'utf8');
  const oldSummary = await readFile(summary, 'utf8');
  assert.deepEqual(JSON.parse(oldDetail), { repo: 'main', path: '한글.txt' });
  assert.deepEqual(JSON.parse(oldSummary), { test: true, durationMs: 8 });
  await assert.rejects(writeInventory(out, { unserializable: 1n }, [{ path: 'replacement' }]), /BigInt/);
  assert.equal(await readFile(detail, 'utf8'), oldDetail);
  assert.equal(await readFile(summary, 'utf8'), oldSummary);
  assert.deepEqual((await readdir(out)).sort(), ['inventory-files.ndjson', 'inventory.json']);
});

test('override paths work through the CLI and the console is ASCII even for Korean paths', async (t) => {
  const options = await fixture(t);
  await put(options.main, '가이드/한글.md', '# 제목\n');
  const result = spawnSync(process.execPath, [path.join(here, 'inventory.mjs'),
    '--main', options.main, '--guide', options.guide, '--out', options.out], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /^[\x20-\x7e\r\n]+$/);
  const summary = JSON.parse(await readFile(path.join(options.out, 'inventory.json'), 'utf8'));
  assert.match(summary.generatedAt, /[+-]\d{2}:\d{2}$/);
  assert.equal(summary.repositories.main.lines.byExtension['.md'].lines, 1);
  assert.equal(consoleSummary(summary), result.stdout.trimEnd());
  const file = JSON.parse(await readFile(path.join(options.out, 'inventory-files.ndjson'), 'utf8'));
  assert.equal(file.path, '가이드/한글.md');
  assert.deepEqual(Object.keys(file), ['repo', 'path', 'size', 'mtime', 'ext', 'attrs', 'git', 'tags']);
});
