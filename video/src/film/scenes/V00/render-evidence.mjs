import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderStill} from '@remotion/renderer';
import {ROOT, OUTPUT, acquireLock, command, contract, hash, writeNew} from '../../../../scripts/render-scene.mjs';

const mode = process.argv[2] ?? 'preview', plan = contract('V00');
const preview = mode === 'preview';
if (!preview && !/^r[1-9]\d*$/.test(mode)) throw Error('Expected preview or r<number>');
const base = path.join(OUTPUT, 'V00'), parent = path.join(base, 'previews');
let directory;
if (preview) {
  fs.mkdirSync(parent, {recursive: true});
  const ns = fs.readdirSync(parent).filter(p => /^r\d+$/.test(p)).map(p => Number(p.slice(1)));
  directory = path.join(parent, `r${Math.max(0, ...ns) + 1}`); fs.mkdirSync(directory);
} else directory = path.join(base, mode);
const browserPath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
if (!fs.existsSync(browserPath)) throw Error('Existing browser required; downloads are forbidden');
const release = acquireLock();
let browser;
try {
  const serveUrl = path.join(directory, 'bundle');
  if (preview) await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), rootDir: ROOT, outDir: serveUrl,
    publicDir: path.join(ROOT, 'public'), enableCaching: false, gitSource: null, askAIEnabled: false, interactivityEnabled: false});
  browser = await openBrowser('chrome', {browserExecutable: browserPath});
  const common = {serveUrl, browserExecutable: browserPath, puppeteerInstance: browser,
    onDownload: () => {throw Error('Remote download forbidden');}, onBrowserDownload: () => {throw Error('Browser download forbidden');}};
  const composition = (await getCompositions(common)).find(c => c.id === 'FILM-V00');
  const rows = [];
  const capture = async (frame, name) => {
    let evidence;
    await renderStill({...common, composition, frame, output: path.join(directory, name), imageFormat: 'png', overwrite: false,
      envVariables: {V00_CAPTURE: '1'}, onBrowserLog: log => {
        if (log.text.startsWith('V00_FRAME ')) evidence = JSON.parse(log.text.slice(10));
        else if (log.type === 'error') console.error(log.text);
      }});
    if (!evidence) throw Error(`Missing evidence: ${frame}`);
    rows.push({frame, name, ...evidence, sha256: hash(path.join(directory, name))});
  };
  const tile = (pattern, count, columns, file, width = 320, height = 200) => command('ffmpeg', ['-nostdin', '-v', 'error', '-n',
    '-framerate', '1', '-start_number', '0', '-i', path.join(directory, pattern), '-vf',
    `scale=${width}:${height},tile=${columns}x${Math.ceil(count / columns)}:nb_frames=${count}:padding=4:margin=4:color=0x18221f`,
    '-frames:v', '1', '-threads', '1', path.join(directory, file)]);
  if (preview) {
    for (let i = 0; i < plan.cuts.length; i++) {
      const cut = plan.cuts[i]; await capture(cut.start + Math.floor(cut.frames * .6), `preview-${String(i).padStart(2, '0')}.png`);
      console.log(`PREVIEW ${cut.cutId}`);
    }
    await capture(1814, 'last_frame.png');
    tile('preview-%02d.png', 14, 3, 'preview-contact.png');
  } else {
    fs.mkdirSync(path.join(directory, 'evidence'));
    for (let i = 0; i < 4; i++) await capture([100, 315, 539, 600][i], `evidence/age-${i}.png`);
    for (let i = 0; i < 7; i++) await capture([100, 180, 315, 429, 600, 720, 799][i], `evidence/blank-${i}.png`);
    for (let i = 0; i < 55; i++) {
      await capture(660 + i * 6, `evidence/ai-${String(i).padStart(2, '0')}.png`);
      if (i % 10 === 0) console.log(`AI CONTACT ${i + 1}/55`);
    }
    for (let i = 0; i < 9; i++) await capture(1373 + i, `evidence/swap-${i}.png`);
    for (const frame of [1050, 1162, 1290, 1545]) await capture(frame, `evidence/coverage-${frame}.png`);
    for (const frame of [1783, 1784, 1785, 1813]) await capture(frame, `evidence/handoff-${frame}.png`);
    await capture(1814, 'last_frame.png');
    tile('evidence/age-%d.png', 4, 4, 'age_context.png');
    tile('evidence/blank-%d.png', 7, 4, 'blank_context.png');
    tile('evidence/ai-%02d.png', 55, 5, 'ai_context.png', 240, 150);
    tile('evidence/swap-%d.png', 9, 3, 'swap_context.png');
    const expected = '9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7';
    const actual = hash(path.join(directory, 'last_frame.png'));
    writeNew(path.join(directory, 'last-frame-check.json'), {frame: 1814, expected, actual, pass: actual === expected, method: 'Fresh FILM-V00 renderStill, no copying or replacement'});
    fs.writeFileSync(path.join(directory, 'last_frame.sha256'), `${actual} *last_frame.png\n`, {flag: 'wx'});
  }
  writeNew(path.join(directory, 'v00-frame-evidence.json'), rows);
  console.log(`EVIDENCE ${path.relative(ROOT, directory)}; ${rows.length} stills; last SHA ${hash(path.join(directory, 'last_frame.png'))}`);
} finally {try {if (browser) await browser.close({silent: true});} finally {release();}}
