import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash, randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {parse} from '@babel/parser';
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderMedia, renderStill, makeCancelSignal} from '@remotion/renderer';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUTPUT = path.join(ROOT, 'out/film-v4');
export const STORY_SHA = '55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e';
const BROWSER = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
export const writeNew = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', {flag: 'wx'});
export function walk(directory) {
  return fs.readdirSync(directory, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name))
    .flatMap(item => item.isDirectory() ? walk(path.join(directory, item.name)) : [path.join(directory, item.name)]);
}
export function inputs() {
  const files = ['src', 'public', 'scripts'].flatMap(dir => walk(path.join(ROOT, dir)));
  files.push(...['package.json', 'package-lock.json', 'tsconfig.json', 'remotion.config.ts'].map(p => path.join(ROOT, p)));
  files.push(...['gyaru', 'island'].map(name => path.join(ROOT, `../game/art/runtime/${name}-frames.json`)));
  return files.sort().map(file => ({path: path.relative(ROOT, file).replaceAll('\\', '/'), sha256: hash(file)}));
}
export function registryIds() {
  const file = path.join(ROOT, 'src/film/registry.ts');
  const ast = parse(fs.readFileSync(file, 'utf8'), {sourceType: 'module', plugins: ['typescript']});
  let ids;
  function visit(node) {
    if (node.type === 'VariableDeclarator' && node.id?.name === 'registry') {
      if (node.init?.type !== 'ObjectExpression') throw Error('Registry must be an object with literal cut ID keys');
      ids = node.init.properties.map(p => {
        if (p.type !== 'ObjectProperty' || p.computed || !['Identifier', 'StringLiteral'].includes(p.key.type)) throw Error('Registry key must be a literal cut ID');
        return p.key.name ?? p.key.value;
      });
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.filter(v => v && typeof v.type === 'string').forEach(visit);
      else if (value && typeof value.type === 'string') visit(value);
    }
  }
  visit(ast);
  if (!ids) throw Error('Registry declaration missing');
  return ids;
}
export function contract(id) {
  if (!/^(ALL|GALLERY|V(?:0\d|1\d|2[0-4]))$/.test(id ?? '')) throw Error('Expected V00..V24, ALL, or GALLERY');
  const storyFile = path.join(ROOT, 'src/story/story-v4.json');
  if (hash(storyFile) !== STORY_SHA) throw Error('Story SHA-256 mismatch');
  const story = read(storyFile), illustrated = registryIds();
  let fullCursor = 0;
  const allCuts = story.scenes.flatMap(scene => {
    let offset = 0;
    if (scene.frames !== scene.cuts.reduce((n, c) => n + c.frames, 0)) throw Error(`Scene duration mismatch: ${scene.sceneId}`);
    return scene.cuts.map(cut => {
      const row = {...cut, sceneId: scene.sceneId, sceneOffset: offset, fullStart: fullCursor, mode: illustrated.includes(cut.cutId) ? 'art' : 'animatic'};
      fullCursor += cut.frames; offset += cut.frames;
      return row;
    });
  });
  if (story.fps !== 30 || fullCursor !== 10110 || allCuts.length !== 76 || story.scenes.length !== 25) throw Error('Story contract mismatch');
  if (illustrated.some(c => !allCuts.some(cut => cut.cutId === c))) throw Error('Unknown cut in registry');
  let cursor = 0;
  const selected = id === 'GALLERY' ? [
    {cutId: 'Characters', frames: 150, mode: 'gallery'}, {cutId: 'Props-Text-Motion', frames: 150, mode: 'gallery'},
  ] : allCuts.filter(c => id === 'ALL' || c.sceneId === id);
  const cuts = selected.map(c => {const row = {...c, start: cursor, end: cursor + c.frames - 1}; cursor += c.frames; return row;});
  return {id, compositionId: id === 'GALLERY' ? 'KIT-GALLERY' : `FILM-${id}`, frames: cursor, cuts, allCuts, illustrated, story};
}
export function acquireLock() {
  fs.mkdirSync(OUTPUT, {recursive: true});
  const file = path.join(OUTPUT, 'render.lock'), owner = {pid: process.pid, nonce: randomUUID(), startedAt: new Date().toISOString()};
  let fd;
  try {fd = fs.openSync(file, 'wx');} catch (error) {
    if (error.code === 'EEXIST') throw Error('Render lock exists. Existing render/output is preserved; no concurrent render started.');
    throw error;
  }
  fs.writeFileSync(fd, JSON.stringify(owner)); fs.closeSync(fd);
  return () => {if (fs.existsSync(file) && read(file).nonce === owner.nonce) fs.unlinkSync(file);};
}
function nextRun(id) {
  const parent = path.join(OUTPUT, id); fs.mkdirSync(parent, {recursive: true});
  const numbers = fs.readdirSync(parent).filter(n => /^r\d+$/.test(n)).map(n => Number(n.slice(1)));
  const run = `r${Math.max(0, ...numbers) + 1}`, directory = path.join(parent, run);
  fs.mkdirSync(directory); return {run, directory};
}
export function command(executable, args, options = {}) {
  const result = spawnSync(executable, args, {cwd: ROOT, encoding: 'utf8', windowsHide: true, ...options});
  if (result.status !== 0) throw Error(`${executable} failed: ${result.error?.message ?? result.stderr ?? result.stdout}`);
  return result.stdout;
}
export async function renderScene(id, {stills = true} = {}) {
  if (path.resolve(process.cwd()) !== ROOT) throw Error('Run npm.cmd scripts from video/');
  const plan = contract(id);
  if (!fs.existsSync(BROWSER)) throw Error('Installed Chrome missing; downloads are forbidden');
  const release = acquireLock();
  let browser, directory;
  const {cancelSignal, cancel} = makeCancelSignal();
  const stop = () => cancel();
  process.once('SIGINT', stop); process.once('SIGTERM', stop);
  try {
    const allocated = nextRun(id); directory = allocated.directory;
    const inputManifest = inputs();
    writeNew(path.join(directory, 'render-inputs.json'), inputManifest);
    writeNew(path.join(directory, 'plan.json'), {...plan, story: undefined, allCuts: undefined,
      run: allocated.run, stills, sampleRule: 'floor(cut.frames * ratio), ratio 0.1/0.5/0.9, zero-based local frame',
      browser: BROWSER, concurrency: 1, width: 960, height: 600, fps: 30, storySha256: STORY_SHA});
    const serveUrl = path.join(directory, 'bundle');
    await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), rootDir: ROOT, outDir: serveUrl,
      publicDir: path.join(ROOT, 'public'), enableCaching: false, gitSource: null,
      askAIEnabled: false, interactivityEnabled: false});
    console.log(`BUNDLE ${id}/${allocated.run}; local dependencies, Git metadata disabled`);
    browser = await openBrowser('chrome', {browserExecutable: BROWSER});
    const common = {serveUrl, browserExecutable: BROWSER, puppeteerInstance: browser,
      onDownload: () => {throw Error('Remote asset download forbidden');},
      onBrowserDownload: () => {throw Error('Browser download forbidden');}};
    const compositions = await getCompositions(common);
    writeNew(path.join(directory, 'compositions.json'), compositions.map(({id, width, height, fps, durationInFrames}) => ({id, width, height, fps, durationInFrames})));
    const composition = compositions.find(c => c.id === plan.compositionId);
    if (!composition || composition.width !== 960 || composition.height !== 600 || composition.fps !== 30 || composition.durationInFrames !== plan.frames) throw Error('Composition metadata mismatch');
    const stillDir = path.join(directory, 'stills'); fs.mkdirSync(stillDir);
    const evidence = [], samples = [];
    const capture = async (frame, filename, info) => {
      let data;
      await renderStill({...common, cancelSignal, composition, frame, output: path.join(directory, filename),
        imageFormat: 'png', overwrite: false, envVariables: {T01_CAPTURE: '1'}, onBrowserLog: log => {
          if (log.text.startsWith('T01_FRAME ')) {const item = JSON.parse(log.text.slice(10)); if (item.frame === frame) data = item;}
          else if (log.type === 'error') throw Error(log.text);
        }});
      if (!data) throw Error(`Missing DOM evidence at frame ${frame}`);
      if (data.text.some(t => t.overflow)) {
        writeNew(path.join(directory, `failed-frame-${frame}.json`), data);
        throw Error(`Text exceeds its box or 16px safe area at frame ${frame}`);
      }
      evidence.push({...info, filename, ...data});
    };
    for (const cut of plan.cuts) {
      for (const ratio of [.1, .5, .9]) {
        const frame = cut.start + Math.min(cut.frames - 1, Math.floor(cut.frames * ratio));
        const filename = `stills/cut-${String(samples.length + 1).padStart(3, '0')}.png`;
        await capture(frame, filename, {cutId: cut.cutId, localFrame: frame - cut.start, ratio});
        samples.push({cutId: cut.cutId, frame, ratio, filename});
      }
      console.log(`STILLS ${cut.cutId} ${samples.length}/${plan.cuts.length * 3}`);
    }
    // Additional boundary evidence for authored cuts, never substituted for the three required stills.
    for (const cut of plan.cuts.filter(c => c.mode === 'art')) {
      let chars = cut.lines.reduce((n, line) => n + Array.from(line.text).length, 0);
      for (const localFrame of [...new Set([0, 4, Math.ceil((chars - 1) * 2.5), cut.frames - 30, cut.frames - 1])]) {
        await capture(cut.start + localFrame, `qa-${cut.cutId}-${localFrame}.png`, {cutId: cut.cutId, localFrame, qa: true});
      }
    }
    writeNew(path.join(directory, 'frame-evidence.json'), evidence);
    writeNew(path.join(directory, 'stills.json'), samples);
    for (let start = 0, sheet = 1; start < samples.length; start += 18, sheet++) {
      const count = Math.min(18, samples.length - start);
      command('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-framerate', '1', '-start_number', String(start + 1),
        '-i', path.join(stillDir, 'cut-%03d.png'), '-vf', `scale=320:200,tile=3x${Math.ceil(count / 3)}:nb_frames=${count}:padding=4:margin=4:color=0x18221f`,
        '-frames:v', '1', '-threads', '1', path.join(directory, `contact-${String(sheet).padStart(2, '0')}.png`)]);
    }
    let last = -1;
    const started = Date.now();
    await renderMedia({...common, cancelSignal, composition, codec: 'h264', crf: 18, pixelFormat: 'yuv420p',
      outputLocation: path.join(directory, `${plan.compositionId}.mp4`), concurrency: 1, muted: true,
      enforceAudioTrack: false, overwrite: false, onProgress: p => {
        const percent = Math.floor(p.progress * 100);
        if (percent !== last) {last = percent; console.log(`RENDER ${id} ${percent}% ${((Date.now() - started) / 1000).toFixed(1)}s`);}
      }});
    if (JSON.stringify(inputs()) !== JSON.stringify(inputManifest)) throw Error('Sources changed during render');
    const artifacts = fs.readdirSync(directory).filter(n => /\.(mp4|png)$/.test(n))
      .concat(samples.map(s => s.filename)).map(name => ({name, sha256: hash(path.join(directory, name))}));
    writeNew(path.join(directory, 'render-result.json'), {status: 'PASS', id, run: allocated.run,
      frames: plan.frames, composition: plan.compositionId, seconds: plan.frames / 30,
      artifacts, finishedAt: new Date().toISOString()});
    console.log(`RENDER PASS ${path.relative(ROOT, directory)} ${plan.frames} frames, ${samples.length} stills`);
    return directory;
  } catch (error) {
    if (directory && !fs.existsSync(path.join(directory, 'failed.json'))) writeNew(path.join(directory, 'failed.json'), {error: String(error), time: new Date().toISOString()});
    throw error;
  } finally {
    try {if (browser) await browser.close({silent: true});} finally {release();}
    process.removeListener('SIGINT', stop); process.removeListener('SIGTERM', stop);
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [id, ...flags] = process.argv.slice(2);
  try {
    if (flags.some(f => f !== '--stills')) throw Error('Usage: render-scene.mjs <V00..V24|ALL|GALLERY> [--stills]');
    // Both forms deliver MP4 + stills; --stills explicitly requests the review images (also required by default).
    await renderScene(id);
  } catch (error) {console.error(String(error)); process.exitCode = 1;}
}
