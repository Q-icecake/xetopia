import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn, spawnSync} from 'node:child_process';
import {ROOT, OUTPUT, STORY_SHA, command, contract, hash, inputs, read, walk, writeNew} from './render-scene.mjs';

// No answer/condition list exists in src/v00/verify-draft10.mjs. Do not invent puzzle answers.
// TODO(design): Supply the canonical eight-puzzle banned-string list before enabling this gate.
export const BANNED_STRINGS = null;
export const BANNED_SKIP_REASON = 'TODO(design): canonical eight-puzzle answer/condition list absent from video/src/v00/verify-draft10.mjs; source and rendered-string gate skipped.';

export function readingRows(story) {
  return story.scenes.flatMap(scene => scene.cuts.map(cut => {
    let offset = 0;
    const lines = cut.lines.map(line => {
      const count = Array.from(line.text).length, firstFrame = Math.ceil(offset * 2.5);
      offset += count;
      const lastFrame = count ? Math.ceil((offset - 1) * 2.5) : firstFrame;
      return {speaker: line.speaker, count, firstFrame, lastFrame, holdFrames: cut.frames - 1 - lastFrame};
    });
    return {sceneId: scene.sceneId, cutId: cut.cutId, frames: cut.frames, characterCount: offset,
      requiredFrames: offset ? Math.ceil((offset - 1) * 2.5) + 46 : 0, lines};
  }));
}
export async function motionMetrics(video, cut) {
  const frameBytes = 960 * 600, rows = [];
  let pending = Buffer.alloc(0), previous, previousMean = 0;
  await new Promise((resolve, reject) => {
    const ff = spawn('ffmpeg', ['-nostdin', '-v', 'error', '-i', video, '-an', '-vf',
      `trim=start_frame=${cut.start}:end_frame=${cut.end + 1},setpts=PTS-STARTPTS`,
      '-frames:v', String(cut.frames), '-pix_fmt', 'gray', '-f', 'rawvideo', 'pipe:1'], {windowsHide: true});
    let stderr = '';
    ff.stderr.on('data', b => stderr += b.toString()); ff.on('error', reject);
    ff.stdout.on('data', chunk => {
      pending = Buffer.concat([pending, chunk]);
      while (pending.length >= frameBytes) {
        const pixels = Buffer.from(pending.subarray(0, frameBytes)); pending = pending.subarray(frameBytes);
        let sum = 0, diff = 0;
        for (let i = 0; i < frameBytes; i++) {sum += pixels[i]; if (previous) diff += Math.abs(pixels[i] - previous[i]);}
        const mean = sum / frameBytes;
        rows.push({frame: cut.start + rows.length, mean, mad: previous ? diff / frameBytes : null,
          brightnessStep: previous ? Math.abs(mean - previousMean) : 0});
        previous = pixels; previousMean = mean;
      }
    });
    ff.on('close', code => code ? reject(Error(stderr || `ffmpeg ${code}`)) : resolve());
  });
  let run = 0, maximumStaticFrames = rows.length ? 1 : 0;
  const staticWindows = [], flashes = rows.filter(row => row.brightnessStep > 20).map(row => row.frame);
  for (let i = 1; i < rows.length; i++) {
    run = rows[i].mad <= .1 ? run + 1 : 0;
    maximumStaticFrames = Math.max(maximumStaticFrames, run + 1);
    if (run === 19) staticWindows.push({start: rows[i].frame - 19, end: rows[i].frame});
  }
  const maximumFlashesPerSecond = Math.max(0, ...rows.map(row => flashes.filter(f => f > row.frame - 30 && f <= row.frame).length));
  return {cutId: cut.cutId, expectedFrames: cut.frames, decodedFrames: rows.length, trailingBytes: pending.length,
    thresholdMAD: .1, maximumStaticFrames, staticWindows, brightnessThreshold: 20, flashes, maximumFlashesPerSecond,
    pass: rows.length === cut.frames && pending.length === 0 && staticWindows.length === 0 && maximumFlashesPerSecond < 3,
    method: 'Every adjacent full-resolution decoded grayscale frame; 20 frames = 19 MAD differences; absolute mean-luma step; rolling 30-frame windows', rows};
}
export async function verifyScene(id, requestedRun) {
  if (path.resolve(process.cwd()) !== ROOT) throw Error('Run npm.cmd scripts from video/');
  const plan = contract(id);
  if (id === 'GALLERY') throw Error('verify-scene accepts V00..V24 or ALL; gallery has render and DOM evidence');
  if (requestedRun && !/^r[1-9]\d*$/.test(requestedRun)) throw Error('Run must match r<number>');
  const parent = path.join(OUTPUT, id);
  const runs = fs.readdirSync(parent).filter(n => /^r[1-9]\d*$/.test(n)).sort((a, b) => Number(b.slice(1)) - Number(a.slice(1)));
  const selected = requestedRun ?? runs[0];
  if (!selected) throw Error('No render run exists');
  const directory = path.join(parent, selected), target = path.join(directory, 'verify.json');
  if (fs.existsSync(target)) throw Error('verify.json already exists; preserve it and render a new run for changed inputs');
  if (fs.existsSync(path.join(OUTPUT, 'render.lock'))) throw Error('Render is active; verification requires a finished run');
  const checks = [];
  const check = (id, pass, details) => {checks.push({id, status: pass ? 'PASS' : 'FAIL', ...details}); console.log(`${pass ? 'PASS' : 'FAIL'} ${id}`);};
  const video = path.join(directory, `${plan.compositionId}.mp4`);
  const renderResult = read(path.join(directory, 'render-result.json'));
  const captured = read(path.join(directory, 'frame-evidence.json'));
  const storedPlan = read(path.join(directory, 'plan.json'));
  check('01-story-hash', hash(path.join(ROOT, 'src/story/story-v4.json')) === STORY_SHA &&
    hash(path.join(ROOT, '../docs/planning/XETOPIA_STORY_V4.json')) === STORY_SHA, {expected: STORY_SHA});
  const probe = JSON.parse(command('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', video]));
  const stream = probe.streams.find(s => s.codec_type === 'video');
  const media = {codec: stream?.codec_name, width: stream?.width, height: stream?.height, fps: stream?.r_frame_rate,
    averageFps: stream?.avg_frame_rate, frames: Number(stream?.nb_read_frames), seconds: Number(probe.format.duration),
    audioStreams: probe.streams.filter(s => s.codec_type === 'audio').length};
  check('02-media', media.codec === 'h264' && media.width === 960 && media.height === 600 && media.fps === '30/1' &&
    media.averageFps === '30/1' && media.frames === plan.frames && media.audioStreams === 0 && Math.abs(media.seconds - plan.frames / 30) < .001,
    {expectedFrames: plan.frames, actual: media});
  const reading = readingRows(plan.story);
  check('03-reading-time', reading.every(c => c.frames >= c.requiredFrames && c.lines.every(l => l.holdFrames >= 45)),
    {cutCount: reading.length, firstGlyphFrame: 0, framesPerCharacter: 2.5, minimumHold: Math.min(...reading.flatMap(c => c.lines.map(l => l.holdFrames))), cuts: reading});
  const sourceFiles = ['src/kit', 'src/film', 'scripts'].flatMap(p => walk(path.join(ROOT, p))).filter(p => /\.(?:[cm]?[jt]sx?)$/.test(p));
  const leaks = [];
  for (const file of sourceFiles) {
    const content = fs.readFileSync(file, 'utf8');
    for (const cut of plan.allCuts) for (const [kind, value] of [['visualAction', cut.visualAction], ...cut.lines.map(l => ['dialogue', l.text])]) {
      if (value && content.includes(value)) leaks.push({path: path.relative(ROOT, file), cutId: cut.cutId, kind});
    }
  }
  check('04-no-inline-story', leaks.length === 0, {scannedFiles: sourceFiles.map(p => path.relative(ROOT, p)), leaks});
  const motion = [];
  for (const cut of plan.cuts.filter(c => c.mode === 'art')) motion.push(await motionMetrics(video, cut));
  if (motion.length) check('05-authored-motion-and-flash', motion.every(m => m.pass), {cuts: motion});
  else checks.push({id: '05-authored-motion-and-flash', status: 'SKIP', reason: 'Selected scene contains only preserved animatic cuts; scope is authored cuts only.'});
  if (BANNED_STRINGS === null) checks.push({id: '06-banned-source-and-rendered-text', status: 'SKIP', reason: BANNED_SKIP_REASON});
  else {
    const hits = [];
    for (const file of sourceFiles.filter(p => p !== fileURLToPath(import.meta.url))) for (const word of BANNED_STRINGS) {
      if (fs.readFileSync(file, 'utf8').includes(word)) hits.push({path: path.relative(ROOT, file), word});
    }
    for (const frame of captured) for (const word of BANNED_STRINGS) {
      if ((frame.renderedText + frame.text.map(t => t.visible).join('\n')).includes(word)) hits.push({frame: frame.frame, word});
    }
    check('06-banned-source-and-rendered-text', hits.length === 0, {hits, limitation: 'DOM text from source-still frames; not OCR of arbitrary raster art'});
  }
  const typecheck = spawnSync('cmd.exe', ['/d', '/c', 'npm.cmd run typecheck'], {cwd: ROOT, encoding: 'utf8', windowsHide: true});
  check('07-typecheck', typecheck.status === 0, {command: 'npm.cmd run typecheck', cwd: ROOT, exitCode: typecheck.status, stdout: typecheck.stdout, stderr: typecheck.stderr});
  const unchangedInputs = JSON.stringify(inputs()) === JSON.stringify(read(path.join(directory, 'render-inputs.json')));
  check('render-source-hashes', unchangedInputs, {files: inputs().length});
  const badArtifacts = renderResult.artifacts.filter(a => !fs.existsSync(path.join(directory, a.name)) || hash(path.join(directory, a.name)) !== a.sha256);
  check('artifact-integrity', renderResult.status === 'PASS' && badArtifacts.length === 0, {checked: renderResult.artifacts.length, mismatches: badArtifacts});
  const samples = read(path.join(directory, 'stills.json'));
  const contacts = fs.readdirSync(directory).filter(n => /^contact-\d+\.png$/.test(n));
  check('three-stills-per-cut', plan.cuts.every(c => {
    const rows = samples.filter(s => s.cutId === c.cutId);
    return rows.length === 3 && [.1, .5, .9].every(r => rows.some(s => s.ratio === r && s.frame === c.start + Math.floor(c.frames * r)));
  }) && contacts.length === Math.ceil(samples.length / 18), {stills: samples.length, cutCount: plan.cuts.length,
    contactSheets: contacts});
  const renderErrors = [], textErrors = [];
  for (const frame of captured) {
    const cut = plan.cuts.find(c => c.cutId === frame.cutId);
    if (!cut || frame.active.length !== 1 || frame.active[0].cutId !== cut.cutId || frame.active[0].mode !== cut.mode) renderErrors.push({frame: frame.frame, active: frame.active});
    if (!cut) continue;
    let offset = 0;
    for (const line of cut.lines) {
      const chars = Array.from(line.text);
      const expected = chars.slice(0, Math.max(0, Math.floor(frame.localFrame / 2.5) + 1 - offset)).join('');
      offset += chars.length;
      const found = frame.text.find(t => t.full === line.text);
      if (!found || found.visible !== expected || found.overflow) textErrors.push({frame: frame.frame, cutId: cut.cutId,
        found: Boolean(found), expectedCount: Array.from(expected).length, visibleCount: Array.from(found?.visible ?? '').length, overflow: found?.overflow});
    }
  }
  check('rendered-cut-selection', renderErrors.length === 0 && JSON.stringify(storedPlan.illustrated) === JSON.stringify(plan.illustrated),
    {illustrated: plan.illustrated, checkedFrames: captured.length, errors: renderErrors});
  check('rendered-typewriter-and-layout', textErrors.length === 0, {checkedFrames: captured.length, errors: textErrors});
  const stableRows = [];
  for (const cut of plan.cuts.filter(c => c.mode === 'art')) {
    const frames = captured.filter(f => f.cutId === cut.cutId && f.localFrame >= 4);
    for (const line of cut.lines) {
      const layouts = frames.map(f => f.text.find(t => t.full === line.text)?.glyphPositions);
      stableRows.push({cutId: cut.cutId, pass: layouts.every(p => p && JSON.stringify(p) === JSON.stringify(layouts[0]))});
    }
  }
  check('stable-authored-line-breaks', stableRows.every(r => r.pass), {rows: stableRows});
  const v01Frames = captured.filter(f => f.cutId === 'V01_C01');
  if (v01Frames.length) check('V01-default-view-and-single-X', v01Frames.every(f => f.xCount === 1 && (f.localFrame < 90 || f.defaultView === 'true')),
    {samples: v01Frames.map(f => ({frame: f.localFrame, xCount: f.xCount, defaultView: f.defaultView}))});
  const result = {status: checks.some(c => c.status === 'FAIL') ? 'FAIL' : 'PASS', id, run: selected,
    completedAt: new Date().toISOString(), checks};
  writeNew(target, result);
  console.log(`VERIFY ${result.status} ${id}/${selected}; ${checks.filter(c => c.status === 'PASS').length} PASS, ${checks.filter(c => c.status === 'SKIP').length} SKIP`);
  return result;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [id, ...rest] = process.argv.slice(2);
    if (rest.length && (rest.length !== 2 || rest[0] !== '--run')) throw Error('Usage: verify-scene.mjs <V00..V24|ALL> [--run r<number>]');
    const result = await verifyScene(id, rest[1]);
    if (result.status !== 'PASS') process.exitCode = 1;
  } catch (error) {console.error(String(error)); process.exitCode = 1;}
}
