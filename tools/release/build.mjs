import assert from 'node:assert/strict';
import { hash } from 'node:crypto';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, constants } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { EVENTS } from '../../game/audio/events.mjs';
import { files, zipFolder } from './zip.mjs';

const root = resolve(import.meta.dirname, '../..');
const original = join(root, 'release/v0.1.0');
const releases = {
  'v0.1.0': ['cp21-r3', '96d262cb9715b9d7dfd1be406080bd97b2a4296c4ee8cc9df357ca6041713f64'],
  'v0.2.0': ['cp22-r2', '5b8f7ccd8f75d6fe776dfcec6ae5d0cfdf9a1862dd31976046d2b47ff1e418b7'],
};
const [command, first, second, third, ...extra] = process.argv.slice(2);
// 초판의 'build rebuild-이름' 호출도 지원한다. 임시 출력과 검사 기록은 서로 분리한다.
const legacyRebuild = first?.startsWith('rebuild-');
const tag = legacyRebuild ? 'v0.1.0' : first ?? 'v0.1.0';
const rebuild = legacyRebuild ? first : third;
assert(Object.hasOwn(releases, tag) && !extra.length, '지원하는 버전과 체크포인트를 지정해 주세요.');
const [checkpointId, digest] = releases[tag];
assert(first && !legacyRebuild ? second === checkpointId : !second && !third, '체크포인트가 배포 버전과 다릅니다.');
assert(rebuild === undefined || /^rebuild-[a-z0-9-]+$/.test(rebuild), '재생성 이름을 확인해 주세요.');
const proof = join(root, 'docs/evidence/I-04');
const version = rebuild ? join(proof, rebuild, tag) : join(root, 'release', tag);
assert(version !== original || command === 'notes', '초판 원본에는 쓸 수 없습니다. rebuild-이름을 지정하세요.');
const web = join(version, 'web'), windows = join(version, 'windows');
const evidence = rebuild ? join(proof, rebuild, 'evidence') : proof;
const checkpoint = join(root, 'game/checkpoints', checkpointId), audio = join(root, 'game/audio');
const exe = join(windows, 'XETOPIA 시작.exe');
const archive = join(version, `XETOPIA-${tag}-Windows.zip`);
const copy = (from, to) => { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to, constants.COPYFILE_EXCL); };
const write = (to, content) => { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, content, { flag: 'wx' }); };
const read = file => readFileSync(file, 'utf8');

function snapshot() {
  const paths = files(checkpoint).sort();
  const entries = paths.map(name => [name, hash('sha256', readFileSync(join(checkpoint, name)))]);
  assert.equal(hash('sha256', JSON.stringify(entries)), digest, checkpointId + ' 기준 변경');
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
  buildWeb();
  if (tag === 'v0.2.0') write(join(version, '.gitignore'), '/windows/\n/XETOPIA-v0.2.0-Windows.zip\n');
  for (const name of ['시작하기.txt', ...files(join(original, 'guide')).map(f => 'guide/' + f)]) {
    if (tag === 'v0.2.0' && name === 'guide/opening.png') {
      const movie = files(web).find(n => /^assets\/V00-.*\.mp4$/.test(n));
      // 새 오프닝 본편에서 안내용 그림 한 장만 뽑는다.
      execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-ss', '3', '-i', join(web, movie),
        '-frames:v', '1', '-threads', '1', join(version, name)]);
    } else copy(join(original, name), join(version, name));
  }
  let notes = read(join(original, 'RELEASE_NOTES_KO.md'));
  if (tag === 'v0.2.0') {
    notes = notes.replaceAll('v0.1.0', tag)
      .replace('별빛이 보이면 시작한 거예요.', '아래는 새 오프닝의 한 장면이에요.')
      .replace('오프닝의 별빛과 노란 빛', '셀 그림 오프닝의 한 장면');
    const changes = [
      '## 이번 판에서 달라진 점', '',
      '- 오프닝이 소리와 함께 재생되는 셀 그림 영상으로 바뀌었어요. 소리가 바로 시작되지 않으면 **▶ 오프닝 보기**를 누르세요.',
      '- 상자를 열 때, 연습에서 실전으로 넘어갈 때, 다음 맵으로 갈 때, 보스전과 엔딩에 짧은 영상 24편이 나와요.',
      '- 오프닝, 맵 이동 3편, 보스 입장, 엔딩은 처음 한 번 끝까지 봐 주세요. 같은 게임에서 다시 볼 때는 건너뛸 수 있어요. 새로고침하면 첫 시청 기록도 처음으로 돌아가요.',
      '- 나머지 영상은 처음부터 **오른쪽 아래 건너뛰기**를 누르거나 **Esc**를 눌러 바로 넘길 수 있어요.', '', ''
    ].join(notes.includes('\r\n') ? '\r\n' : '\n');
    notes = replace(notes, '## 무엇을 할 수 있나요?', changes + '## 무엇을 할 수 있나요?');
  }
  write(join(version, 'RELEASE_NOTES_KO.md'), notes);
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

switch (command) {
  case 'build': build(); break;
  case 'notes':
    // 로컬 안내문의 상대 그림 주소를 GitHub 릴리스 본문에서 보이는 태그 주소로 바꿔 표준 출력한다.
    process.stdout.write(read(join(version, 'RELEASE_NOTES_KO.md')).replaceAll('](guide/',
      `](https://raw.githubusercontent.com/Q-icecake/xetopia/${tag}/release/${tag}/guide/`));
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
  default: throw Error('사용법: node tools/release/build.mjs <build|zip|preserve|notes> <버전> <체크포인트> [rebuild-이름]');
}
