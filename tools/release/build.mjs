import assert from 'node:assert/strict';
import { hash } from 'node:crypto';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, constants } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { EVENTS } from '../../game/audio/events.mjs';
import { files, zipFolder, zipBytes } from './zip.mjs';

const root = resolve(import.meta.dirname, '../..');
const original = join(root, 'release/v0.1.0');
const releases = {
  'v0.1.0': ['cp21-r3', '96d262cb9715b9d7dfd1be406080bd97b2a4296c4ee8cc9df357ca6041713f64'],
  'v0.2.0': ['cp22-r2', '5b8f7ccd8f75d6fe776dfcec6ae5d0cfdf9a1862dd31976046d2b47ff1e418b7'],
  'v0.3.1': ['cp24-r3', '181f8ec2ec0be0a57d094e6e3519b2eee4da082b8ac14153b00815fe4b138284'],
  'v0.3.0': ['cp24-r1', '49d1aaa4af21c4c89f2e8bd38a69e68705284d2e9031859068b5fe9eed34446c'],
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
const patched = tag === 'v0.3.1';
const filmPaths = patched || tag === 'v0.3.0';
const previous = join(root, 'release/v0.3.0');
const verifyOnly = command === 'verify-rebuild';
const proof = join(root, 'docs/evidence', patched || verifyOnly ? 'I-09' : filmPaths ? 'I-06' : 'I-04');
const rebuildRoot = rebuild?.startsWith('rebuild-i06-')
  ? 'C:/Users/q_ice/AppData/Local/XetopiaTools/i06-work' : proof;
const version = rebuild ? join(rebuildRoot, rebuild, tag) : join(root, 'release', tag);
assert(version !== original || command === 'notes' || verifyOnly, '초판 원본에는 쓸 수 없습니다. rebuild-이름을 지정하세요.');
const web = join(version, 'web'), windows = join(version, 'windows');
const evidence = rebuild ? join(rebuildRoot, rebuild, 'evidence') : proof;
const checkpoint = join(root, 'game/checkpoints', checkpointId), audio = join(root, 'game/audio');
const exe = join(windows, 'XETOPIA 시작.exe');
const archive = join(version, `XETOPIA-${tag}-Windows.zip`);
// 이전 판의 독립 재생성은 같은 출력 함수를 쓰되 파일을 메모리에만 만든다.
const regenerated = new Map();
function write(to, content) {
  if (verifyOnly) {
    assert(!regenerated.has(to));
    regenerated.set(to, Buffer.from(content));
  } else {
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, content, { flag: 'wx' });
  }
}
function copy(from, to) {
  if (verifyOnly) return write(to, readFileSync(from));
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to, constants.COPYFILE_EXCL);
}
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
    } else if (filmPaths && /^assets\/V\d\d-.*\.mp4$/.test(name)) {
      copy(src, join(web, 'media/film/s1', name.slice(7, 10) + '.mp4'));
    } else if (filmPaths && /^assets\/game-.*\.js$/.test(name)) {
      let code = read(src);
      for (const {path} of manifest.files.filter(f => /^assets\/V\d\d-.*\.mp4$/.test(f.path))) {
        code = replace(code, '`' + path.slice(7) + '`', '`../media/film/s1/' + path.slice(7, 10) + '.mp4`');
      }
      write(dest, code);
    } else copy(src, dest);
  }
  for (const name of ['events.mjs', 'runtime.mjs']) {
    const source = join(patched ? audio : join(filmPaths ? previous : original, 'web/audio'), name);
    const runtimeHash = patched ? '67d1d904fba99f5b674c9646760f7800468713919bb19c26b7543b84862db243'
      : filmPaths ? 'a84ae64ec2fecebb38f2397269d7aa82b9f70f9eb2e8ff659393117769805939'
      : 'd3e4bb9986258f49db89f5a36d8c718bba6edc352888036b3569cb287b4a69c4';
    assert.equal(hash('sha256', readFileSync(source)), name === 'runtime.mjs' ? runtimeHash
      : 'bf6e0afdf2c8b9ebf36f98486e213b4c9495e393853969f3dfc7202e9f7569dd');
    copy(source, join(web, 'audio', name));
  }
  const media = new Set(Object.values(EVENTS).flatMap(event => Object.values(event.files)));
  const assets = JSON.parse(read(join(audio, 'assets.json'))).assets;
  const expected = new Map(Object.values(assets).flatMap(asset => Object.values(asset.formats).map(fmt => [fmt.file, fmt.processedSha256])));
  for (const name of media) {
    assert.equal(hash('sha256', readFileSync(join(audio, name))), expected.get(name));
    copy(join(audio, name), join(web, 'audio', name));
  }
  copy(join(original, 'web/credits/Phaser.txt'), join(web, 'credits/Phaser.txt'));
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
  if (!verifyOnly) for (const dir of [web, windows]) assert(!existsSync(dir), '기존 결과를 보존합니다. ' + dir);
  const before = snapshot();
  if (!verifyOnly) write(join(evidence, 'checkpoint-before.json'), JSON.stringify(before, null, 2) + '\n');
  buildWeb();
  if (tag !== 'v0.1.0') write(join(version, '.gitignore'), '/windows/\n/XETOPIA-' + tag + '-Windows.zip\n');
  for (const name of ['시작하기.txt', ...files(join(original, 'guide')).map(f => 'guide/' + f)]) {
    if (patched && name === '시작하기.txt') {
      write(join(version, name), replace(read(join(previous, name)),
        '열리면 오프닝을 보세요.', '열리면 소리 크기를 맞추고 ‘시작하기’를 누르세요.'));
    } else if (patched) copy(join(previous, name), join(version, name));
    else if (tag !== 'v0.1.0' && name === 'guide/opening.png') {
      const movie = files(checkpoint).find(n => /^assets\/V00-.*\.mp4$/.test(n));
      // 새 오프닝 본편에서 안내용 그림 한 장만 뽑는다.
      const frame = execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-ss', '3', '-i', join(checkpoint, movie),
        '-frames:v', '1', '-threads', '1', '-c:v', 'png', '-f', 'image2pipe', 'pipe:1'], {maxBuffer: 10_000_000});
      write(join(version, name), frame);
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
  if (tag === 'v0.3.0') {
    const previous = read(join(root, 'release/v0.2.0/RELEASE_NOTES_KO.md'));
    const newline = previous.includes('\r\n') ? '\r\n' : '\n';
    const changes = [
      '## 이번 판에서 달라진 점', '',
      '- 영상 25편의 이야기와 그림이 바뀌었어요. 종이를 겹친 듯한 그림 아래에 큰 자막이 나와 읽기 쉬워요.',
      '- 영상 소리를 새로 만들었어요. 화면에서 움직이는 것에서만 효과음이 나요.',
      '- 영상이 나와도 맵 음악은 작게 이어져요. 다른 맵으로 이동하는 영상에서는 다음 맵 음악으로 자연스럽게 넘어가요.',
      '- M을 눌러 소리를 꺼 두면 영상도 소리 없이 나와요.',
      '- 갸루 첫 퀴즈에서 보기를 고르고 정답을 확인하는 표시가 더 또렷해졌어요. 아카리에서는 도움말을 찾기 쉽고, 전구를 놓으면 빛과 숫자벽의 반응을 더 잘 볼 수 있어요.',
      '- 오프닝, 맵 이동 3편, 보스 입장, 엔딩까지 6편은 처음 한 번 끝까지 봐 주세요. 나머지는 오른쪽 아래 **건너뛰기** 버튼이나 **Esc**로 넘길 수 있어요. 새로고침하면 첫 시청 기록도 초기화돼요.', '', ''
    ].join(newline);
    notes = 'v0.3.0은 축제용 임시 최종판입니다.' + newline + newline + previous.replaceAll('v0.2.0', tag)
      .replace('셀 그림 오프닝', '종이를 겹친 듯한 오프닝')
      .replace(/## 이번 판에서 달라진 점[\s\S]+?(?=## 무엇을 할 수 있나요\?)/, changes);
  }
  if (patched) {
    notes = read(join(previous, 'RELEASE_NOTES_KO.md'));
    const introduction = [
      'v0.3.1은 v0.3.0을 고친 임시 최종판입니다.', '', '## v0.3.1에서 달라진 점', '',
      '- 게임을 열면 소리 크기를 맞추는 화면이 먼저 나와요. 게임 소리를 들어 보고 크기를 맞춘 뒤 **시작하기**를 누르면 오프닝이 시작돼요.',
      '- 퀴즈를 맞히고 영상이 나올 때 상자와 보상 소리가 뚝 끊기던 문제를 고쳤어요. 이제 영상이 끝나고 맵으로 돌아오면 들려요.',
      '- 스도쿠 안내에서 “클릭해 보세요” 말풍선이 모서리 칸을 가리던 문제를 고쳤어요.',
    ].join(notes.includes('\r\n') ? '\r\n' : '\n');
    notes = notes.replaceAll('v0.3.0', tag);
    notes = replace(notes, tag + '은 축제용 임시 최종판입니다.', introduction);
    notes = replace(notes, '이번 판에서 달라진 점', 'v0.3.0에서 달라진 점');
    notes = replace(notes, '열리면 오프닝을 보세요', '열리면 소리 크기를 맞추고 시작하기를 누르세요');
    notes = replace(notes, '아래는 새 오프닝의 한 장면이에요. 화면에 ‘▶ 오프닝 보기’가 나타나면 눌러 주세요.',
      '게임 소리를 들어 보고 크기를 맞춘 뒤 **시작하기**를 누르세요. 아래는 그다음에 나오는 오프닝의 한 장면이에요.');
  }
  write(join(version, 'RELEASE_NOTES_KO.md'), notes);
  if (verifyOnly) return;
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

function verifyRebuild() {
  assert(!patched && !rebuild);
  build();
  const expected = [...files(web).map(name => 'web/' + name),
    ...files(join(version, 'guide')).map(name => 'guide/' + name), '시작하기.txt', 'RELEASE_NOTES_KO.md'];
  if (tag !== 'v0.1.0') expected.push('.gitignore');
  assert.deepEqual([...regenerated.keys()].map(p => relative(version, p).replaceAll('\\', '/')).sort(), expected.sort());
  for (const name of expected) assert(regenerated.get(join(version, name)).equals(readFileSync(join(version, name))), name);
  // 세 판의 SEA 진입 코드와 Node 버전은 같다. 이번 빌드에서 생성한 EXE를 쓴다.
  const windowsFiles = new Map([['XETOPIA 시작.exe', readFileSync(join(root, 'release/v0.3.1/windows/XETOPIA 시작.exe'))]]);
  for (const name of expected.filter(n => n.startsWith('web/') || n === '시작하기.txt'))
    windowsFiles.set('자료/' + name, regenerated.get(join(version, name)));
  const zip = zipBytes([...windowsFiles.keys()].sort(), name => windowsFiles.get(name));
  const historic = tag === 'v0.1.0' ? 'R-01' : tag === 'v0.2.0' ? 'I-04' : 'I-06';
  const expectedZip = JSON.parse(read(join(root, 'docs/evidence', historic, 'windows-zip.json'))).zipSha256;
  if (tag === 'v0.3.0') assert.equal(expectedZip, '1c7d807a0d0af48f0acd89b8443d2a6bbe38b1de0c123c7fa613f40d095d5873');
  const zipSha256 = hash('sha256', zip);
  assert.equal(zipSha256, expectedZip);
  const report = { tag, checkpointId, digest, publicFilesCompared: expected.length, windowsFiles: windowsFiles.size,
    zipBytes: zip.length, zipSha256, identical: true, temporaryStorage: 'memory' };
  writeFileSync(join(proof, tag + '-rebuild.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report));
}

switch (command) {
  case 'verify-rebuild': verifyRebuild(); break;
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
  default: throw Error('사용법: node tools/release/build.mjs <build|zip|preserve|notes|verify-rebuild> <버전> <체크포인트> [rebuild-이름]');
}
