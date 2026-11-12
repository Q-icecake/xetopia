import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill, renderMedia} from '@remotion/renderer';
import {makeTimeline} from '../src/animatic/timeline.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'out/animatic-v4');
const browserExecutable = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const mode = process.argv.includes('--stills') ? 'stills' : process.argv.includes('--media') ? 'media' : 'all';
const story = JSON.parse(fs.readFileSync(path.join(root, 'src/story/story-v4.json'), 'utf8'));
const timeline = makeTimeline(story);
const sha = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
fs.mkdirSync(out, {recursive: true});
const lockPath = path.join(out, 'render.lock');
const lock = fs.openSync(lockPath, 'wx');
fs.writeFileSync(lock, JSON.stringify({pid: process.pid, mode}));
const writeNewOrEqual = (p, value) => {
  const text = JSON.stringify(value, null, 2) + '\n';
  if (fs.existsSync(p)) {
    if (fs.readFileSync(p, 'utf8') !== text) throw Error(`Preserve changed output: ${p}`);
  } else fs.writeFileSync(p, text, {flag: 'wx'});
};
const run = (command, args) => {
  const result = spawnSync(command, args, {encoding: 'utf8', windowsHide: true});
  if (result.status !== 0) throw Error(`${command}: ${result.stderr || result.error}`);
  return result.stdout;
};
let browser;
try {
  if (!fs.existsSync(browserExecutable)) throw Error('Installed Chrome missing; downloading is forbidden');
  const inputPaths = [];
  function walk(dir) {
    for (const item of fs.readdirSync(dir, {withFileTypes: true})) {
      const p = path.join(dir, item.name);
      if (item.isDirectory()) walk(p); else inputPaths.push(p);
    }
  }
  walk(path.join(root, 'src'));
  inputPaths.push(path.join(root, 'package.json'), path.join(root, 'package-lock.json'), path.join(root, 'tsconfig.json'));
  const inputs = inputPaths.sort().map(p => ({path: path.relative(root, p).replaceAll('\\', '/'), sha256: sha(p)}));
  const inputHash = createHash('sha256').update(JSON.stringify(inputs)).digest('hex').slice(0, 12);
  writeNewOrEqual(path.join(out, `render-inputs-${inputHash}.json`), inputs);
  writeNewOrEqual(path.join(out, 'timing.json'), {
    fps: story.fps, frameConvention: 'zero-based inclusive start/end; first glyph at local frame 6; subsequent glyph i at 6+ceil(i*2.5); hold excludes final glyph appearance frame',
    totalFrames: timeline.at(-1).endFrame + 1, sceneCount: story.scenes.length, cutCount: timeline.length, cuts: timeline,
  });
  const serveUrl = path.join(out, `bundle-${inputHash}`);
  if (!fs.existsSync(path.join(serveUrl, 'index.html'))) {
    await bundle({entryPoint: path.join(root, 'src/index.ts'), rootDir: root, outDir: serveUrl,
      publicDir: path.join(root, 'public'), enableCaching: false, gitSource: null,
      askAIEnabled: false, interactivityEnabled: false});
    console.log('BUNDLE complete (local dependencies; Git metadata disabled)');
  }
  browser = await openBrowser('chrome', {browserExecutable});
  const common = {serveUrl, browserExecutable, puppeteerInstance: browser,
    onDownload: () => {throw Error('Remote asset downloads forbidden');}};
  const all = await selectComposition({...common, id: 'A4-ALL'});
  if (all.width !== 960 || all.height !== 600 || all.fps !== 30 || all.durationInFrames !== 10110) throw Error('Full composition contract mismatch');
  if (mode !== 'media') {
    const stillDir = path.join(out, 'stills');
    fs.mkdirSync(stillDir, {recursive: true});
    for (let i = 0; i < timeline.length; i++) {
      const cut = timeline[i];
      const output = path.join(stillDir, `cut-${String(i + 1).padStart(3, '0')}.png`);
      if (fs.existsSync(output)) throw Error(`Preserve existing still: ${output}`);
      await renderStill({...common, composition: all, frame: cut.sampleFrame, output, imageFormat: 'png', overwrite: false});
      console.log(`STILL ${i + 1}/${timeline.length} ${cut.cutId} frame=${cut.sampleFrame}`);
    }
    for (let i = 0; i < Math.ceil(timeline.length / 25); i++) {
      const count = Math.min(25, timeline.length - i * 25);
      run('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-framerate', '1', '-start_number', String(i * 25 + 1),
        '-i', path.join(stillDir, 'cut-%03d.png'), '-vf', `scale=384:240,tile=5x5:nb_frames=${count}:padding=4:margin=4:color=0x141922`,
        '-frames:v', '1', '-threads', '1', path.join(out, `contact_${i + 1}.png`)]);
      console.log(`CONTACT ${i + 1}`);
    }
  }
  if (mode !== 'stills') {
    for (const [id, filename] of [['A4-ALL', 'A4_ALL.mp4'], ['A4-V00', 'A4_V00.mp4']]) {
      const composition = id === 'A4-ALL' ? all : await selectComposition({...common, id});
      const outputLocation = path.join(out, filename);
      if (fs.existsSync(outputLocation)) throw Error(`Preserve existing video: ${outputLocation}`);
      let previous = -1;
      const start = Date.now();
      await renderMedia({...common, composition, codec: 'h264', pixelFormat: 'yuv420p', crf: 18,
        outputLocation, concurrency: 1, muted: true, enforceAudioTrack: false, overwrite: false,
        onProgress: p => {
          const percent = Math.floor(p.progress * 100);
          if (percent !== previous) {previous = percent; console.log(`RENDER ${id} ${percent}% elapsed=${((Date.now() - start) / 1000).toFixed(1)}s`);}
        }});
      console.log(`VIDEO ${filename} frames=${composition.durationInFrames}`);
    }
  }
  console.log(`RENDER_STAGE PASS mode=${mode}`);
} finally {
  if (browser) await browser.close({silent: true});
  fs.closeSync(lock);
  fs.unlinkSync(lockPath);
}
