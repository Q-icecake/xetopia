import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawn, spawnSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderMedia, renderStill} from '@remotion/renderer';
import {parse} from '@babel/parser';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const REPO = path.dirname(ROOT);
const [GROUP, mode, tag = 'c1'] = process.argv.slice(2);
if (!['REAL'].includes(GROUP)) throw Error('Usage: node scripts/render-styles2.mjs B|REAL preview|render|verify|deliver <tag>');
if (GROUP !== 'REAL') throw Error('REAL helper only');
const OUT = path.join(ROOT, 'out/film-v4/STYLES-REAL');
const BROWSER = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const STORY_SHA = '55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e';
const IDS = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8'], CUT_IDS = ['V00_C01', 'V00_C03', 'V00_C05', 'V00_C07', 'V00_C09'];
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const write = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', {flag: 'wx'});
const walk = dir => fs.readdirSync(dir, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name))
  .flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const relative = file => path.relative(REPO, file).replaceAll('\\', '/');
function command(exe, args, opts = {}) {
  const result = spawnSync(exe, args, {cwd: ROOT, encoding: 'utf8', windowsHide: true, maxBuffer: 20 * 1024 * 1024, ...opts});
  if (result.status !== 0) throw Error(`${exe}: ${result.error?.message ?? result.stderr ?? result.stdout}`);
  return result.stdout;
}
function sourceManifest() {
  return [...walk(path.join(ROOT, 'src')), ...walk(path.join(ROOT, 'scripts')),
    ...['package.json', 'package-lock.json', 'remotion.config.ts', 'tsconfig.json'].map(p => path.join(ROOT, p)),
    path.join(REPO, 'docs/design/shots-v4.json')].sort().map(file => ({path: relative(file), sha256: hash(file)}));
}
function preservation() {
  const before=read(path.join(OUT,'preservation-before.json')),additive=Object.keys(before.originals);
  const mismatches=before.files.filter(f=>!additive.includes(f.path)&&(!fs.existsSync(path.join(REPO,f.path))||hash(path.join(REPO,f.path))!==f.sha256));
  const additions=additive.map(file=>{
    const raw=fs.readFileSync(path.join(REPO,file),'utf8');
    const stripped=raw.replace(/^\/\/ T08_REAL_BEGIN\r?\n[\s\S]*?^\/\/ T08_REAL_END\r?\n/gm,'')
      .replace(/^  \{\/\* T08_REAL_BEGIN \*\/\}\r?\n[\s\S]*?^  \{\/\* T08_REAL_END \*\/\}\r?\n/gm,'');
    return {file,originalBytesPreserved:Buffer.from(stripped).equals(Buffer.from(before.originals[file],'base64'))};
  });
  return {pass:!mismatches.length&&additions.every(a=>a.originalBytesPreserved),checked:before.files.length,mismatches,additions,priorManifestDifferences:before.priorManifestDifferences};
}
function contract() {
  if (path.resolve(process.cwd()) !== ROOT) throw Error('Run from video/, using npm.cmd for npm scripts');
  if (hash(path.join(ROOT, 'src/story/story-v4.json')) !== STORY_SHA) throw Error('Story hash mismatch');
  if (!fs.existsSync(BROWSER)) throw Error('Installed browser missing. Downloads forbidden.');
  if (['out/film-v4/render.lock', 'out/film-v4/STYLES/render.lock', 'out/film-v4/STYLES-B/render.lock', 'out/film-v4/STYLES-WIDE/render.lock'].some(p => fs.existsSync(path.join(ROOT, p)))) throw Error('Another film render is active; preserved.');
  const story = read(path.join(ROOT, 'src/story/story-v4.json'));
  const cuts = CUT_IDS.map(id => story.scenes.flatMap(s => s.cuts).find(c => c.cutId === id));
  if (cuts.some(c => !c) || story.fps !== 30) throw Error('Study contract mismatch');
  return {story, cuts};
}
async function withBrowser(directory, action) {
  const lock = path.join(OUT, 'render.lock');
  const fd = fs.openSync(lock, 'wx'); fs.writeFileSync(fd, JSON.stringify({pid: process.pid, directory}));fs.closeSync(fd);
  let browser;
  try {
    const inputs = sourceManifest();write(path.join(directory, 'inputs.json'), inputs);
    const serveUrl = path.join(directory, 'bundle');
    await bundle({entryPoint: path.join(ROOT, 'src/index.ts'), rootDir: ROOT, outDir: serveUrl, publicDir: path.join(ROOT, 'public'),
      enableCaching: false, gitSource: null, askAIEnabled: false, interactivityEnabled: false});
    browser = await openBrowser('chrome', {browserExecutable: BROWSER});
    const common = {serveUrl, browserExecutable: BROWSER, puppeteerInstance: browser,
      onDownload: () => {throw Error('External media downloads forbidden');}, onBrowserDownload: () => {throw Error('Browser downloads forbidden');}};
    const compositions = await getCompositions(common);
    await action(common, compositions);
    if (JSON.stringify(sourceManifest()) !== JSON.stringify(inputs)) throw Error('Sources changed during capture/render');
  } finally {
    try {if (browser) await browser.close({silent: true});} finally {fs.unlinkSync(lock);}
  }
}
async function stills(directory, common, compositions, cuts, thorough) {
  fs.mkdirSync(path.join(directory, 'stills'));
  const rows = [];
  for (const style of IDS) {
    const composition = compositions.find(c => c.id === `${style}`);
    if (!composition || composition.durationInFrames !== 675) throw Error('Composition missing');
    for (let moment = 0; moment < 5; moment++) {
      const chars = cuts[moment].lines.reduce((n, l) => n + Array.from(l.text).length, 0);
      const locals = thorough ? [...new Set([0, Math.ceil((chars - 1) * 2.5), 104, 121, 134,
        ...(moment === 3 ? [66, 87, 88, 96] : moment === 4 ? [75, 76, 100] : moment === 1 ? [56] : [])])] : [121];
      for (const local of locals) {
        const frame = moment * 135 + local, file = `stills/${style}-M${moment + 1}-f${local}.png`;
        let evidence, semantic;
        await renderStill({...common, composition, frame, output: path.join(directory, file), imageFormat: 'png', overwrite: false,
          envVariables: {T05_CAPTURE: '1'}, onBrowserLog: log => {
            if (log.text.startsWith('T05_FRAME ')) {const e = JSON.parse(log.text.slice(10));if (e.frame === frame && e.style === style) evidence = e;}
            else if (log.text.startsWith('T08_SEMANTIC ')) {const e = JSON.parse(log.text.slice(13));if (e.frame === frame && e.style === style) semantic = e;}
            else if (log.type === 'error') throw Error(log.text);
          }});
        if (!evidence || !semantic) throw Error(`No DOM evidence: ${file}`);
        rows.push({style, moment, local, frame, file, evidence, semantic});
      }
    }
    console.log(`STILLS ${style}: ${rows.filter(r => r.style === style).length}`);
  }
  write(path.join(directory, 'stills.json'), rows);
  console.log(command('python', [path.join(ROOT, 'src/film/styles2/REAL/contact-sheets.py'), directory]).trim());
}
function reuseContract(tag){
  if(!/^[-a-zA-Z0-9]+$/.test(tag))throw Error('Invalid reuse parent');
  const parent=path.join(OUT,'candidates',tag),previous=read(path.join(parent,'verify.json'));
  const failed=previous.checks.filter(c=>c.status!=='PASS').map(c=>c.id);
  if(failed.length!==1||failed[0]!=='motion-brightness-ALL')throw Error('Reuse requires all original scene checks passing and only reel motion failure');
  const inputs=read(path.join(parent,'inputs.json'));
  const changed=inputs.filter(r=>!fs.existsSync(path.join(REPO,r.path))||hash(path.join(REPO,r.path))!==r.sha256);
  const registry='video/src/film/styles2/REAL/registry.tsx';
  if(changed.some(r=>!['video/src/film/styles2/REAL/render-real.mjs',registry].includes(r.path)))throw Error('Scene source changed: reuse forbidden');
  const restored=fs.readFileSync(path.join(REPO,registry),'utf8').replace('height:24,width:160+f*20','height:12,width:160+f*20');
  if(createHash('sha256').update(restored).digest('hex')!==inputs.find(r=>r.path===registry).sha256)throw Error('Registry changed beyond the isolated title-card height');
  return {parent,tag,previous,changedPaths:changed.map(r=>r.path),proof:'All scene inputs byte-identical; registry differs only by title-card bar height 12 to 24. Only title cards are rendered again.'};
}
async function render(directory, preview, reuseTag=null) {
  const {cuts} = contract();
  const reuse=reuseTag?reuseContract(reuseTag):null;
  fs.mkdirSync(directory, {recursive: false});
  if(!preview)fs.copyFileSync(path.join(OUT,'notes.md'),path.join(directory,'notes.md'),fs.constants.COPYFILE_EXCL);
  const timing=reuse?read(path.join(reuse.parent,'render-timing.json')).filter(r=>!r.id.startsWith('CARD-')).map(r=>({...r,reusedFrom:relative(reuse.parent),action:'Original render timing; media copied byte-for-byte'})):[];
  const r8Camera=reuse?read(path.join(reuse.parent,'r8-camera.json')):[];
  if(reuse){
    const files=[...IDS.map(id=>`${id}.mp4`),'stills.json','compare_all.png','compare_M2.png','compare_M4.png','compare_vs_draft10.png'];
    fs.mkdirSync(path.join(directory,'stills'));
    files.push(...fs.readdirSync(path.join(reuse.parent,'stills')).map(f=>`stills/${f}`));
    for(const file of files)fs.copyFileSync(path.join(reuse.parent,file),path.join(directory,file),fs.constants.COPYFILE_EXCL);
    fs.copyFileSync(path.join(reuse.parent,'inputs.json'),path.join(directory,'inputs-parent.json'),fs.constants.COPYFILE_EXCL);
    write(path.join(directory,'reuse.json'),{parent:relative(reuse.parent),proof:reuse.proof,changedPaths:reuse.changedPaths,
      files:files.map(file=>({file,sha256:hash(path.join(reuse.parent,file))})),parentVerificationSha256:hash(path.join(reuse.parent,'verify.json'))});
    console.log(`REUSE ${files.length} artifacts: unchanged scene media/stills, isolated card correction`);
  }
  await withBrowser(directory, async (common, compositions) => {
    if(!reuse)await stills(directory, common, compositions, cuts, !preview);
    if (preview) {
      for(const id of ['R1','R5','R8']){
        const composition=compositions.find(c=>c.id===id);
        await renderMedia({...common,composition,codec:'h264',crf:21,concurrency:1,frameRange:[374,404],muted:true,enforceAudioTrack:false,overwrite:false,
          outputLocation:path.join(directory,`pilot-${id}.mp4`)});
        const metrics=await motionMetrics(path.join(directory,`pilot-${id}.mp4`),31);
        const {rows,...summary}=metrics;write(path.join(directory,`pilot-${id}.json`),metrics);console.log(`PILOT ${id} ${JSON.stringify(summary)}`);
      }
      return;
    }
    for (const style of IDS) {
      for (const card of (reuse?[true]:[false, true])) {
        const id = card ? `CARD-${style}` : `${style}`;
        const composition = compositions.find(c => c.id === id);
        if (!composition || composition.durationInFrames !== (card ? 30 : 675)) throw Error('Metadata mismatch');
        let last = -1;const started=performance.now();
        await renderMedia({...common, composition, codec: 'h264', crf: 21, pixelFormat: 'yuv420p', concurrency: 1,
          outputLocation: path.join(directory, `${id}.mp4`), muted: true, enforceAudioTrack: false, overwrite: false,
          envVariables: !card&&style==='R8'?{T08_MOTION:'1'}:{},
          onBrowserLog:log=>{if(!card&&style==='R8'&&log.text.startsWith('T08_SEMANTIC '))r8Camera.push(JSON.parse(log.text.slice(13)));if(log.type==='error')throw Error(log.text);},
          onProgress: p => {const pc = Math.floor(p.progress * 10) * 10;if (pc !== last) {last = pc;console.log(`RENDER ${id} ${pc}%`);}}});
        timing.push({id,frames:composition.durationInFrames,wallSeconds:(performance.now()-started)/1000,secondsPerFrame:(performance.now()-started)/1000/composition.durationInFrames});
        console.log(`TIMING ${id} ${timing.at(-1).secondsPerFrame.toFixed(3)} sec/frame`);
      }
    }
  });
  if (preview) return;
  write(path.join(directory,'render-timing.json'),timing);
  write(path.join(directory,'r8-camera.json'),r8Camera);
  const concat = IDS.flatMap(id => [`file 'CARD-${id}.mp4'`, `file '${id}.mp4'`]).join('\n') + '\n';
  fs.writeFileSync(path.join(directory, 'concat.txt'), concat, {flag: 'wx'});
  command('ffmpeg', ['-nostdin', '-v', 'error', '-n', '-f', 'concat', '-safe', '0', '-i', path.join(directory, 'concat.txt'),
    '-map', '0:v:0', '-an', '-c', 'copy', '-movflags', '+faststart', path.join(directory, 'REAL-ALL.mp4')]);
  if(fs.statSync(path.join(directory,'REAL-ALL.mp4')).size>30_000_000)command('ffmpeg',['-nostdin','-v','error','-n','-i',path.join(directory,'REAL-ALL.mp4'),'-an','-c:v','libx264','-crf','28','-maxrate','900k','-bufsize','1800k','-movflags','+faststart',path.join(directory,'REAL-ALL-small.mp4')]);
  console.log('REEL 5640 frames / 188 seconds');
}
async function motionMetrics(file, frames) {
  const frameSize = 960 * 600, rows = [];
  let pending = Buffer.alloc(0), previous;
  await new Promise((resolve, reject) => {
    const ff = spawn('ffmpeg', ['-nostdin', '-v', 'error', '-i', file, '-an', '-pix_fmt', 'gray', '-f', 'rawvideo', 'pipe:1'], {windowsHide: true});
    let stderr = '';
    ff.stderr.on('data', b => stderr += b);ff.on('error', reject);
    ff.stdout.on('data', data => {
      pending = Buffer.concat([pending, data]);
      while (pending.length >= frameSize) {
        const pixels = Buffer.from(pending.subarray(0, frameSize));pending = pending.subarray(frameSize);
        let sum = 0, difference = 0, artworkDiff = 0;
        for (let i = 0; i < frameSize; i++) {sum += pixels[i];if (previous) {const d = Math.abs(pixels[i] - previous[i]);difference += d;if (i < 960 * 470) artworkDiff += d;}}
        const mean = sum / frameSize;
        rows.push({frame: rows.length, mean, mad: previous ? difference / frameSize : null,
          artworkMad: previous ? artworkDiff / (960 * 470) : null,
          brightnessStep: rows.length ? Math.abs(mean - rows.at(-1).mean) : 0});previous = pixels;
      }
    });
    ff.on('close', code => code ? reject(Error(stderr)) : resolve());
  });
  const runs = threshold => {
    let run = 1, max = 1, start = 0;const windows = [];
    for (let i = 1; i < rows.length; i++) {
      if (rows[i].artworkMad <= threshold) run++;else {run = 1;start = i;}
      max = Math.max(run, max);if (run === 20) windows.push({start, end: i});
    }
    return {maximumFrames: max, windows};
  };
  const jumps = rows.filter(r => r.brightnessStep > 20).map(r => r.frame);
  const maxJumps = Math.max(0, ...jumps.map(f => jumps.filter(j => j > f - 30 && j <= f).length));
  // Enforce the existing project's conservative near-static MAD=.1 rule as well as exact repeats.
  const exact = runs(0), near = runs(.1);
  return {pass: rows.length === frames && !pending.length && exact.maximumFrames < 20 && near.maximumFrames < 20 && maxJumps < 3,
    decodedFrames: rows.length, trailingBytes: pending.length, exactStatic: exact, nearStaticDiagnostic: near,
    brightnessThreshold: 20, jumps, maximumJumpsPerSecond: maxJumps,
    method: 'Every decoded 960x600 grayscale frame. Motion uses artwork y<470, excluding all subtitles. Both exact repeats and MAD<=0.1 near-static runs must stay below 20 frames. Quiet holds permit breathing, dust and restrained photographic grain; camera and posture settle. Brightness includes cuts and cards with a rolling 30-frame window.', rows};
}
function inlineDialogue(story) {
  const files = [...walk(path.join(ROOT, 'src/film/styles2')), path.join(ROOT, 'scripts/render-styles2.mjs')].filter(f => /\.(mjs|tsx?|jsx?)$/.test(f));
  const lines = story.scenes.flatMap(s => s.cuts.flatMap(c => c.lines.map(l => ({cutId: c.cutId, text: l.text}))));
  const leaks = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8'), ast = parse(content, {sourceType: 'module', plugins: ['typescript', 'jsx']});
    const values = [];
    function visit(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'StringLiteral' || node.type === 'JSXText') values.push(node.value);
      if (node.type === 'TemplateElement') values.push(node.value.cooked ?? '');
      for (const v of Object.values(node)) if (Array.isArray(v)) v.forEach(visit);else if (v && typeof v === 'object') visit(v);
    }
    visit(ast);
    for (const line of lines) if (line.text && (content.includes(line.text) || values.some(v => v.includes(line.text)))) leaks.push({file: relative(file), cutId: line.cutId});
  }
  return {pass: !leaks.length, files: files.map(relative), leaks, method: 'Raw source and decoded AST string/JSX/template values against every line in story-v4.json'};
}

function semanticChecks(rows) {
  const failures=[],find=(id,m,f)=>rows.find(r=>r.style===id&&r.moment===m&&r.local===f);
  const require=(pass,label)=>{if(!pass)failures.push(label);};
  const props=['desk','paper-towers','chalkboard','wall-clock','window','moon','plant','bookshelf','mugs','calendar','lamp','chair','curtain'];
  for(const r of rows){
    const s=r.semantic;
    require(s&&props.every(p=>s.props.includes(p)),`room inventory ${r.file}`);
    const dx=Number(s.scene['r8-x']),dy=Number(s.scene['r8-y']);
    require(Math.abs(s.center.x-520-dx)<.03&&Math.abs(s.center.y-184-dy)<.03,`fixed blank ${r.file}`);
    require(r.evidence.blankFilled===String(r.moment===4||r.moment===3&&r.local>=88),`blank ${r.file}`);
    if(r.moment===4)require(r.evidence.chalk===(r.local<76?'falling':'broken'),`chalk ${r.file}`);
  }
  for(const id of IDS){
    for(const m of [2,4]){
      const a=find(id,m,104),b=find(id,m,134);
      require(a&&b&&a.semantic.actorPose===b.semantic.actorPose&&a.semantic.scene.camera===b.semantic.scene.camera,`${id} quiet 31f posture/camera`);
    }
    const ai=rows.filter(r=>r.style===id&&r.moment===3).sort((a,b)=>a.local-b.local);
    const x=r=>Number(r.semantic.aiTransform.match(/translate\(([-.\d]+)/)[1]);
    require(ai.slice(1).every((r,i)=>Math.abs((x(r)-x(ai[i]))/(r.local-ai[i].local)-8)<.00001),`${id} AI straight 8px/frame`);
    require(Number(find(id,1,0)?.evidence.ages[0])===0&&Number(find(id,1,134)?.evidence.ages[0])===1,`${id} full ageing`);
  }
  require(Number(find('R4',3,87)?.semantic.shadowOpacity)>.7&&Number(find('R4',3,121)?.semantic.shadowOpacity)===0,'R4 shadow erased');
  require(Number(find('R4',1,0)?.semantic.scene['shadow-scale'])>Number(find('R4',1,134)?.semantic.scene['shadow-scale']),'R4 shadow shrinks');
  require(Number(find('R5',4,104)?.semantic.scene.emission)===0&&Number(find('R5',4,134)?.semantic.scene.emission)===0,'R5 light extinguished');
  require(Number(find('R3',1,134)?.semantic.lightTravel)-Number(find('R3',1,0)?.semantic.lightTravel)>400,'R3 light sweeps floor');
  require(Number(find('R2',1,134)?.semantic.steam)===0&&Number(find('R2',1,0)?.semantic.steam)===1,'R2 mugs cool');
  require(Number(find('R8',1,134)?.semantic.scene.focus)>Number(find('R8',1,0)?.semantic.scene.focus),'R8 rack focus');
  return {pass:!failures.length,failures,method:'Rendered DOM: 13 physical props, fixed projected blank, ageing, quiet camera/posture, constant AI velocity, motivated lighting.'};
}

async function verify(directory) {
  const {cuts, story} = contract(), checks = [];
  const add = (id, pass, detail) => {checks.push({id, status: pass ? 'PASS' : 'FAIL', ...detail});console.log(`${pass ? 'PASS' : 'FAIL'} ${id}`);};
  add('story-hash', hash(path.join(ROOT, 'src/story/story-v4.json')) === STORY_SHA, {sha256: STORY_SHA});
  const media = [];
  for (const style of [...IDS, 'ALL']) {
    const probe = JSON.parse(command('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', path.join(directory, `${style === 'ALL' ? 'REAL-ALL' : style}.mp4`)]));
    const v = probe.streams.find(s => s.codec_type === 'video'), frames = style === 'ALL' ? 5640 : 675;
    const row = {style, frames: Number(v.nb_read_frames), width: v.width, height: v.height, fps: v.r_frame_rate,
      avgFps: v.avg_frame_rate, seconds: Number(probe.format.duration), audioStreams: probe.streams.filter(s => s.codec_type === 'audio').length};
    media.push(row);
    add(`media-${style}`, row.frames === frames && row.width === 960 && row.height === 600 && row.fps === '30/1' && row.avgFps === '30/1' &&
      row.audioStreams === 0 && Math.abs(row.seconds - frames / 30) < .001, row);
  }
  const reading = cuts.map(c => {
    const count = c.lines.reduce((n, l) => n + Array.from(l.text).length, 0), lastGlyph = Math.ceil((count - 1) * 2.5);
    return {cutId: c.cutId, characterCount: count, firstGlyph: 0, lastGlyph, holdAfterLast: 134 - lastGlyph};
  });
  add('reading-time', reading.every(r => r.holdAfterLast >= 45), {framesPerGlyph: 2.5, momentFrames: 135, cuts: reading});
  const noInline = inlineDialogue(story);add('no-inline-dialogue', noInline.pass, noInline);
  const stillRows = read(path.join(directory, 'stills.json')), errors = [];
  for (const row of stillRows) {
    const text = cuts[row.moment].lines[0].text, expected = Array.from(text).slice(0, Math.floor(row.local / 2.5) + 1).join('');
    const e = row.evidence;
    if (e.text.length !== 1 || e.text[0].full !== text || e.text[0].visible !== expected || e.text[0].overflow || e.xCount !== 1)
      errors.push({file: row.file, visible: e.text[0]?.visible, overflow: e.text[0]?.overflow, xCount: e.xCount});
  }
  const requiredSamples = IDS.every(style => cuts.every((_, moment) => [0,121,134].every(local => stillRows.some(r => r.style===style && r.moment===moment && r.local===local))));
  add('rendered-typewriter-safe-area-single-X', !errors.length && requiredSamples, {sampleCount: stillRows.length, requiredSamples, errors});
  const lum = hex => {const rgb = hex.match(/\w\w/g).map(h => parseInt(h,16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;};
  const contrast = (lum('efefef')+.05)/(lum('191919')+.05);
  add('subtitle-contrast', contrast>=4.5 && stillRows.every(r=>r.evidence.text[0].color==='rgb(239, 239, 239)'&&r.evidence.text[0].background==='rgb(25, 25, 25)'), {contrast, required:4.5, sampledDOMColors:true});
  for (const style of [...IDS, 'ALL']) {
    const metrics = await motionMetrics(path.join(directory, `${style === 'ALL' ? 'REAL-ALL' : style}.mp4`), style === 'ALL' ? 5640 : 675);
    write(path.join(directory, `motion-${style}.json`), metrics);
    const {rows, ...summary} = metrics;add(`motion-brightness-${style}`, metrics.pass, summary);
  }
  const tc = spawnSync('cmd.exe', ['/d', '/c', 'npm.cmd run typecheck'], {cwd: ROOT, windowsHide:true, encoding:'utf8'});
  add('typecheck', tc.status===0, {command:'npm.cmd run typecheck',cwd:ROOT,exitCode:tc.status,stdout:tc.stdout,stderr:tc.stderr});
  const preserved = preservation();add('protected-files', preserved.pass, preserved);
  const inputsEqual = JSON.stringify(sourceManifest()) === JSON.stringify(read(path.join(directory,'inputs.json')));
  add('render-input-integrity', inputsEqual, {manifest:'inputs.json'});
  if(fs.existsSync(path.join(directory,'reuse.json'))){
    const reused=read(path.join(directory,'reuse.json'));
    const mismatches=reused.files.filter(r=>hash(path.join(directory,r.file))!==r.sha256);
    const parent=path.join(REPO,reused.parent);
    const lineage=reuseContract(path.basename(parent));
    add('reused-scene-lineage',!mismatches.length&&hash(path.join(parent,'verify.json'))===reused.parentVerificationSha256,
      {parent:reused.parent,reusedCount:reused.files.length,mismatches,proof:lineage.proof,parentInputs:'inputs-parent.json',newInputs:'inputs.json'});
  }
  const sheets = ['compare_all.png', 'compare_M2.png', 'compare_M4.png', 'compare_vs_draft10.png'];
  add('notes',fs.existsSync(path.join(directory,'notes.md')),{file:'notes.md'});
  add('comparison-sheets', sheets.every(p=>fs.existsSync(path.join(directory,p))) && IDS.every(s=>[0,1,2,3,4].every(m=>stillRows.some(r=>r.style===s&&r.moment===m&&r.local===121))),
    {files:sheets,sampleRule:'floor(135 * 0.9) = 121; 8 rows x 5 moments; M4 2 columns x 4 rows'});
  const semantic = semanticChecks(stillRows);add('REAL-semantics-material-acting', semantic.pass, semantic);
  const cameraRows=read(path.join(directory,'r8-camera.json'));
  const byFrame=new Map(cameraRows.filter(r=>r.style==='R8').map(r=>[r.frame,r]));
  const camera=[...byFrame.values()].map(r=>({frame:r.frame,x:Number(r.scene['r8-x']),y:Number(r.scene['r8-y'])}));
  const maxAmplitude=Math.max(...camera.map(r=>Math.hypot(r.x,r.y)));
  const completeCamera=Array.from({length:675},(_,f)=>byFrame.has(f)).every(Boolean);
  add('R8-camera-amplitude',completeCamera&&maxAmplitude<=2,{sampledFrames:camera.length,completeCamera,maxAmplitudePx:maxAmplitude,limitPx:2,method:'Actual rendered DOM translations collected for all 675 R8 video frames, Euclidean displacement from the optical axis.'});
  const reelFile=fs.existsSync(path.join(directory,'REAL-ALL-small.mp4'))?'REAL-ALL-small.mp4':'REAL-ALL.mp4';
  const reelBytes=fs.statSync(path.join(directory,reelFile)).size;
  add('mobile-reel-under-30MB',reelBytes<=30_000_000,{file:reelFile,bytes:reelBytes,limitBytes:30_000_000,seconds:188});
  const timing=read(path.join(directory,'render-timing.json'));
  add('render-timing',timing.length===16&&timing.every(r=>r.secondsPerFrame>0),{entries:timing,concurrency:1});
  const extra=JSON.parse(command('python',[path.join(ROOT,'src/film/styles2/REAL/pixel-checks.py'),directory]));
  write(path.join(directory,'pixel-checks.json'),extra);for(const c of extra.checks)add(c.id,c.pass,c);
  const artifacts = fs.readdirSync(directory).filter(f=>/\.(mp4|png)$/.test(f)).map(file=>({file,sha256:hash(path.join(directory,file)),bytes:fs.statSync(path.join(directory,file)).size}));
  const result = {status:checks.every(c=>c.status==='PASS')?'PASS':'FAIL', task:'T08_REAL_STYLES',createdAt:new Date().toISOString(),checks,artifacts,
    limitations:['Artistic style selection remains TODO(design). No dream/game handoff is in this 5-moment study.',
      'Both complete-static and the conservative MAD<=0.1 near-static rules are enforced on the artwork region, excluding all subtitles.',
      'No external network, login, upload, installation or game execution is part of validation.']};
  write(path.join(directory,'verify.json'),result);console.log(`VERIFY ${result.status}`);return result;
}
function deliver(directory) {
  const verify = read(path.join(directory,'verify.json'));
  if(verify.status!=='PASS')throw Error('Verification must pass before delivery');
  if(!preservation().pass)throw Error('Protected inputs changed');
  const target = path.join(OUT,'r1');fs.mkdirSync(target,{recursive:true});
  const files = ['notes.md','pixel-checks.json',...IDS.map(id=>`CARD-${id}.mp4`),'REAL-ALL.mp4',...IDS.map(id=>`${id}.mp4`),'compare_all.png','compare_M2.png','compare_M4.png','compare_vs_draft10.png','render-timing.json','r8-camera.json','verify.json','inputs.json','stills.json',...IDS.concat('ALL').map(id=>`motion-${id}.json`)];
  if(fs.existsSync(path.join(directory,'REAL-ALL-small.mp4')))files.push('REAL-ALL-small.mp4');
  if(fs.existsSync(path.join(directory,'reuse.json')))files.push('reuse.json','inputs-parent.json');
  if(files.some(f=>fs.existsSync(path.join(target,f))))throw Error('Delivery would overwrite an existing file');
  for(const f of files)fs.copyFileSync(path.join(directory,f),path.join(target,f),fs.constants.COPYFILE_EXCL);
  fs.mkdirSync(path.join(target,'stills'));
  for(const f of fs.readdirSync(path.join(directory,'stills')))fs.copyFileSync(path.join(directory,'stills',f),path.join(target,'stills',f),fs.constants.COPYFILE_EXCL);
  write(path.join(target,'delivery.json'),{from:relative(directory),date:new Date().toISOString(),files:files.map(file=>({file,sha256:hash(path.join(target,file))}))});
  console.log(`DELIVERED ${relative(target)}: ${files.length} named artifacts + source stills; existing notes preserved`);
}
try {
  // GROUP, mode and tag are validated before any outputs are written.
  if(!['preview','render','repack','verify','deliver'].includes(mode)||!/^[-a-zA-Z0-9]+$/.test(tag))throw Error('Usage: node scripts/render-styles2.mjs REAL preview|render|repack|verify|deliver <tag> [reuse-parent]');
  fs.mkdirSync(OUT,{recursive:true});
  const parent=path.join(OUT,mode==='preview'?'previews':'candidates');fs.mkdirSync(parent,{recursive:true});
  const directory=path.join(parent,tag);
  if(mode==='preview'||mode==='render'||mode==='repack')await render(directory,mode==='preview',mode==='repack'?(process.argv[5]??'c1'):null);
  else if(mode==='verify'){if((await verify(directory)).status!=='PASS')process.exitCode=1;}
  else deliver(directory);
} catch(e) {console.error(e.stack??String(e));process.exitCode=1;}
