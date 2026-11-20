import { createHash } from 'node:crypto';
import { constants, createWriteStream } from 'node:fs';
import { lstat, mkdir, mkdtemp, open, readFile, rename, rmdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { measureGit } from './git-inventory.mjs';
import { describeAttributes, errorKind, relativeWithin, scanMetadata, statMtime } from './metadata.mjs';

const TOOL_VERSION = '1.0.0';
const MIN_DUPLICATE_BYTES = 1_000_000;
const MAX_TEXT_BYTES = 2_000_000;
const MAX_HASH_BYTES = 5_000_000_000;
const TOP_LIMIT = 30;
const ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const TEXT_EXTENSIONS = ['.ts', '.tsx', '.js', '.mjs', '.cjs', '.css', '.html', '.py', '.ps1', '.md', '.json', '.txt'];
const REGENERABLE_TAGS = new Set(['node_modules', 'build', 'cache', 'temp', 'video-render', 'test-evidence']);
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byPath = (a, b) => compare(a.path, b.path);
const sizeTotals = () => ({ files: 0, bytes: 0 });

function addSize(totals, size) {
  totals.files += 1;
  totals.bytes += size;
}

function mapSize(map, key, size) {
  if (!map.has(key)) map.set(key, sizeTotals());
  addSize(map.get(key), size);
}

function globPattern(glob) {
  const source = glob.split(/(\*\*\/|\*\*|\*|\?)/).map((segment) => {
    switch (segment) {
      case '**/': return '(?:[^/]+/)*';
      case '**': return '.*';
      case '*': return '[^/]*';
      case '?': return '[^/]';
      default: return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
  }).join('');
  return new RegExp(`^(?:${source})$`, 'is');
}

function makeTagger(rules) {
  const compiled = rules.map(({ tag, globs, guideGlobs = [] }) => ({
    tag, common: globs.map(globPattern), guide: guideGlobs.map(globPattern),
  }));
  return (repo, file) => {
    const tags = compiled.filter(({ common, guide }) => common.some((glob) => glob.test(file))
      || (repo === 'guide' && guide.some((glob) => glob.test(file)))).map(({ tag }) => tag);
    return tags.length ? tags : ['untagged'];
  };
}

function timestampWithZone(date) {
  const offset = -date.getTimezoneOffset();
  const hours = String(Math.trunc(Math.abs(offset) / 60)).padStart(2, '0');
  const minutes = String(Math.abs(offset) % 60).padStart(2, '0');
  const local = new Date(date.getTime() + offset * 60_000).toISOString().slice(0, -1);
  return `${local}${offset < 0 ? '-' : '+'}${hours}:${minutes}`;
}

function createRepository(id, root, out) {
  return { id, root: path.resolve(root), output: relativeWithin(root, out), files: [], directories: new Set(), access: [], excluded: [] };
}

function recordMetadata(repo, [, kind, file, value, mtime, raw], tagger) {
  switch (kind) {
    case 'directory': repo.directories.add(file); break;
    case 'access': repo.access.push({ path: file, stage: 'metadata', reason: value }); break;
    case 'excluded': repo.excluded.push({ path: file, scope: 'tree', reason: value }); break;
    case 'file': {
      const attrs = describeAttributes(raw);
      if (attrs.cloudOnly) repo.excluded.push({ path: file, scope: 'contents', reason: 'cloud-only-file' });
      repo.files.push({
        repo: repo.id, path: file, size: value, mtime: new Date(mtime).toISOString(),
        ext: path.posix.extname(file).toLowerCase(), attrs, git: 'unavailable', tags: tagger(repo.id, file),
      });
      break;
    }
    default: throw new Error('unexpected metadata record');
  }
}

function changedFile() {
  return Object.assign(new Error('file changed during audit'), { code: 'AUDIT_CHANGED' });
}

function verifyFile(stat, file) {
  if (!stat.isFile() || stat.size !== BigInt(file.size) || statMtime(stat) !== file.mtime) throw changedFile();
}

function verifyUnchanged(before, after) {
  if (before.dev !== after.dev || before.ino !== after.ino || before.size !== after.size || before.mtimeNs !== after.mtimeNs) {
    throw changedFile();
  }
}

async function readLocalFile(absolute, file, consume) {
  const before = await lstat(absolute, { bigint: true });
  verifyFile(before, file);
  const fileHandle = await open(absolute, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    verifyUnchanged(before, await fileHandle.stat({ bigint: true }));
    const value = await consume(fileHandle);
    verifyUnchanged(before, await fileHandle.stat({ bigint: true }));
    return value;
  } finally {
    await fileHandle.close();
  }
}

function hashFile(absolute, file) {
  return readLocalFile(absolute, file, async (handle) => {
    const hash = createHash('sha256');
    if (file.size) {
      for await (const chunk of handle.createReadStream({ start: 0, end: file.size - 1, autoClose: false })) {
        hash.update(chunk);
      }
    }
    return hash.digest('hex');
  });
}

function readText(absolute, file) {
  return readLocalFile(absolute, file, async (handle) => {
    const buffer = Buffer.alloc(file.size);
    let position = 0;
    while (position < buffer.length) {
      const { bytesRead } = await handle.read(buffer, position, buffer.length - position, position);
      if (!bytesRead) throw changedFile();
      position += bytesRead;
    }
    return buffer;
  });
}

function lineCount(bytes) {
  const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le'
    : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8';
  const contents = new TextDecoder(encoding).decode(bytes);
  let lines = 0;
  let previous = '';
  for (let at = 0; at < contents.length; at += 1) {
    const char = contents[at];
    if (char === '\r' || (char === '\n' && previous !== '\r')) lines += 1;
    previous = char;
  }
  if (previous && previous !== '\r' && previous !== '\n') lines += 1;
  return lines;
}

async function measureLines(repo, read) {
  const results = Object.fromEntries(TEXT_EXTENSIONS.map((ext) => [ext, {
    ...sizeTotals(), measuredFiles: 0, measuredBytes: 0, lines: 0,
    skipped: { cloudOnly: 0, overSize: 0, readError: 0 },
  }]));
  for (const file of repo.files) {
    const result = results[file.ext];
    if (!result) continue;
    addSize(result, file.size);
    if (file.attrs.cloudOnly) {
      result.skipped.cloudOnly += 1;
    } else if (file.size > MAX_TEXT_BYTES) {
      result.skipped.overSize += 1;
    } else {
      try {
        result.lines += lineCount(await read(path.join(repo.root, file.path), file));
        result.measuredFiles += 1;
        result.measuredBytes += file.size;
      } catch (error) {
        result.skipped.readError += 1;
        repo.access.push({ path: file.path, stage: 'lines', reason: errorKind(error) });
      }
    }
  }
  for (const result of Object.values(results)) result.estimatedTokens = result.bytes / 3;
  return { maxFileBytes: MAX_TEXT_BYTES, tokenEstimate: '추정 (전체 해당 확장자 바이트 ÷ 3)', byExtension: results };
}

function groupBy(items, keyOf) {
  const groups = new Map();
  for (const item of items) {
    const key = keyOf(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups;
}

const checkpointId = (file) => /^game\/checkpoints\/([^/]+)\//i.exec(file)?.[1];
const spansCheckpoints = (files) => new Set(files.map(({ path: file }) => checkpointId(file))).size > 1;

function sizeGroups(repo) {
  const checkpoints = repo.files.filter((file) => checkpointId(file.path));
  const checkpointGroups = [...groupBy(checkpoints, (file) => file.size).values()].filter(spansCheckpoints);
  const sizes = groupBy(repo.files.filter((file) => file.size >= MIN_DUPLICATE_BYTES), (file) => file.size);
  const duplicateGroups = [...sizes.values()].filter((files) => files.length > 1);
  return { duplicateGroups, checkpointGroups };
}

async function measureHashes(repos, groups, hash, limitBytes) {
  const candidates = repos.flatMap((repo) => {
    const { duplicateGroups, checkpointGroups } = groups.get(repo.id);
    return [...new Set([...duplicateGroups.flat(), ...checkpointGroups.flat()])].map((file) => ({ repo, file }));
  }).sort((a, b) => a.file.size - b.file.size || compare(a.repo.id, b.repo.id) || byPath(a.file, b.file));
  const skipped = new Map();
  let attemptedFiles = 0;
  let reservedBytes = 0;
  let hashedBytes = 0;
  for (const { repo, file } of candidates) {
    if (file.attrs.cloudOnly) {
      skipped.set(file, 'cloud-only');
    } else if (reservedBytes + file.size > limitBytes) {
      skipped.set(file, 'hash-budget');
    } else {
      attemptedFiles += 1;
      reservedBytes += file.size;
      try {
        file.sha256 = await hash(path.join(repo.root, file.path), file);
        hashedBytes += file.size;
      } catch (error) {
        const reason = errorKind(error);
        skipped.set(file, reason);
        repo.access.push({ path: file.path, stage: 'sha256', reason });
      }
    }
  }
  return {
    skipped,
    summary: {
      limitBytes, candidateFiles: candidates.length, attemptedFiles, reservedBytes, hashedBytes,
      hashedFiles: candidates.length - skipped.size, unhashedFiles: skipped.size,
      order: 'size, repository ID, relative path (ascending)',
    },
  };
}

function digestGroups(groups, minGroup) {
  return groups.flatMap((sameSize) => [...groupBy(sameSize.filter((file) => file.sha256), (file) => file.sha256)]
    .filter(([, files]) => minGroup(files)).map(([sha256, files]) => ({
      size: files[0].size, sha256, files: files.map(({ path, tags, git }) => ({ path, tags, git })),
    }))).sort((a, b) => b.size - a.size || compare(a.sha256, b.sha256));
}

function unhashedFiles(groups, skipped) {
  return groups.flat().filter((file) => skipped.has(file)).sort(byPath)
    .map((file) => ({ path: file.path, size: file.size, tags: file.tags, git: file.git, reason: skipped.get(file) }));
}

function summarizeCheckpoints(repo, groups, skipped) {
  const totals = new Map();
  for (const dir of repo.directories) {
    const checkpoint = /^game\/checkpoints\/([^/]+)$/i.exec(dir)?.[1];
    if (checkpoint) totals.set(checkpoint, sizeTotals());
  }
  for (const file of repo.files) {
    const checkpoint = checkpointId(file.path);
    if (checkpoint) mapSize(totals, checkpoint, file.size);
  }
  const matches = digestGroups(groups, spansCheckpoints);
  const counts = groupBy(matches.flatMap((group) => group.files), (file) => checkpointId(file.path));
  return {
    note: '독립 체크포인트 사이의 일치 수치이며 중복 제거 대상을 의미하지 않는다.',
    byId: Object.fromEntries([...totals].sort(([a], [b]) => compare(a, b)).map(([id, totals]) => [id, {
      ...totals, matchingFilesAcrossCheckpoints: counts.get(id)?.length ?? 0,
    }])),
    sameSizeCandidateFiles: groups.reduce((sum, files) => sum + files.length, 0),
    matchingFilesAcrossCheckpoints: matches.reduce((sum, group) => sum + group.files.length, 0),
    matchingGroupsAcrossCheckpoints: matches.length,
    unhashed: unhashedFiles(groups, skipped),
  };
}

function summarizePaths(entries) {
  const byReason = {};
  for (const entry of entries) (byReason[entry.reason] ??= new Set()).add(entry.path);
  return {
    count: new Set(entries.map((entry) => entry.path)).size,
    byReason: Object.fromEntries(Object.entries(byReason).sort(([a], [b]) => compare(a, b))
      .map(([reason, paths]) => [reason, paths.size])),
    entries: entries.sort((a, b) => byPath(a, b) || compare(a.stage ?? a.scope, b.stage ?? b.scope)),
  };
}

function summarizeFiles(repo, groups, skipped, git, lines) {
  const byDirectory = new Map();
  const extensions = new Map();
  const categories = new Map();
  const storage = { cloudOnly: sizeTotals(), pinned: sizeTotals(), ordinary: sizeTotals() };
  const totals = { ...sizeTotals(), directories: repo.directories.size };
  const regenerable = sizeTotals();
  for (const dir of repo.directories) {
    if (dir.split('/').length <= 2) byDirectory.set(dir, sizeTotals());
  }
  for (const file of repo.files) {
    addSize(totals, file.size);
    addSize(storage[file.attrs.cloudOnly ? 'cloudOnly' : file.attrs.pinned ? 'pinned' : 'ordinary'], file.size);
    const parts = file.path.split('/');
    for (let depth = 1; depth <= Math.min(2, parts.length - 1); depth += 1) {
      mapSize(byDirectory, parts.slice(0, depth).join('/'), file.size);
    }
    mapSize(extensions, file.ext, file.size);
    for (const tag of file.tags) mapSize(categories, tag, file.size);
    if (file.tags.some((tag) => REGENERABLE_TAGS.has(tag))) addSize(regenerable, file.size);
  }
  const sortedObject = (map) => Object.fromEntries([...map].sort(([a], [b]) => compare(a, b)));
  const { duplicateGroups, checkpointGroups } = groups;
  const rootUnavailable = repo.access.some((entry) => entry.path === '.') || repo.excluded.some((entry) => entry.path === '.');
  return {
    metadataStatus: rootUnavailable ? 'unavailable' : 'available',
    totals,
    storage: { ...storage, estimatedLocalBytes: storage.pinned.bytes + storage.ordinary.bytes, note: '추정 (로컬 분류의 논리 크기 합)' },
    byDirectory: sortedObject(byDirectory), byExtension: sortedObject(extensions),
    largestFiles: [...repo.files].sort((a, b) => b.size - a.size || byPath(a, b)).slice(0, TOP_LIMIT)
      .map(({ path, size, tags, git }) => ({ path, size, tags, git })),
    git,
    categories: { note: '경로 태그이며 역할 분류는 E-07b에서 수행한다.', byTag: sortedObject(categories) },
    checkpoints: summarizeCheckpoints(repo, checkpointGroups, skipped),
    duplicates: {
      minFileBytes: MIN_DUPLICATE_BYTES, sameSizeGroups: duplicateGroups.length,
      sameSizeCandidateFiles: duplicateGroups.reduce((sum, files) => sum + files.length, 0),
      matchingGroups: digestGroups(duplicateGroups, (files) => files.length > 1),
      unhashed: unhashedFiles(duplicateGroups, skipped),
    },
    lines,
    regenerable: { ...regenerable, ratio: totals.bytes ? regenerable.bytes / totals.bytes : 0, note: '태그 기준 상한 추정 (여러 태그에 해당하는 파일은 한 번 계산)' },
    access: summarizePaths(repo.access), excluded: summarizePaths(repo.excluded),
  };
}

export async function collectInventory(options, providers = {}) {
  const { metadata = scanMetadata, git, hash = hashFile, read = readText, hashLimit = MAX_HASH_BYTES } = providers;
  const rules = JSON.parse(await readFile(new URL('./categories.json', import.meta.url), 'utf8'));
  const tagger = makeTagger(rules);
  const repos = [createRepository('main', options.main, options.out), createRepository('guide', options.guide, options.out)];
  const byId = new Map(repos.map((repo) => [repo.id, repo]));
  await metadata(repos.map(({ id, root, output }) => ({ id, root, output })),
    (record) => recordMetadata(byId.get(record[0]), record, tagger));

  const gitSummaries = new Map();
  const groups = new Map();
  for (const repo of repos) {
    repo.files.sort(byPath);
    const result = measureGit(repo, repo.files, repo.directories, repo.excluded, git);
    for (const file of repo.files) file.git = result.classify(file.path);
    gitSummaries.set(repo.id, result.summary);
    groups.set(repo.id, sizeGroups(repo));
  }
  const hashes = await measureHashes(repos, groups, hash, hashLimit);
  const summaries = {};
  for (const repo of repos) {
    const lines = await measureLines(repo, read);
    summaries[repo.id] = summarizeFiles(repo, groups.get(repo.id), hashes.skipped, gitSummaries.get(repo.id), lines);
  }
  return { hashBudget: hashes.summary, repositories: summaries, files: repos.flatMap((repo) => repo.files) };
}

export async function writeInventory(out, summary, files, durationMs = () => summary.durationMs) {
  const staging = await mkdtemp(path.join(out, '.inventory-'));
  const detailName = 'inventory-files.ndjson';
  const summaryName = 'inventory.json';
  const detailTemp = path.join(staging, detailName);
  const summaryTemp = path.join(staging, summaryName);
  const detailLines = function* () {
    for (const file of files) yield `${JSON.stringify(file)}\n`;
  };
  try {
    await pipeline(Readable.from(detailLines()), createWriteStream(detailTemp, { flags: 'wx' }));
    summary.durationMs = durationMs();
    await writeFile(summaryTemp, `${JSON.stringify(summary, null, 2)}\n`, { flag: 'wx' });
    // Stage both complete artifacts before replacing either destination.
    await rename(detailTemp, path.join(out, detailName));
    await rename(summaryTemp, path.join(out, summaryName));
  } finally {
    for (const temporary of [detailTemp, summaryTemp]) {
      await unlink(temporary).catch((error) => { if (error.code !== 'ENOENT') throw error; });
    }
    await rmdir(staging);
  }
}

export function consoleSummary(summary) {
  const messages = [`E-07a inventory ${summary.toolVersion} account=${summary.account} duration_ms=${summary.durationMs}`];
  for (const [id, repo] of Object.entries(summary.repositories)) {
    const { totals, git, access, excluded } = repo;
    const gitStatus = git.reason ? `${git.status}:${git.reason}` : git.status;
    messages.push(`${id}: metadata=${repo.metadataStatus} files=${totals.files} dirs=${totals.directories} bytes=${totals.bytes} access=${access.count} denied=${access.byReason['access-denied'] ?? 0} excluded=${excluded.count} git=${gitStatus}`);
  }
  const { hashBudget } = summary;
  messages.push(`sha256: hashed=${hashBudget.hashedFiles} unhashed=${hashBudget.unhashedFiles} bytes=${hashBudget.hashedBytes} limit=${hashBudget.limitBytes}`);
  return messages.join('\n');
}

function parseArgs(args) {
  const options = {
    main: ROOT,
    guide: path.resolve(ROOT, '../XETOPIA_가이드_원본/XETOPIA_GUIDE_CODEX_WORKSPACE'),
    out: path.join(ROOT, 'docs/control/out/audit'),
  };
  for (let index = 0; index < args.length; index += 2) {
    const key = args[index].slice(2);
    if (!/^--(?:main|guide|out)$/.test(args[index]) || !args[index + 1] || args[index + 1].startsWith('--')) {
      throw Object.assign(new Error('invalid arguments'), { code: 'AUDIT_USAGE' });
    }
    options[key] = path.resolve(args[index + 1]);
  }
  if (relativeWithin(options.out, options.main) !== null || relativeWithin(options.out, options.guide) !== null) {
    throw Object.assign(new Error('output contains repository'), { code: 'AUDIT_USAGE' });
  }
  return options;
}

async function main() {
  const started = new Date();
  const timer = performance.now();
  const options = parseArgs(process.argv.slice(2));
  const account = process.env.XETOPIA_AUDIT_ACCOUNT;
  await mkdir(options.out, { recursive: true });
  const { files, ...result } = await collectInventory(options);
  const summary = {
    generatedAt: timestampWithZone(started), toolVersion: TOOL_VERSION,
    account: ['sandbox', 'user'].includes(account) ? account : 'unknown', durationMs: 0, ...result,
  };
  await writeInventory(options.out, summary, files, () => Math.round(performance.now() - timer));
  console.log(consoleSummary(summary));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    if (error.code === 'AUDIT_USAGE') {
      console.error('Usage: node tools/audit/inventory.mjs [--main <dir>] [--guide <dir>] [--out <dir>]');
    } else {
      const reason = error.code === 'AUDIT_METADATA' ? 'windows-metadata-unavailable' : errorKind(error);
      console.error(`E-07a inventory failed: ${reason}`);
    }
    process.exitCode = 1;
  });
}
