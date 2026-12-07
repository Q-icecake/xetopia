import assert from 'node:assert/strict';
import { hash } from 'node:crypto';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { files } from './zip.mjs';

// 초판과 같은 추가 음원·크레딧 및 Pages 경로 보정만 허용한다.
const root = resolve(import.meta.dirname, '../..');
const tag = process.argv[2] ?? 'v0.2.0';
assert(['v0.2.0', 'v0.3.0', 'v0.3.1'].includes(tag));
const patched = tag === 'v0.3.1';
const current = patched || tag === 'v0.3.0';
const checkpoint = join(root, 'game/checkpoints', patched ? 'cp24-r3' : current ? 'cp24-r1' : 'cp22-r2');
const dist = join(root, 'release', tag);
const web = join(dist, 'web');
const original = join(root, 'release/v0.1.0/web');
const read = (dir, name) => readFileSync(join(dir, name));
const manifest = JSON.parse(read(checkpoint, 'checkpoint.json')).files;
const extras = files(original).filter(n => n === '.nojekyll' || /^(audio|credits)\//.test(n));
const listing = files(web);
const movies = new Map();
if (current) {
  const provenance = JSON.parse(read(join(root, 'game/media/film/s1'), 'provenance.json'));
  assert.equal(provenance.films.length, 25);
  for (let i = 0; i < 25; i++) {
    const id = 'V' + String(i).padStart(2, '0');
    const entry = provenance.films.find(f => f.id === id);
    const source = manifest.filter(f => f.path.startsWith('assets/' + id + '-') && f.path.endsWith('.mp4'));
    assert.equal(source.length, 1);
    const path = 'media/film/s1/' + id + '.mp4';
    assert.equal(entry.path, 'game/' + path);
    assert.equal(hash('sha256', read(web, path)), entry.sha256);
    assert.equal(source[0].sha256, entry.sha256);
    movies.set(source[0].path, path);
  }
}
assert.deepEqual(listing, [...manifest.map(f => movies.get(f.path) ?? f.path), ...extras].sort());
const transformed = [];
for (const { path: name, sha256 } of manifest) {
  assert.equal(hash('sha256', read(checkpoint, name)), sha256);
  const bytes = read(web, movies.get(name) ?? name);
  if (hash('sha256', bytes) === sha256) continue;
  let text = bytes.toString('utf8');
  if (name === 'index.html' || name === 'puzzles.html') {
    text = text.replace('<script>addEventListener("pageshow", e => { if (e.persisted) location.reload(); });</script>', '');
    if (name === 'index.html') {
      for (const suffix of [' ↗', '으로 ↗'])
        text = text.replace(`<a href="./puzzles.html">퍼즐 목록${suffix}</a>`, `<a href="/dev/">점검 목록${suffix}</a>`);
    } else {
      // 단독 페이지에서 삭제한 링크의 정확한 위치는 원본과 직접 대조한다.
      const source = read(checkpoint, name).toString('utf8');
      assert(text === source.replace(' · <a href="/dev/">점검본 목록</a>', ''));
      text = source;
    }
  } else if (current && /^assets\/game-.*\.js$/.test(name)) {
    for (const [source, path] of movies) text = text.replace('`../' + path + '`', '`' + source.slice(7) + '`');
  } else {
    assert(/^assets\/guide-feedback-.*\.js$/.test(name));
    text = text.replace('../audio/runtime.mjs', '/audio/runtime.mjs');
  }
  assert.equal(hash('sha256', text), sha256, name);
  transformed.push(name);
}
assert.equal(transformed.length, current ? 4 : 3);
for (const name of extras) {
  if (tag === 'v0.3.0' && name === 'audio/runtime.mjs') {
    assert.equal(hash('sha256', read(web, name)), 'a84ae64ec2fecebb38f2397269d7aa82b9f70f9eb2e8ff659393117769805939');
  } else {
    const reference = patched && name === 'audio/runtime.mjs' ? join(root, 'game') : original;
    assert(read(web, name).equals(read(reference, name)), name);
  }
}
const sizes = listing.map(path => ({ path, bytes: statSync(join(web, path)).size }));
const largest = sizes.reduce((a, b) => a.bytes >= b.bytes ? a : b);
assert(largest.bytes <= 50_000_000);
assert(read(dist, '시작하기.txt').equals(read(dist, 'windows/자료/시작하기.txt')));
assert.equal(read(dist, '시작하기.txt').toString().trim().split(/\r?\n/).length, 5);
const notes = read(dist, 'RELEASE_NOTES_KO.md').toString('utf8');
assert(!notes.includes('v0.1.0'));
if (current) {
  assert(notes.split(/\r?\n/)[0].includes('임시 최종판') && !notes.includes('v0.2.0'));
  assert.equal(read(dist, '.gitignore').toString().trim(), '/windows/\n/XETOPIA-' + tag + '-Windows.zip');
}
const images = [...notes.matchAll(/!\[[^\]]*\]\((guide\/[^)]+)\)/g)].map(m => m[1]);
assert.equal(images.length, 3);
for (const image of images) assert(statSync(join(dist, image)).size > 0);
if (patched) {
  const prior = join(root, 'release/v0.3.0');
  for (const image of images) assert(read(dist, image).equals(read(prior, image)), image);
  assert.equal(notes.split(/\r?\n/)[0], 'v0.3.1은 v0.3.0을 고친 임시 최종판입니다.');
  assert(notes.includes('/download/' + tag + '/XETOPIA-' + tag + '-Windows.zip'));
}
const report = { manifest: manifest.length, identical: manifest.length - transformed.length, transformed,
  identicalExtras: extras.length, provenanceMatches: movies.size, webFiles: listing.length, largest, maxBytesAllowed: 50_000_000,
  bytes: sizes.reduce((n, f) => n + f.bytes, 0), guideImages: images.length, startGuideLines: 5 };
writeFileSync(join(root, 'docs/evidence', patched ? 'I-09' : current ? 'I-06' : 'I-04', 'web-integrity.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));
