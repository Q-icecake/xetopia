import assert from 'node:assert/strict';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { hash } from 'node:crypto';
import { files } from './zip.mjs';

const tag = process.argv[2] ?? 'v0.1.0';
assert(['v0.1.0', 'v0.2.0', 'v0.3.0', 'v0.3.1'].includes(tag));
const root = resolve(import.meta.dirname, '../..'), out = join(root, 'release', tag);
const distribution = join(out, 'windows'), zip = join(out, `XETOPIA-${tag}-Windows.zip`);
const exe = 'XETOPIA 시작.exe';
const flags = {
  localPath: /(?:[a-z]:[\\/]+(?:users|documents and settings)[\\/]+|\/(?:Users|home)\/)[\w.\-]{1,100}/gi,
  phone: /(?<!\d)(?:\+82[- ]?10|010)[- ]\d{3,4}[- ]\d{4}(?!\d)/g,
  credential: /(?:gh[pousr]_[A-Za-z0-9]{28,}|github_pat_[A-Za-z0-9_]{32,}|sk-(?:proj-)?[\w-]{24,}|AKIA[A-Z0-9]{16}|AIza[\w-]{35}|xox[baprs]-[\w-]{16,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:access_token|api_key|client_secret|password)["']?\s*[:=]\s*["'][A-Za-z0-9_+/=-]{12,}["'])/gi,
  email: /@[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63})+\b/gi,
  url: /https?:\/\/[a-z0-9][a-z0-9.-]{0,250}/gi,
};
function scan(buffer) {
  const found = Object.fromEntries(Object.keys(flags).map(key => [key, new Set()]));
  // 바이너리의 일반 문자열 및 Windows 유니코드 문자열을 검사한다. 블록 경계는 겹쳐 읽는다.
  for (let offset = 0; offset < buffer.length; offset += 512 * 1024) {
    const block = buffer.subarray(offset, offset + 512 * 1024 + 1024);
    for (const encoding of ['latin1','utf16le']) {
      const text = block.toString(encoding);
      for (const [kind, rule] of Object.entries(flags)) for (const match of text.matchAll(rule)) {
        let value = match[0];
        if (kind === 'email') {
          const local = text.slice(Math.max(0, match.index - 64), match.index).match(/[a-z0-9._%+-]+$/i);
          if (!local) continue;
          value = local[0] + value;
        }
        found[kind].add(value.toLowerCase());
      }
    }
  }
  return found;
}
const nodeStrings = scan(readFileSync(process.execPath)), items = [];
const paths = files(distribution);
const publicDocs = ['RELEASE_NOTES_KO.md', '시작하기.txt', ...files(join(out, 'guide')).map(f => 'guide/' + f)];
for (const {name,dir} of [...paths.map(name => ({ name, dir: distribution })), ...publicDocs.map(name => ({ name, dir: out }))]) {
  const found = scan(readFileSync(join(dir, name)));
  const item = { file: dir === distribution ? 'windows/' + name : name };
  for (const [kind, values] of Object.entries(found)) {
    // Node 자체에 있던 문구도 개수로 남긴다. 비밀값 후보 원문은 출력하지 않는다.
    const extra = [...values].filter(v => name !== exe || !nodeStrings[kind].has(v));
    if (values.size && name === exe) item[kind + 'InNode'] = values.size - extra.length;
    if (!extra.length) continue;
    if (kind === 'url') item.hosts = [...new Set(extra.map(v => v.replace(/^https?:\/\//, '')))].sort();
    else item[kind + 'Count'] = extra.length;
  }
  if (Object.keys(item).length > 1) items.push(item);
}
const web = join(out, 'web'), webFiles = files(web);
const zipBytes = statSync(zip).size;
assert(zipBytes < (tag.startsWith('v0.3.') ? 2_000_000_000 : 200_000_000));
const result = { files: paths.length, additionalGuideFiles: publicDocs.length, webFiles: webFiles.length, webBytes: webFiles.reduce((s, p) => s + statSync(join(web,p)).size,0),
  windowsBytes: paths.reduce((s,p) => s + statSync(join(distribution,p)).size,0), zipBytes,
  zipSha256: hash('sha256',readFileSync(zip)), executableSha256: hash('sha256',readFileSync(join(distribution,exe))),
  encodings: ['ASCII/Latin-1','UTF-16LE'], findings: items };
writeFileSync(join(root, 'docs/evidence', tag === 'v0.3.1' ? 'I-09' : tag === 'v0.3.0' ? 'I-06' : tag === 'v0.2.0' ? 'I-04' : 'R-01', 'package-audit.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ files:result.files, webBytes:result.webBytes, zipBytes, zipSha256:result.zipSha256 }));
assert(!items.some(item => item.credentialCount || item.localPathCount || item.phoneCount), '검토할 비밀값 또는 개인 식별 문자열 후보가 있습니다.');
