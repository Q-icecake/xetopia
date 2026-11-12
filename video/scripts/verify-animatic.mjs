import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {makeTimeline} from '../src/animatic/timeline.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.dirname(root);
const out = path.join(root, 'out/animatic-v4');
const expectedHash = '55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e';
const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const storyPath = path.join(root, 'src/story/story-v4.json');
const sourcePath = path.join(repo, 'docs/planning/XETOPIA_STORY_V4.json');
const story = read(storyPath);
const cuts = makeTimeline(story);
const checks = [];
const check = (id, pass, details) => checks.push({id, pass, details});
check('story-byte-copy', hash(storyPath) === expectedHash && hash(sourcePath) === expectedHash && fs.readFileSync(sourcePath).equals(fs.readFileSync(storyPath)), {sourceSha256: hash(sourcePath), copySha256: hash(storyPath), expectedHash});
check('timeline-contract', cuts.at(-1).endFrame + 1 === 10110 && story.scenes.length === 25 && cuts.length === 75, {expected: {frames: 10110, scenes: 25, cuts: 75}, actual: {frames: cuts.at(-1).endFrame + 1, scenes: story.scenes.length, cuts: cuts.length}});
const sceneSums = story.scenes.map(scene => ({sceneId: scene.sceneId, frames: scene.frames, cutFrames: scene.cuts.reduce((sum, cut) => sum + cut.frames, 0)}));
check('scene-frame-sums', sceneSums.every(scene => scene.frames === scene.cutFrames), sceneSums);
const timing = read(path.join(out, 'timing.json'));
check('timing-artifact', JSON.stringify(timing.cuts) === JSON.stringify(cuts), {cuts: timing.cuts.length, frameConvention: timing.frameConvention});
const failures = cuts.filter(cut => cut.typingEndFrame !== null && cut.typingEndFrame + 45 > cut.endFrame);
check('dialogue-hold-45-frames', failures.length === 0, {requiredHoldFrames: 45, failureCount: failures.length, failures: failures.map(({sceneId, cutId, characterCount, typingEndFrame, endFrame, holdFrames}) => ({sceneId, cutId, characterCount, typingEndFrame, endFrame, holdFrames, missingFrames: 45 - holdFrames}))});
function probe(filename) {
  const result = spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', path.join(out, filename)], {encoding: 'utf8', windowsHide: true});
  return result.status === 0 ? JSON.parse(result.stdout) : {error: result.stderr || String(result.error)};
}
for (const [filename, expectedSeconds, expectedFrames] of [['A4_ALL.mp4', 337, 10110], ['A4_V00.mp4', 60, 1800]]) {
  const metadata = probe(filename);
  const video = metadata.streams?.find(stream => stream.codec_type === 'video');
  const actual = {width: video?.width, height: video?.height, codec: video?.codec_name, fps: video?.avg_frame_rate, duration: Number(metadata.format?.duration), frames: Number(video?.nb_frames), audioStreams: metadata.streams?.filter(stream => stream.codec_type === 'audio').length};
  const formatOK = actual.width === 960 && actual.height === 600 && actual.codec === 'h264' && actual.fps === '30/1' && actual.audioStreams === 0;
  check(`media-${filename}`, formatOK && Math.abs(actual.duration - expectedSeconds) <= .05 && actual.frames === expectedFrames, {expectedSeconds, expectedFrames, actual, error: metadata.error});
}
const sourceFiles = [];
function walk(dir) {
  for (const item of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, item.name);
    if (item.isDirectory()) walk(p); else sourceFiles.push(p);
  }
}
walk(path.join(root, 'src/animatic'));
walk(path.join(root, 'scripts'));
const leaks = [];
for (const p of sourceFiles) {
  const content = fs.readFileSync(p, 'utf8');
  for (const scene of story.scenes) for (const cut of scene.cuts) {
    if (content.includes(cut.visualAction)) leaks.push({path: path.relative(root, p), cutId: cut.cutId, kind: 'visualAction'});
    for (const line of cut.lines) if (line.text && content.includes(line.text)) leaks.push({path: path.relative(root, p), cutId: cut.cutId, kind: 'dialogue'});
  }
}
check('no-inline-story-strings', leaks.length === 0, {scannedFiles: sourceFiles.map(p => path.relative(root, p)), leaks});
const typecheck = spawnSync('cmd.exe', ['/d', '/c', 'npm.cmd run typecheck'], {cwd: root, encoding: 'utf8', windowsHide: true});
check('typecheck', typecheck.status === 0, {command: 'npm.cmd run typecheck', cwd: root, exitCode: typecheck.status, stdout: typecheck.stdout, stderr: typecheck.stderr});
const snapshot = read(path.join(out, 'preservation-before.json'));
const editable = new Set(['video/src/Root.tsx', 'video/package.json', 'video/tsconfig.json']);
const changedProtected = snapshot.records.filter(item => !editable.has(item.path) && (!fs.existsSync(path.join(repo, item.path)) || hash(path.join(repo, item.path)) !== item.sha256));
check('protected-file-hashes', changedProtected.length === 0, {checked: snapshot.records.length - editable.size, changed: changedProtected});
const originalRoot = snapshot.original['video/src/Root.tsx'];
const currentRoot = fs.readFileSync(path.join(root, 'src/Root.tsx'), 'utf8');
const strippedRoot = currentRoot.replace(/import \{AnimaticCompositions\} from '\.\/animatic\/Animatic';\r?\n/, '').replace(/  <AnimaticCompositions \/>\r?\n/, '');
const originalPackage = JSON.parse(snapshot.original['video/package.json']);
const currentPackage = read(path.join(root, 'package.json'));
for (const key of ['sync:story', 'render:animatic', 'verify:animatic']) delete currentPackage.scripts[key];
const originalConfig = JSON.parse(snapshot.original['video/tsconfig.json']);
const currentConfig = read(path.join(root, 'tsconfig.json'));
delete currentConfig.compilerOptions.resolveJsonModule;
check('allowed-existing-file-edits', strippedRoot.replaceAll('\r\n', '\n') === originalRoot.replaceAll('\r\n', '\n') && JSON.stringify(currentPackage) === JSON.stringify(originalPackage) && JSON.stringify(currentConfig) === JSON.stringify(originalConfig), {scope: 'Root registration/import only; package scripts additions only; resolveJsonModule only'});
const stills = fs.readdirSync(path.join(out, 'stills')).filter(name => /^cut-\d{3}\.png$/.test(name));
const contacts = Array.from({length: Math.ceil(cuts.length / 25)}, (_, i) => `contact_${i + 1}.png`);
check('contact-sheets', stills.length === cuts.length && contacts.every(name => fs.existsSync(path.join(out, name))), {stillCount: stills.length, cutCount: cuts.length, contacts, sampleRule: 'floor(cut.frames * 0.8), relative to cut start; source render, not video seek'});
const renderPaths = [];
function walkInputs(dir) {
  for (const item of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, item.name);
    if (item.isDirectory()) walkInputs(p); else renderPaths.push(p);
  }
}
walkInputs(path.join(root, 'src'));
renderPaths.push(path.join(root, 'package.json'), path.join(root, 'package-lock.json'), path.join(root, 'tsconfig.json'));
const inputs = renderPaths.sort().map(p => ({path: path.relative(root, p).replaceAll('\\', '/'), sha256: hash(p)}));
const inputHash = createHash('sha256').update(JSON.stringify(inputs)).digest('hex').slice(0, 12);
const inputManifest = path.join(out, `render-inputs-${inputHash}.json`);
check('render-source-hashes', fs.existsSync(inputManifest) && JSON.stringify(read(inputManifest)) === JSON.stringify(inputs), {inputHash, files: inputs.length});
const result = {status: checks.every(item => item.pass) ? 'PASS' : 'FAIL', checks};
fs.writeFileSync(path.join(out, 'verify.json'), JSON.stringify(result, null, 2) + '\n', {flag: 'wx'});
for (const item of checks) console.log(`${item.pass ? 'PASS' : 'FAIL'} ${item.id}`);
console.log(`VERIFY ${result.status}; ${checks.filter(item => item.pass).length}/${checks.length} passed`);
if (result.status !== 'PASS') process.exitCode = 1;
