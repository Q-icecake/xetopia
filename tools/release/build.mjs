import assert from 'node:assert/strict';
import { hash } from 'node:crypto';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, constants } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { EVENTS } from '../../game/audio/events.mjs';
import { files, zipFolder } from './zip.mjs';

const root = resolve(import.meta.dirname, '../..');
const original = join(root, 'release/v0.1.0');
// 같은 저장소에서 기존 꾸러미를 보존하며 재생성할 때는 새 폴더 이름을 지정한다.
const folder = process.argv[3] ?? 'v0.1.0';
assert(/^(?:v0\.1\.0|rebuild-[a-z0-9-]+)$/.test(folder), '출력 이름은 v0.1.0 또는 rebuild-이름 형식입니다.');
const version = join(root, 'release', folder), web = join(version, 'web'), windows = join(version, 'windows');
const evidence = join(root, 'docs/evidence/R-01', folder === 'v0.1.0' ? '' : folder);
const checkpoint = join(root, 'game/checkpoints/cp21-r3'), audio = join(root, 'game/audio');
const exe = join(windows, 'XETOPIA 시작.exe');
const archive = join(version, 'XETOPIA-v0.1.0-Windows.zip');
const copy = (from, to) => { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to, constants.COPYFILE_EXCL); };
const write = (to, content) => { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, content, { flag: 'wx' }); };
const read = file => readFileSync(file, 'utf8');

function snapshot() {
  const paths = files(checkpoint).sort();
  const entries = paths.map(name => [name, hash('sha256', readFileSync(join(checkpoint, name)))]);
  const digest = hash('sha256', JSON.stringify(entries));
  assert.equal(digest, '96d262cb9715b9d7dfd1be406080bd97b2a4296c4ee8cc9df357ca6041713f64', 'cp21-r3 기준 변경');
  return { files: entries, sha256: digest };
}

function replace(text, from, to, count = 1) {
  assert.equal(text.split(from).length - 1, count, '고정본 배포 경로가 달라졌습니다. ' + from);
  return text.replaceAll(from, to);
}

function buildWeb() {
  // manifest에 기록된 실행 파일만 담는다. 체크포인트의 작업 기록은 배포에서 제외한다.
  const manifest = JSON.parse(read(join(checkpoint, 'checkpoint.json')));
  for (const { path: name, sha256 } of manifest.files) {
    const src = join(checkpoint, name), dest = join(web, name);
    assert.equal(hash('sha256', readFileSync(src)), sha256);
    if (name.endsWith('.html')) {
      let html = read(src);
      if (name === 'index.html') {
        html = replace(html, '<a href="/dev/">점검 목록 ↗</a>', '<a href="./puzzles.html">퍼즐 목록 ↗</a>');
        html = replace(html, '<a href="/dev/">점검 목록으로 ↗</a>', '<a href="./puzzles.html">퍼즐 목록으로 ↗</a>');
      } else {
        html = replace(html, ' · <a href="/dev/">점검본 목록</a>', '');
      }
      // 원본은 pagehide에서 게임을 정리한다. 뒤로 가기로 정리된 페이지가 복원되면 다시 연다.
      write(dest, replace(html, '</head>', '<script>addEventListener("pageshow", e => { if (e.persisted) location.reload(); });</script></head>'));
    } else if (name.startsWith('assets/guide-feedback-') && name.endsWith('.js')) {
      write(dest, replace(read(src), '/audio/runtime.mjs', '../audio/runtime.mjs'));
    } else copy(src, dest);
  }
  for (const name of ['events.mjs', 'runtime.mjs']) copy(join(audio, name), join(web, 'audio', name));
  const media = new Set(Object.values(EVENTS).flatMap(event => Object.values(event.files)));
  const assets = JSON.parse(read(join(audio, 'assets.json'))).assets;
  const expected = new Map(Object.values(assets).flatMap(asset => Object.values(asset.formats).map(fmt => [fmt.file, fmt.processedSha256])));
  for (const name of media) {
    assert.equal(hash('sha256', readFileSync(join(audio, name))), expected.get(name));
    copy(join(audio, name), join(web, 'audio', name));
  }
  copy(join(root, 'game/world/node_modules/phaser/LICENSE.md'), join(web, 'credits/Phaser.txt'));
  copy(join(root, 'game/vfx/pixelfx/LICENSE'), join(web, 'credits/PixelFX.txt'));
  const selections = JSON.parse(read(join(root, 'docs/handoff/audio-20261112/XETOPIA_AUDIO_SELECTIONS.json')));
  const selected = new Set(Object.values(EVENTS).map(event => event.soundId));
  const tracks = selections.selected_items.filter(item => selected.has(item.id));
  assert.equal(tracks.length, selected.size);
  assert(tracks.every(item => /^CC0(?:-1\.0)?$/.test(item.license)));
  write(join(web, 'credits/소리.txt'), tracks.map(x => x.title + ' — ' + x.author + ' (' + x.license + ')').join('\r\n') + '\r\n');
  write(join(web, '.nojekyll'), '');
}

function build() {
  assert.equal(process.platform, 'win32'); assert.equal(process.arch, 'x64');
  assert.equal(Number(process.versions.node.split('.')[0]), 26);
  for (const dir of [web, windows]) assert(!existsSync(dir), '기존 결과를 보존합니다. ' + dir);
  const before = snapshot();
  write(join(evidence, 'checkpoint-before.json'), JSON.stringify(before, null, 2) + '\n');
  if (version !== original) {
    for (const name of ['시작하기.txt', 'RELEASE_NOTES_KO.md', ...files(join(original, 'guide')).map(f => 'guide/' + f)])
      copy(join(original, name), join(version, name));
  }
  buildWeb();
  mkdirSync(windows);
  const config = join(evidence, 'sea-config.json');
  // SEA의 진입 파일 이름은 상대 경로로 넣어 제작 PC의 경로가 들어가지 않게 한다.
  write(config, JSON.stringify({ main: 'launcher.cjs', output: relative(import.meta.dirname, exe),
    disableExperimentalSEAWarning: true, execArgvExtension: 'none' }, null, 2) + '\n');
  execFileSync(process.execPath, ['--build-sea', config], { cwd: import.meta.dirname, stdio: 'inherit' });
  cpSync(web, join(windows, '자료/web'), { recursive: true, force: false, errorOnExist: true });
  copy(join(version, '시작하기.txt'), join(windows, '자료/시작하기.txt'));
  console.log('웹 파일과 Windows 실행 파일을 만들었습니다.');
}

switch (process.argv[2]) {
  case 'build': build(); break;
  case 'notes':
    // 로컬 안내문의 상대 그림 주소를 GitHub 릴리스 본문에서 보이는 태그 주소로 바꿔 표준 출력한다.
    process.stdout.write(read(join(version, 'RELEASE_NOTES_KO.md')).replaceAll('](guide/',
      '](https://raw.githubusercontent.com/Q-icecake/xetopia/v0.1.0/release/v0.1.0/guide/'));
    break;
  case 'zip':
    zipFolder(windows, archive);
    console.log('ZIP 생성 완료'); break;
  case 'preserve': {
    const after = snapshot();
    assert.deepEqual(after, JSON.parse(read(join(evidence, 'checkpoint-before.json'))));
    write(join(evidence, 'checkpoint-after.json'), JSON.stringify(after, null, 2) + '\n');
    console.log(after.files.length + '개 원본 SHA-256 일치 · ' + after.sha256); break;
  }
  default: throw Error('사용법: node tools/release/build.mjs build | zip | preserve | notes [rebuild-이름]');
}
