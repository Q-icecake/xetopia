import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

export const VERSION = '1.1.0';
export const TOOL = 'xetopia-control-plane';
export const normalize = s => String(s).replaceAll('\\', '/').replace(/^(\.\/)+/, '').replace(/\/+$/, '').toLowerCase();
export const sha256 = value => createHash('sha256').update(value).digest('hex');
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map(k => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}
export function specHash(text, marker = '<!-- cp:approval-end -->') {
  const lines = text.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').split('\n');
  const index = lines.findIndex(l => l.trim() === marker);
  return sha256(index < 0 ? lines.join('\n') : lines.slice(0, index).join('\n') + (index ? '\n' : ''));
}
export function expand(s, env) {
  return String(s).replace(/%([^%]+)%/g, (whole, key) => Object.entries(env).find(([k]) => k.toLowerCase() === key.toLowerCase())?.[1] ?? whole);
}
export const hasGlob = s => /[*?]/.test(s);
export function matches(pattern, file) {
  const s = normalize(pattern); let re = '^';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '*' && s[i + 1] === '*') {
      i++;
      if (s[i + 1] === '/') { i++; re += '(?:.*/)?'; } else re += '.*';
    } else if (s[i] === '*') re += '[^/]*';
    else if (s[i] === '?') re += '[^/]';
    else re += s[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(re + '$').test(normalize(file));
}
export function overlaps(a, b) {
  a = normalize(a); b = normalize(b);
  if (!hasGlob(a) && !hasGlob(b)) return a === b;
  const base = s => {
    if (!hasGlob(s)) return s;
    const prefix = s.slice(0, s.search(/[*?]/));
    return prefix.slice(0, prefix.lastIndexOf('/'));
  };
  const x = base(a), y = base(b);
  return !x || !y || x === y || x.startsWith(y + '/') || y.startsWith(x + '/');
}
// Never follow links/junctions while expanding repository globs.
export function walk(dir, onError = () => {}) {
  const result = [];
  function visit(d) {
    let entries;
    try {
      if (fs.lstatSync(d).isSymbolicLink()) { onError(d); return; }
      entries = fs.readdirSync(d, { withFileTypes: true });
    } catch { onError(d); return; }
    for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const f = path.join(d, e.name);
      if (e.isSymbolicLink()) { onError(f); continue; }
      if (e.isDirectory()) visit(f);
      else if (e.isFile()) result.push(f);
    }
  }
  visit(dir); return result;
}
// Case-insensitive lookup also makes Windows path tests portable to other hosts.
export function resolveCase(root, relative) {
  let current = path.resolve(root);
  for (const part of relative.replaceAll('\\', '/').split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') { current = path.dirname(current); continue; }
    let name = part;
    try { name = fs.readdirSync(current).find(n => n.toLowerCase() === part.toLowerCase()) ?? part; } catch {}
    current = path.join(current, name);
  }
  return current;
}
export function filesFor(root, pattern, onError = () => {}) {
  if (!hasGlob(pattern)) {
    const f = path.isAbsolute(pattern) ? pattern : resolveCase(root, pattern);
    try {
      if (fs.lstatSync(f).isSymbolicLink()) { onError(f); return []; }
      return fs.statSync(f).isDirectory() ? walk(f, onError) : [f];
    } catch { return []; }
  }
  const fixed = pattern.replaceAll('\\', '/').split('/').filter((_, i, arr) => i < arr.findIndex(p => hasGlob(p))).join('/');
  const base = path.isAbsolute(pattern) ? fixed : resolveCase(root, fixed);
  try { fs.lstatSync(base); } catch (e) { if (e.code !== 'ENOENT') onError(base); return []; }
  return walk(base, onError).filter(f => matches(path.isAbsolute(pattern) ? pattern : pattern, path.isAbsolute(pattern) ? f : path.relative(root, f)));
}
export function reader(root) {
  const sources = new Map(), errors = [];
  function read(file, hash = false) {
    file = path.resolve(file);
    let stat;
    try {
      stat = fs.statSync(file);
      const data = fs.readFileSync(file);
      const prev = sources.get(file);
      sources.set(file, { path: path.relative(root, file).replaceAll('\\', '/'), mtime: stat.mtime.toISOString(), size: data.length, ...(hash || prev?.sha256 ? { sha256: sha256(data) } : {}) });
      return data;
    } catch {
      const relative = path.relative(root, file).replaceAll('\\', '/');
      if (stat?.isFile()) sources.set(file, { path: relative, mtime: stat.mtime.toISOString(), size: stat.size, available: false });
      errors.push({ path: relative, reason: 'unavailable' }); return null;
    }
  }
  function json(file, hash = false) {
    const b = read(file, hash);
    if (!b) return null;
    try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b).replace(/^\uFEFF/, '')); } catch { return null; }
  }
  return { read, json, sources, errors };
}
function existingTime(file) {
  try {
    const text = fs.readFileSync(file, 'utf8');
    return Date.parse(file.endsWith('.json') ? JSON.parse(text).generatedAt : text.match(/^generatedAt: (.+)$/m)?.[1]);
  } catch { return NaN; }
}
export async function atomicWrite(root, name, content, started, ops = {}) {
  const out = path.resolve(root, 'docs/control/out');
  const file = path.resolve(out, name);
  if (path.dirname(file) !== out || !/^(STATUS\.md|docs-check\.json|check-[GVAIED]-\d{2}[a-z]?\.json)$/.test(name)) throw new Error('invalid-output');
  // Refuse output redirection through an existing junction or symlink.
  const parent = path.dirname(out);
  if (normalize(fs.realpathSync(parent)) !== normalize(parent)) throw new Error('unsafe-output');
  if (fs.existsSync(out) && normalize(fs.realpathSync(out)) !== normalize(out)) throw new Error('unsafe-output');
  if (fs.existsSync(file) && fs.lstatSync(file).isSymbolicLink()) throw new Error('unsafe-output');
  fs.mkdirSync(out, { recursive: true });
  if (existingTime(file) > started) return { skipped: true, file };
  const temp = path.join(out, `.${name}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`);
  try {
    fs.writeFileSync(temp, content, { encoding: 'utf8', flag: 'wx' });
    for (let attempt = 0; ; attempt++) {
      if (existingTime(file) > started) return { skipped: true, file };
      try { (ops.rename ?? fs.renameSync)(temp, file); break; } catch (e) {
        if (!['EPERM', 'EBUSY'].includes(e.code) || attempt >= 5) throw new Error('atomic-replace-failed');
        await (ops.pause ?? (ms => new Promise(resolve => setTimeout(resolve, ms))))(200);
      }
    }
    return { skipped: false, file };
  } finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
}
export const LIMITS = [
  'check는 검사 도구이지 접근 제어가 아니다. 실행을 막거나 승인하지 않고 결과만 보고한다.',
  '협조 규칙이다. 다른 PC, 다른 폴더 및 앱의 Codex 실행은 보지 못한다.',
  'OneDrive 동기화 진행률은 읽지 못한다. 파일 속성과 충돌 사본 의심만 검사한다.',
  '프로세스와 파일은 수집 시점의 관찰값이며 실행 중 바뀔 수 있다. ACL 항목은 유효 접근 권한 증명이 아니다.',
  '글롭 교집합은 고정 디렉터리 접두어로 보수적으로 판단한다. 링크는 따라가지 않는다.',
  '쓰기 범위 텍스트 비밀값 검사는 1MB 이하 파일만 검사한다. 명시 입력·대상 실행 로그에는 이 제한을 적용하지 않는다. 지정 패턴 검사는 비밀값 부재의 증명이 아니다.',
];
