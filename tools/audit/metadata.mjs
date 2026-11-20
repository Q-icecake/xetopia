import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline';

export const CLOUD_ONLY_MASK = 0x1000 | 0x40000 | 0x400000;
const PINNED = 0x80000;

export function describeAttributes(raw) {
  return { raw, cloudOnly: Boolean(raw & CLOUD_ONLY_MASK), pinned: Boolean(raw & PINNED) };
}

export function errorKind(error) {
  switch (error?.code) {
    case 'EACCES':
    case 'EPERM': return 'access-denied';
    case 'ENOENT': return 'not-found';
    case 'ENOTDIR': return 'not-directory';
    case 'ELOOP': return 'link';
    case 'EBUSY': return 'sharing-violation';
    case 'ENAMETOOLONG': return 'path-too-long';
    case 'AUDIT_CHANGED': return 'changed-during-audit';
    default: return 'io-error';
  }
}

export function relativeWithin(root, target) {
  const relative = path.relative(root, target);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) return null;
  return relative.split(path.sep).join('/');
}

export function statMtime(info) {
  return new Date(Number(info.mtimeNs / 1_000_000n)).toISOString();
}

export async function portableMetadata(repositories, emit) {
  for (const repo of repositories) {
    const pending = ['.'];
    while (pending.length) {
      const relative = pending.pop();
      if (relative === repo.output) {
        emit([repo.id, 'excluded', relative, 'audit-output']);
        continue;
      }
      const absolute = path.join(repo.root, relative);
      let info;
      try {
        info = await lstat(absolute, { bigint: true });
      } catch (error) {
        emit([repo.id, 'access', relative, errorKind(error)]);
        continue;
      }
      if (info.isSymbolicLink()) {
        emit([repo.id, 'excluded', relative, 'link']);
      } else if (info.isDirectory()) {
        if (relative !== '.') emit([repo.id, 'directory', relative]);
        try {
          const names = await readdir(absolute);
          for (const name of names) pending.push(relative === '.' ? name : `${relative}/${name}`);
        } catch (error) {
          emit([repo.id, 'access', relative, errorKind(error)]);
        }
      } else if (relative === '.') {
        emit([repo.id, 'access', relative, 'not-directory']);
      } else if (info.isFile()) {
        emit([repo.id, 'file', relative, Number(info.size), statMtime(info), null]);
      } else {
        emit([repo.id, 'excluded', relative, 'special-file']);
      }
    }
  }
}

async function windowsMetadata(repositories, emit) {
  const source = await readFile(new URL('./windows-metadata.ps1', import.meta.url), 'utf8');
  const command = Buffer.from(source, 'utf16le').toString('base64');
  const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', command], {
    windowsHide: true,
  });
  const completed = once(child, 'close');
  child.stderr.resume();
  child.stdin.on('error', () => {});
  child.stdin.end(JSON.stringify(repositories));
  const readRecords = async () => {
    const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
    for await (const line of lines) emit(JSON.parse(line));
  };
  try {
    const [[code]] = await Promise.all([completed, readRecords()]);
    if (code !== 0) throw new Error('metadata provider exited unsuccessfully');
  } catch {
    child.kill();
    // Do not guess absent attributes or print native errors containing absolute paths.
    throw Object.assign(new Error('Windows metadata unavailable'), { code: 'AUDIT_METADATA' });
  }
}

export const scanMetadata = process.platform === 'win32' ? windowsMetadata : portableMetadata;
