import fs from 'node:fs';
import path from 'node:path';
import { resolveCase } from './io.mjs';

const INDEX = 'docs/INDEX.md';
const STATUS = 'docs/control/out/STATUS.md';
const PRIMARY = ['AGENTS.md', 'CLAUDE.md', 'README.md', INDEX, 'docs/control/README.md'];
const SECONDARY = ['docs/design/00_START_HERE.md', 'docs/design/PREFERENCES.md'];
const DOCS_BASELINE = new Set([
  'archive', 'control', 'design', 'evidence', 'handoff', 'planning', 'references',
  'research', 'roles', 'setup', 'specs', '__pycache__',
  'ART_GOAL_PROGRESS.md', 'build_story_brief.py', 'check_story_brief_cp15.mjs',
  'check_story_brief_integrity.py', 'CP09_VERIFICATION.md', 'CP10_VERIFICATION.md',
  'CP11_VERIFICATION.md', 'CP12_PLAN.md', 'CP12_VERIFICATION.md', 'CP13_VERIFICATION.md',
  'CP14_VERIFICATION.md', 'CP15_VERIFICATION.md', 'CP16_VERIFICATION.md',
  'CP17_VERIFICATION.md', 'CP18_VERIFICATION.md', 'CP19_VERIFICATION.md',
  'CP20_VERIFICATION.md', 'CP21_VERIFICATION.md', 'CP22_VERIFICATION.md',
  'CP24R2_VERIFICATION.md', 'CP24R3_VERIFICATION.md', 'CP24_VERIFICATION.md',
  'DEV_TEST_MENU_HANDOFF.md', 'GOAL_CP12_15_PROGRESS.md', 'GOAL_PROGRESS.md', 'INDEX.md',
  'INTAKE_AUDIT.md', 'INTEGRATED_HANDOFF.md', 'PHASE0_ENVIRONMENT_PLAN.md',
  'PHASE1_GIT_BASELINE.md', 'PHASE2_INITIAL_COMMIT_REVIEW.json', 'PHASE2_OPERATIONS.md',
  'PHASE2_RESULT.md', 'SUDOKU_HANDOFF.md',
]);
const REQUIRED_ROWS = ['게임 고정본', '배포판', '영상 대본', '게임용 영상', '소리', '진행 상태'];
const CHECKPOINT = /^cp(\d{2})-([a-z])(\d+)$/;
const SEMVER = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([\w-]+(?:\.[\w-]+)*))?(?:\+[\w-]+(?:\.[\w-]+)*)?$/;
const STORY_VERSION = /STORY_V(\d+)/i;
const SEVERITY = { PASS: 0, WARN: 1, FAIL: 2 };
const slash = s => s.replaceAll('\\', '/');
const stat = file => file && fs.statSync(file, { throwIfNoEntry: false });
const skipTarget = target => /^(?:https?:|mailto:|#|[a-z]:[\\/])|[*~<>{\s]/i.test(target);
const isLocal = relative => relative !== '..' && !relative.startsWith('../') && !path.isAbsolute(relative);

function entries(dir) {
  try { return fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)); }
  catch { return null; }
}

function markdownLines(text) {
  let section;
  return (text ?? '').split(/\r?\n/).map((line, index) => {
    const heading = line.match(/^ {0,3}#{1,2}\s+(.+)$/);
    if (heading) section = heading[1].trimEnd();
    return { line, number: index + 1, section };
  });
}

function codeSpans(line) {
  return [...line.matchAll(/(`+)([^`]+)\1(?!`)/g)].map(span => span[2]);
}

function sizeLimits(index, documents, locate, fail) {
  const cap = index.find(({ line, section }) => /^4\./.test(section ?? '') && /크기 상한:/.test(line));
  if (!cap) {
    fail(INDEX, 'size-limits-unreadable');
    return;
  }
  const rules = cap.line.split('크기 상한:')[1].trim().replace(/\.$/, '').split(/\s*,\s*/);
  for (const rule of rules) {
    const match = rule.match(/^(?:`([^`]+)`|(이 문서))\s+(\d+)KB$/);
    if (!match) {
      fail(INDEX, 'size-limit-invalid', { line: cap.number });
      continue;
    }
    const [, namedPath, , limit] = match;
    const file = namedPath ?? INDEX;
    // INDEX uses the basename of the design guide in its size limit.
    const byName = documents.filter(doc => path.posix.basename(doc) === file);
    const relative = !stat(locate(file)) && byName.length === 1 ? byName[0] : file;
    const info = stat(locate(relative));
    const maxBytes = Number(limit) * 1024;
    if (!info?.isFile()) fail(relative, 'size-file-unavailable', { line: cap.number });
    else if (info.size > maxBytes) fail(relative, 'size-limit-exceeded', { bytes: info.size, maxBytes });
  }
}

function pathReferences(line) {
  if (line.includes('가이드 저장소')) return [];
  const codes = codeSpans(line).filter(token => token.includes('/')).map(target => ({ target, base: '.' }));
  const prose = line.replace(/(`+)[^`]+\1(?!`)/g, '');
  const links = [...prose.matchAll(/\[[^\]]*\]\(\s*(<[^>]+>|[^\s)]+)(?:\s+["'][^"']*["'])?\s*\)/g)];
  const definition = prose.match(/^ {0,3}\[[^\]]+\]:\s*(<[^>]+>|\S+)/);
  if (definition) links.push(definition);
  return [...codes, ...links.map(link => ({ target: link[1], base: null }))];
}

function checkPaths(doc, lines, locate, report) {
  for (const { line, number } of lines) {
    const seen = new Set();
    for (const { target, base } of pathReferences(line)) {
      if (skipTarget(target)) continue;
      const bare = base === null ? target.split('#')[0] : target;
      const file = locate(bare, base ?? path.posix.dirname(doc));
      if (!stat(file) && !seen.has(target)) {
        report(doc, 'path-missing', { line: number, target });
        seen.add(target);
      }
    }
  }
}

function compareNumbers(a, b) {
  const left = BigInt(a), right = BigInt(b);
  return left < right ? -1 : left > right ? 1 : 0;
}

function compareCheckpoints(a, b) {
  return compareNumbers(a[1], b[1]) || a[2].localeCompare(b[2]) || compareNumbers(a[3], b[3]);
}

function semver(value) {
  const parts = value.match(SEMVER);
  if (!parts || !/^[0-9A-Za-z.+-]+$/.test(value)) return null;
  const pre = parts[4]?.split('.') ?? [];
  if (pre.some(s => /^0\d+$/.test(s))) return null;
  return { core: parts.slice(1, 4), pre };
}

function compareSemver(a, b) {
  const core = a.core.map((n, i) => compareNumbers(n, b.core[i])).find(n => n !== 0);
  if (core) return core;
  if (!a.pre.length || !b.pre.length) return b.pre.length - a.pre.length;
  for (const [i, part] of a.pre.entries()) {
    const other = b.pre[i];
    if (other === undefined) return 1;
    if (part === other) continue;
    const numeric = /^\d+$/.test(part), otherNumeric = /^\d+$/.test(other);
    if (numeric && otherNumeric) return compareNumbers(part, other);
    if (numeric !== otherNumeric) return numeric ? -1 : 1;
    return part < other ? -1 : 1;
  }
  return a.pre.length - b.pre.length;
}

function uploadPaths(workflow) {
  const paths = [];
  let uploadIndent = null;
  for (const line of (workflow ?? '').split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const indent = line.search(/\S/);
    if (uploadIndent !== null && (indent < uploadIndent || (indent === uploadIndent && /^\s*-/.test(line)))) {
      uploadIndent = null;
    }
    const uses = line.match(/^(\s*)(-\s+)?uses:\s*['"]?actions\/upload-pages-artifact@[^\s'"#]+/);
    if (uses) uploadIndent = uses[1].length;
    const input = line.match(/^\s+path:\s*(?:"([^"]+)"|'([^']+)'|([^\s#]+))\s*(?:#.*)?$/);
    if (uploadIndent !== null && input && indent > uploadIndent) paths.push(input[1] ?? input[2] ?? input[3]);
  }
  return paths;
}

function currentRows(index, fail) {
  const rows = new Map();
  const table = index.filter(({ section }) => section === '0. 현재 기준');
  if (!table.some(({ line }) => /^\s*\|\s*:?-{3,}/.test(line))) fail(INDEX, 'current-table-missing');
  for (const { line, number } of table) {
    const columns = line.match(/^\s*\|\s*([^|]+)\|([^|]*)\|/);
    if (!columns) continue;
    const name = columns[1].trim();
    if (!REQUIRED_ROWS.includes(name)) continue;
    const [value] = codeSpans(columns[2]);
    if (rows.has(name)) fail(INDEX, 'current-row-duplicate', { line: number, row: name });
    else if (value?.trim()) rows.set(name, value);
  }
  for (const row of REQUIRED_ROWS) if (!rows.has(row)) fail(INDEX, 'current-row-missing', { row });
  return rows;
}

function checkpointCurrent(id, read, json, locate, fail, warn) {
  const listing = 'game/checkpoints/index.json';
  const checkpoints = json(listing)?.checkpoints;
  const ids = Array.isArray(checkpoints) ? checkpoints.map(cp => typeof cp?.id === 'string' ? cp.id.match(CHECKPOINT) : null) : [];
  if (!ids.length || ids.some(parsed => !parsed)) fail(listing, 'checkpoint-index-invalid');
  else {
    const outOfOrder = ids.findIndex((parsed, i) => i > 0 && compareCheckpoints(ids[i - 1], parsed) <= 0);
    if (outOfOrder !== -1) fail(listing, 'checkpoint-index-not-newest-first', { before: ids[outOfOrder - 1][0], after: ids[outOfOrder][0] });
    if (ids[0][0] !== id) fail(listing, 'checkpoint-not-first', { expected: ids[0][0], actual: id });
  }
  const entry = 'game/checkpoints/' + id + '/index.html';
  if (!stat(locate(entry))?.isFile()) fail(entry, 'checkpoint-entry-missing');
  const server = 'game/server.mjs';
  const notice = read(server)?.match(/console\.(?:log|info)\s*\(\s*(?:`[^`]*`|"[^"]*"|'[^']*')/g) ?? [];
  if (!notice.some(line => line.includes('/checkpoints/' + id + '/'))) warn(server, 'server-notice-missing-checkpoint', { expected: id });
}

function releaseCurrent(version, read, locate, fail, warn) {
  const web = 'release/' + version + '/web';
  if (!stat(locate(web + '/index.html'))?.isFile()) fail(web + '/index.html', 'release-entry-missing');
  const releases = (entries(locate('release')) ?? []).filter(entry => entry.isDirectory())
    .map(entry => ({ tag: entry.name, version: semver(entry.name) })).filter(entry => entry.version);
  releases.sort((a, b) => compareSemver(b.version, a.version));
  const current = semver(version);
  if (!releases.length || compareSemver(releases[0].version, current) > 0) {
    fail('release/', 'release-not-highest', { expected: releases[0]?.tag ?? null, actual: version });
  }
  const workflow = '.github/workflows/pages.yml';
  const uploads = uploadPaths(read(workflow));
  if (!uploads.length || uploads.some(upload => upload !== web)) fail(workflow, 'pages-upload-path-mismatch', { expected: web, actual: uploads });
  const builder = 'tools/release/build.mjs';
  const table = read(builder)?.match(/\b(?:const|let|var)\s+releases\s*=\s*\{([^}]+)\}/)?.[1] ?? '';
  const tags = [...table.matchAll(/(?:^|,)\s*['"]([^'"]+)['"]\s*:/g)].map(match => match[1]);
  if (!tags.includes(version)) warn(builder, 'release-build-table-missing-version', { expected: version });
}

function storyCurrent(file, json, locate, fail) {
  if (!stat(locate(file))?.isFile()) {
    fail(INDEX, 'current-path-missing', { row: '영상 대본', target: file });
    return;
  }
  if (json(file)?.approvedByUser !== true) fail(file, 'story-not-approved');
  const current = path.posix.basename(slash(file)).match(/^XETOPIA_STORY_V(\d+)\.json$/);
  if (!current) return;
  const folder = path.posix.dirname(slash(file));
  for (const entry of entries(locate(folder)) ?? []) {
    const match = entry.name.match(/^XETOPIA_STORY_V(\d+)\.json$/);
    if (!entry.isFile() || !match || compareNumbers(match[1], current[1]) <= 0) continue;
    const candidate = path.posix.join(folder, entry.name);
    if (json(candidate)?.approvedByUser === true) fail(file, 'newer-approved-story', { target: candidate });
  }
}

function checkCurrent(rows, read, json, locate, fail, warn) {
  const checkpoint = rows.get('게임 고정본'), release = rows.get('배포판'), story = rows.get('영상 대본');
  if (checkpoint) {
    if (CHECKPOINT.test(checkpoint)) checkpointCurrent(checkpoint, read, json, locate, fail, warn);
    else fail(INDEX, 'current-value-invalid', { row: '게임 고정본' });
  }
  if (release) {
    if (semver(release)) releaseCurrent(release, read, locate, fail, warn);
    else fail(INDEX, 'current-value-invalid', { row: '배포판' });
  }
  if (story) storyCurrent(story, json, locate, fail);
  for (const row of ['게임용 영상', '소리', '진행 상태']) {
    const value = rows.get(row);
    if (!value) continue;
    const info = stat(locate(value));
    if (row === '게임용 영상') {
      if (!info?.isDirectory()) fail(INDEX, 'current-path-missing', { row, target: value });
      else {
        const music = path.posix.join(slash(value), 'music.json');
        if (!stat(locate(music))?.isFile()) fail(INDEX, 'current-music-missing', { row, target: music });
      }
    } else if (!info) fail(INDEX, 'current-path-missing', { row, target: value });
  }
}

function checkStale(doc, lines, rows, report) {
  if (doc.startsWith('docs/archive/')) return;
  const expected = [
    [/\bcp\d{2}-[a-z]\d+\b/gi, rows.get('게임 고정본')],
    [/\bv\d+\.\d+\.\d+\b/gi, rows.get('배포판')?.match(/^v\d+\.\d+\.\d+/)?.[0]],
    [/STORY_V\d+\b/gi, rows.get('영상 대본')?.match(STORY_VERSION)?.[0]],
  ];
  for (const { line, number, section } of lines) {
    if (doc === INDEX && /^3\./.test(section ?? '')) continue;
    const text = /^\s*\|/.test(line) ? line : line.replace(/“[^”]*”/g, '');
    if (!/현재|current/i.test(text)) continue;
    const seen = new Set();
    for (const [pattern, current] of expected) {
      if (!current) continue;
      for (const [token] of text.matchAll(pattern)) {
        const key = token.toLowerCase();
        if (key === current.toLowerCase() || seen.has(key)) continue;
        report(doc, 'stale-current-reference', { line: number, actual: token, expected: current });
        seen.add(key);
      }
    }
  }
}

export function checkDocs({ root, rd, reg }, expectedStatusDigest) {
  // Use case-insensitive lookup consistently with check/status, after checking
  // the normalized path so Markdown links cannot probe outside the root.
  function locate(target, base = '.') {
    const portable = slash(target);
    if (/^[a-z]:|^\/\//i.test(portable)) return null;
    const relative = portable.startsWith('/') ? path.posix.normalize(portable.slice(1)) : path.posix.join(base, portable);
    return isLocal(relative) ? resolveCase(root, relative) : null;
  }
  function readable(target) {
    const file = locate(target);
    if (!file) return null;
    try {
      const relative = slash(path.relative(fs.realpathSync(root), fs.realpathSync(file))).toLowerCase();
      if (isLocal(relative) && !relative.split('/').includes('.env') && !/^game\/minigames\/data(?:\/|$)/.test(relative)) return file;
    } catch {}
    return null;
  }
  const read = file => { const safe = readable(file); return safe ? rd.read(safe)?.toString('utf8') : null; };
  const json = file => { const safe = readable(file); return safe ? rd.json(safe) : null; };
  const checks = Array.from({ length: 7 }, (_, i) => ({ code: 'D0' + (i + 1), verdict: 'PASS', items: [] }));
  function reporter(id, severity) {
    const check = checks[id - 1];
    return (file, reason, details = {}) => {
      check.items.push({ severity, file, reason, ...details });
      if (SEVERITY[severity] > SEVERITY[check.verdict]) check.verdict = severity;
    };
  }

  const roleEntries = entries(locate('docs/roles'));
  const roles = (roleEntries ?? []).filter(e => e.isFile() && e.name.endsWith('.md')).map(e => 'docs/roles/' + e.name);
  const documents = [...PRIMARY, ...roles, ...SECONDARY];
  const lines = new Map(documents.map(doc => [doc, read(doc)]));
  const index = markdownLines(lines.get(INDEX));
  const failCurrent = reporter(3, 'FAIL');
  sizeLimits(index, documents, locate, reporter(1, 'FAIL'));
  const rows = currentRows(index, failCurrent);
  checkCurrent(rows, read, json, locate, failCurrent, reporter(3, 'WARN'));
  if (!roleEntries) reporter(2, 'FAIL')('docs/roles', 'roles-directory-unavailable');
  for (const [doc, text] of lines) {
    const severity = SECONDARY.includes(doc) ? 'WARN' : 'FAIL';
    const report = reporter(2, severity);
    if (text == null) report(doc, 'document-unavailable');
    else {
      const docLines = doc === INDEX ? index : markdownLines(text);
      checkPaths(doc, docLines, locate, report);
      checkStale(doc, docLines, rows, reporter(4, severity));
    }
  }

  const actual = read(STATUS)?.match(/^원본 목록 SHA-256:\s*([0-9a-f]{64})\s*$/mi)?.[1]?.toLowerCase() ?? null;
  if (actual !== expectedStatusDigest) reporter(5, 'WARN')(STATUS, 'status-digest-mismatch', { expected: expectedStatusDigest, actual });
  const top = entries(locate('docs'));
  if (!top) reporter(6, 'WARN')('docs/', 'docs-directory-unavailable');
  for (const { name } of top ?? []) {
    if (!DOCS_BASELINE.has(name)) reporter(6, 'WARN')('docs/' + name, 'docs-top-level-unlisted');
  }
  for (const issue of reg.issues) {
    if (['invalid-supersededBy', 'tasks-unavailable', 'invalid-json', 'not-regular-file'].includes(issue.reason)) {
      reporter(7, 'FAIL')(issue.file, issue.reason);
    }
  }

  const verdict = checks.reduce((worst, check) => SEVERITY[check.verdict] > SEVERITY[worst] ? check.verdict : worst, 'PASS');
  return { verdict, checks };
}
