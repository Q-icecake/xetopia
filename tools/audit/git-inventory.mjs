import { spawnSync } from 'node:child_process';
import path from 'node:path';

function runGit(root, args) {
  return spawnSync('git', [
    '-C', root, '-c', 'core.fsmonitor=false', '-c', 'core.untrackedCache=false',
    '-c', 'submodule.recurse=false', ...args,
  ], {
    encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true,
    env: {
      ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key))),
      GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0', GIT_CEILING_DIRECTORIES: path.dirname(root),
      LC_ALL: 'C',
    },
  });
}

function failureKind(result) {
  if (result.error?.code === 'ENOENT') return 'command-not-found';
  if (['EACCES', 'EPERM'].includes(result.error?.code)) return 'access-denied';
  if (result.error?.code === 'ENOBUFS') return 'output-limit';
  if (result.error) return 'launch-error';
  if (/dubious ownership|unsafe repository/i.test(result.stderr)) return 'dubious-ownership';
  if (/permission denied|access is denied|operation not permitted/i.test(result.stderr)) return 'access-denied';
  if (/not a git repository/i.test(result.stderr)) return 'not-a-repository';
  return 'command-failed';
}

function gitUnavailable(reason) {
  return { summary: { status: 'unavailable', reason }, classify: () => 'unavailable' };
}

const splitPaths = (output) => output.split('\0').filter(Boolean);

function statusCounts(output) {
  const records = splitPaths(output);
  const counts = new Map();
  let total = 0;
  for (let index = 0; index < records.length; index += 1) {
    const code = records[index].slice(0, 2);
    if (!/^[ MADRCUT?!]{2}$/.test(code) || records[index][2] !== ' ') return null;
    counts.set(code, (counts.get(code) ?? 0) + 1);
    total += 1;
    // With -z, a rename/copy has another NUL-delimited path after its first path.
    if (/[RC]/.test(code)) {
      index += 1;
      if (index === records.length) return null;
    }
  }
  return { total, byCode: Object.fromEntries([...counts].sort()) };
}

function objectCounts(output) {
  const counts = {};
  for (const line of output.split(/\r?\n/)) {
    const match = /^(count|size|in-pack|packs|size-pack|prune-packable|garbage|size-garbage): (\d+(?:\.\d+)?(?: [KMGTPE]?iB| bytes?)?)$/.exec(line);
    if (!match) continue;
    const [, key, value] = match;
    counts[key] = key.startsWith('size') ? value : Number(value);
  }
  return Object.keys(counts).length === 8 ? counts : null;
}

export function measureGit(repo, files, directories, exclusions, invoke = runGit) {
  // Git may read working files, ignore files, or metadata. Do not run it on a
  // tree with a known cloud-only item or uninspected cloud directory.
  if (files.some((file) => file.attrs.cloudOnly)
      || exclusions.some((entry) => entry.reason === 'cloud-only-directory')) {
    return gitUnavailable('cloud-placeholder-safety');
  }
  const isGitMetadata = (file) => file === '.git' || file.startsWith('.git/');
  if (files.some((file) => file.path === '.git' || file.path === '.git/commondir' || file.path === '.git/objects/info/alternates')
      || exclusions.some((entry) => isGitMetadata(entry.path) && entry.reason !== 'audit-output')) {
    return gitUnavailable('indirect-git-metadata');
  }
  if (!directories.has('.git')) return gitUnavailable('git-directory-unavailable');

  const commands = [
    ['rev-parse', '--verify', 'HEAD'],
    ['ls-files', '-z'],
    ['ls-files', '-o', '--exclude-standard', '-z'],
    ['ls-files', '-o', '-i', '--exclude-standard', '-z'],
    ['status', '--porcelain=v1', '-z'],
    ['count-objects', '-vH'],
  ];
  const outputs = [];
  for (const args of commands) {
    const result = invoke(repo.root, args);
    if (result.status !== 0 || result.error) return gitUnavailable(failureKind(result));
    outputs.push(result.stdout);
  }
  const [headOutput, trackedOutput, untrackedOutput, ignoredOutput, statusOutput, objectsOutput] = outputs;
  const head = headOutput.trim();
  const status = statusCounts(statusOutput);
  const objects = objectCounts(objectsOutput);
  if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(head) || !status || !objects) {
    return gitUnavailable('unexpected-output');
  }
  const tracked = new Set(splitPaths(trackedOutput));
  const untracked = new Set(splitPaths(untrackedOutput));
  const ignored = new Set(splitPaths(ignoredOutput));
  const classify = (file) => {
    if (tracked.has(file)) return 'tracked';
    if (untracked.has(file)) return 'untracked';
    if (ignored.has(file) || isGitMetadata(file)) return 'ignored';
    // Git may report an embedded repository or ignored directory as one path.
    for (let slash = file.lastIndexOf('/'); slash !== -1; slash = file.lastIndexOf('/', slash - 1)) {
      const ancestor = file.slice(0, slash);
      if (ignored.has(ancestor) || ignored.has(`${ancestor}/`)) return 'ignored';
      if (tracked.has(ancestor)) return 'ignored';
      if (untracked.has(ancestor) || untracked.has(`${ancestor}/`)) return 'untracked';
    }
    return 'unavailable';
  };
  return {
    summary: {
      status: 'available', head, tracked: tracked.size, untracked: untracked.size, ignored: ignored.size,
      changes: status, objects,
    },
    classify,
  };
}
