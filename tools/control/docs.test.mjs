import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { HELP, runControl } from './cp.mjs';

const INDEX = 'docs/INDEX.md';
const STATUS = 'docs/control/out/STATUS.md';
const BASELINE = [
  '# 안내', '## 0. 현재 기준', '| 항목 | 현재 |', '| --- | --- |',
  '| 게임 고정본 | `cp24-r2` |', '| 배포판 | `v0.10.0` |',
  '| 영상 대본 | `docs/planning/XETOPIA_STORY_V6.json` |',
  '| 게임용 영상 | `game/media/film/s1/` |', '| 소리 | `docs/design/PREFERENCES.md` |',
  '| 진행 상태 | `docs/control/out/STATUS.md` |',
  '## 3. 과거 기록', '현재 cp06-r1과 v0.1.0 및 XETOPIA_STORY_V1.json',
  '## 4. 문서 관리', '크기 상한: `AGENTS.md` 1KB, 이 문서 5KB, `00_START_HERE.md` 8KB.',
].join('\n');
const replacement = id => ({ id, at: '2026-12-08', by: 'Master', note: '승인 근거' });

function fixture(t) {
  const temp = path.resolve(os.tmpdir());
  const root = fs.mkdtempSync(path.join(temp, 'xetopia-docs-check-'));
  t.after(() => {
    assert.ok(path.resolve(root).startsWith(temp + path.sep));
    fs.rmSync(root, { recursive: true, force: true });
  });

  const filename = file => path.join(root, file);
  const put = (file, data = '') => {
    const target = filename(file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, typeof data === 'string' ? data : JSON.stringify(data));
  };
  const read = file => fs.readFileSync(filename(file), 'utf8');
  function task(id, fields = {}) {
    put('docs/control/tasks/' + id + '.json', {
      schema: 1, id, title: id + ' 제목', next: id + ' 다음', area: 'env',
      owner: { role: 'engineering', session: 'fixture', sessionId: 'fixture', machine: 'fixture' },
      state: 'reviewed', approval: { required: false, status: 'none' },
      acceptance: {}, rev: 1, updated: '2026-12-08', log: [], ...fields,
    });
  }
  const logs = [];
  const run = (command = 'docs', extra = []) => runControl([command, '--root', root, ...extra], {
    providers: { env: () => ({}), processes: () => [], now: () => '2026-12-08T00:00:00Z' },
    log: line => logs.push(line),
  });

  for (const file of ['AGENTS.md', 'CLAUDE.md', 'README.md', 'docs/roles/design.md', 'docs/control/README.md',
    'docs/design/00_START_HERE.md', 'docs/design/PREFERENCES.md', 'game/checkpoints/cp24-r2/index.html',
    'game/media/film/s1/music.json', 'release/v0.10.0/web/index.html', 'release/v0.9.9/web/index.html',
    'release/v0.10.0-rc.3/web/index.html', 'records/runs.jsonl']) put(file);
  fs.mkdirSync(filename('.codex-runs'));
  put('docs/control/config.json', {
    repos: { main: '.' }, runsLog: 'records/runs.jsonl',
    dispatch: { skillDir: 'records', config: 'records/config.json' },
  });
  put('docs/control/run-resolutions.json', { entries: [] });
  put('records/config.json', {});
  put(INDEX, BASELINE);
  put('game/checkpoints/index.json', { checkpoints: [{ id: 'cp24-r2' }, { id: 'cp24-r1' }] });
  put('game/server.mjs', 'console.log(`Play at /checkpoints/cp24-r2/`);');
  put('.github/workflows/pages.yml', 'steps:\n  - uses: actions/upload-pages-artifact@v3\n    with:\n      path: "release/v0.10.0/web" # Pages\n  - uses: example/other@v1\n    with:\n      path: ignored/path\n');
  put('tools/release/build.mjs', "const releases = { 'v0.10.0': ['cp24-r2'] };");
  put('docs/planning/XETOPIA_STORY_V6.json', { approvedByUser: true });
  put('docs/planning/XETOPIA_STORY_V7.json', { approvedByUser: false });
  task('A-11', { supersededBy: replacement('I-09') });
  task('I-09');
  return { put, read, run, task, logs, filename };
}

const check = (run, id) => run.result.checks.find(entry => entry.code === id);

test('docs passes D01–D07, emits summaries, and writes only its report', async t => {
  const f = fixture(t);
  const rules = '한'.repeat(341) + '!';
  f.put('AGENTS.md', rules);
  f.put('docs/roles/design.md', [
    '[index](../INDEX.md#start)', '[game](../../game/checkpoints/cp24-r2/index.html "game")',
    '`docs/design/PREFERENCES.md` [read](#top) [mail](mailto:test@example.org) [site](https://example.org)',
    '`E:\\outside\\missing/file` `docs/*/missing.md` `docs/a~b/missing` `docs/<id>/missing` `docs/{id}/missing` `node missing/file`',
    '가이드 저장소 `another/missing.md` [skip](also-missing.md)',
    'CURRENT CP24-R2 v0.10.0 XETOPIA_STORY_V6.json', '현재는 “cp06-r1 v0.1.0 XETOPIA_STORY_V1.json”을 인용한다.',
  ].join('\r\n'));
  f.put('docs/archive/past.md', 'Current cp01-r1 v0.1.0 XETOPIA_STORY_V1.json');
  assert.equal((await f.run('status')).exitCode, 0);
  const previousStatus = f.read(STATUS);
  const result = await f.run();
  assert.equal(result.exitCode, 0);
  assert.deepEqual(result.result.checks.map(item => [item.code, item.verdict, item.items]), [
    ['D01', 'PASS', []], ['D02', 'PASS', []], ['D03', 'PASS', []], ['D04', 'PASS', []],
    ['D05', 'PASS', []], ['D06', 'PASS', []], ['D07', 'PASS', []],
  ]);
  assert.deepEqual(JSON.parse(f.read('docs/control/out/docs-check.json')), result.result);
  assert.equal(f.read(STATUS), previousStatus);
  assert.equal(f.read('AGENTS.md'), rules);
  assert.deepEqual(fs.readdirSync(f.filename('docs/control/out')).sort(), ['STATUS.md', 'docs-check.json']);
  assert.match(HELP, /cp\.mjs docs \[--root <dir>\]/);
  assert.ok(f.logs.includes('D07 PASS items=0'));
  assert.equal((await f.run('docs', ['extra'])).exitCode, 3);
  assert.equal((await f.run('docs', ['--root', f.filename('.')])).exitCode, 3);
  assert.equal((await runControl(['docs', '--root'], { log: () => {} })).exitCode, 3);
});

test('D01 counts bytes and rejects partial or missing limit lines', async t => {
  const f = fixture(t);
  f.put('AGENTS.md', '한'.repeat(342));
  let result = await f.run();
  assert.deepEqual(check(result, 'D01').items, [
    { severity: 'FAIL', file: 'AGENTS.md', reason: 'size-limit-exceeded', bytes: 1026, maxBytes: 1024 },
  ]);
  f.put(INDEX, BASELINE.replace('이 문서 5KB', '이 문서'));
  result = await f.run();
  assert.ok(check(result, 'D01').items.some(item => item.reason === 'size-limit-invalid'));
  f.put(INDEX, BASELINE.replace('## 4.', '## 5.'));
  result = await f.run();
  assert.equal(check(result, 'D01').items[0].reason, 'size-limits-unreadable');
});

test('D02 and D04 report file/line and distinguish group severity', async t => {
  const f = fixture(t);
  await f.run('status');
  f.put('docs/design/00_START_HERE.md', '[bad](missing.md)\nCurrent CP22-R2 and STORY_V4');
  let result = await f.run();
  assert.equal(result.exitCode, 1);
  assert.equal(check(result, 'D02').verdict, 'WARN');
  assert.equal(check(result, 'D04').verdict, 'WARN');
  f.put('docs/roles/design.md', '`docs/missing.md`\n현재 cp02-r1 and v0.2.0');
  result = await f.run();
  assert.equal(result.exitCode, 2);
  assert.ok(check(result, 'D02').items.some(item => item.file === 'docs/roles/design.md' && item.line === 1 && item.target === 'docs/missing.md'));
  assert.deepEqual(check(result, 'D04').items.map(({ severity, actual, expected, line }) => [severity, actual, expected, line]), [
    ['FAIL', 'cp02-r1', 'cp24-r2', 2], ['FAIL', 'v0.2.0', 'v0.10.0', 2],
    ['WARN', 'CP22-R2', 'cp24-r2', 2], ['WARN', 'STORY_V4', 'STORY_V6', 2],
  ]);
  assert.ok(f.logs.includes('D02 FAIL items=2'));
  assert.ok(f.logs.some(line => line.includes('"target":"docs/missing.md"')));
});

test('D03 cross-checks current pointers against each source', async t => {
  const f = fixture(t);
  await f.run('status');
  f.put(INDEX, BASELINE.replace('cp24-r2', 'cp23-r1').replace('film/s1/', 'film/empty/').replace('docs/design/PREFERENCES.md', 'docs/design/missing.md'));
  fs.mkdirSync(f.filename('game/media/film/empty'));
  f.put('game/checkpoints/index.json', { checkpoints: [{ id: 'cp24-r1' }, { id: 'cp24-r2' }] });
  f.put('.github/workflows/pages.yml', 'steps:\n  - uses: actions/upload-pages-artifact@v3\n    with:\n      path: wrong\n  - uses: example/other@v1\n    with:\n      path: release/v0.10.0/web');
  f.put('tools/release/build.mjs', "const releases = {'v0.9.9': []};\nconst unrelated = {'v0.10.0': []};");
  fs.mkdirSync(f.filename('release/v0.11.0'));
  fs.unlinkSync(f.filename('release/v0.10.0/web/index.html'));
  f.put('docs/planning/XETOPIA_STORY_V6.json', { approvedByUser: 'true' });
  f.put('docs/planning/XETOPIA_STORY_V10.json', { approvedByUser: true });
  const result = await f.run();
  assert.equal(check(result, 'D03').verdict, 'FAIL');
  assert.deepEqual(check(result, 'D03').items.map(item => item.severity + ' ' + item.reason), [
    'FAIL checkpoint-index-not-newest-first', 'FAIL checkpoint-not-first', 'FAIL checkpoint-entry-missing',
    'WARN server-notice-missing-checkpoint', 'FAIL release-entry-missing', 'FAIL release-not-highest',
    'FAIL pages-upload-path-mismatch', 'WARN release-build-table-missing-version',
    'FAIL story-not-approved', 'FAIL newer-approved-story', 'FAIL current-music-missing', 'FAIL current-path-missing',
  ]);
  f.put(INDEX, BASELINE.replace('## 0. 현재 기준', '## 0. 예전 기준'));
  const absent = check(await f.run(), 'D03');
  assert.equal(absent.items[0].reason, 'current-table-missing');
  assert.equal(absent.items.filter(item => item.reason === 'current-row-missing').length, 6);
});

test('D05 warns on stale/missing STATUS without regenerating it, and D06 flags new entries', async t => {
  const f = fixture(t);
  let result = await f.run();
  assert.equal(check(result, 'D05').items[0].actual, null);
  assert.ok(!fs.existsSync(f.filename(STATUS)));
  await f.run('status');
  const status = f.read(STATUS);
  f.task('E-11');
  f.put('docs/ad-hoc.md');
  fs.mkdirSync(f.filename('docs/ad-hoc'));
  result = await f.run();
  assert.equal(result.exitCode, 1);
  const [digest] = check(result, 'D05').items;
  assert.equal(digest.severity, 'WARN');
  assert.match(digest.actual, /^[0-9a-f]{64}$/);
  assert.notEqual(digest.expected, digest.actual);
  assert.deepEqual(check(result, 'D06').items.map(item => [item.severity, item.file]).sort(), [['WARN', 'docs/ad-hoc'], ['WARN', 'docs/ad-hoc.md']]);
  assert.equal(f.read(STATUS), status);
  await f.run('status');
  assert.equal(check(await f.run(), 'D05').verdict, 'PASS');
});

test('D07 checks shape, targets, quotes and cycles and shares warnings with STATUS', async t => {
  const f = fixture(t);
  f.task('E-01', { supersededBy: replacement('E-02') });
  f.task('E-02', { supersededBy: replacement('E-01') });
  f.task('E-03', { supersededBy: replacement('E-03') });
  f.task('E-04', { supersededBy: replacement('E-99') });
  f.task('E-05', { supersededBy: { ...replacement('user-decision'), quote: ' ' } });
  f.task('E-06', { supersededBy: { ...replacement('I-09'), note: ' ' } });
  f.task('E-07', { supersededBy: { ...replacement('I-09'), by: 4 } });
  f.task('E-08', { supersededBy: { ...replacement('I-09'), at: '' } });
  f.task('E-09', { supersededBy: null });
  f.task('E-10', { supersededBy: { ...replacement('user-decision'), quote: '전부 진행' } });
  const result = await f.run('status');
  assert.equal(result.exitCode, 1);
  const status = f.read(STATUS);
  const items = check(await f.run(), 'D07').items;
  assert.equal(items.length, 9);
  for (const [index, item] of items.entries()) {
    assert.equal(item.file, 'docs/control/tasks/E-0' + (index + 1) + '.json');
    assert.equal(item.reason, 'invalid-supersededBy');
    assert.ok(status.includes(item.file + ': invalid-supersededBy'));
  }
});

test('STATUS shows reviewed tasks awaiting confirmation and compresses superseded rows', async t => {
  const f = fixture(t);
  f.task('E-11', { state: 'done' });
  f.task('E-12', { state: 'running' });
  f.task('E-13', { supersededBy: { ...replacement('user-decision'), quote: '전부 진행' } });
  await f.run('status');
  let status = f.read(STATUS);
  assert.match(status, /## 사용자 확인 대기\n- I-09: I-09 제목 — I-09 다음\n\n## 작업/);
  assert.match(status, /대체됨 2개: A-11→I-09, E-13→user-decision/);
  assert.doesNotMatch(status, /\| (?:A-11|E-13) \|/);
  assert.match(status, /완료\/취소: E-11:done/);
  assert.match(status, /\| E-12 \| running \|/);
  for (let i = 20; i < 50; i++) f.task('E-' + i, { supersededBy: replacement('I-09') });
  await f.run('status');
  status = f.read(STATUS);
  assert.match(status, /대체됨 32개: A-11→I-09, .+ \(\+17 more\)/);
  assert.ok(Buffer.byteLength(status) <= 8192);
});
