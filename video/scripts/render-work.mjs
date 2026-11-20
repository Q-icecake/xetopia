import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';

function canonicalPath(file) {
  if (fs.lstatSync(file, {throwIfNoEntry: false})) return fs.realpathSync.native(file);
  return path.join(canonicalPath(path.dirname(file)), path.basename(file));
}

function isWithin(directory, file) {
  const relative = path.relative(directory, file);
  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

export function resolveRenderWork(root, scriptUrl) {
  const override = process.env.XETOPIA_RENDER_WORK;
  const selected = path.resolve(override ?? path.join(os.tmpdir(), 'xetopia-render-work'));
  const out = path.join(root, 'out');
  const resolvedOut = canonicalPath(out);
  const validate = file => {
    if (/onedrive/i.test(file) || isWithin(out, file) || isWithin(resolvedOut, file)) {
      throw Error(`XETOPIA_RENDER_WORK must be outside OneDrive and video/out: ${file}`);
    }
    return file;
  };
  const workRoot = validate(canonicalPath(validate(selected)));
  const scriptName = path.basename(fileURLToPath(scriptUrl), '.mjs');
  const scriptDirectory = path.join(workRoot, scriptName);
  if (canonicalPath(scriptDirectory) !== scriptDirectory) {
    throw Error(`Render work script directory redirects: ${scriptDirectory}`);
  }
  return {root, scriptDirectory, workSource: override === undefined ? 'default' : 'XETOPIA_RENDER_WORK'};
}

function bundleInputHash(root) {
  const files = ['package-lock.json'];
  function walk(directory) {
    for (const entry of fs.readdirSync(path.join(root, directory), {withFileTypes: true})) {
      const file = `${directory}/${entry.name}`;
      if (entry.isDirectory()) walk(file);
      // V5 stores its transient render lock under src/.
      else if (file !== 'src/film/v5/render.lock') files.push(file);
    }
  }
  walk('src');
  walk('public');
  const sha256 = value => createHash('sha256').update(value).digest('hex');
  const manifest = files.sort().map(file => ({path: file, sha256: sha256(fs.readFileSync(path.join(root, file)))}));
  return sha256(JSON.stringify(manifest));
}

export async function bundleForRender(work, output, {reuse = false} = {}) {
  const {root, scriptDirectory, workSource} = work;
  const locationFile = path.join(output, 'bundle-location.json');
  const inputSha256 = bundleInputHash(root);
  let bundlePath;
  const recorded = reuse && fs.existsSync(locationFile);
  if (recorded) {
    // The animatic's stills and media commands share one fixed output directory.
    const location = JSON.parse(fs.readFileSync(locationFile, 'utf8'));
    bundlePath = location.bundlePath;
    const parent = path.dirname(bundlePath);
    if (location.inputSha256 !== inputSha256 || path.basename(bundlePath) !== 'bundle' ||
        path.dirname(parent) !== scriptDirectory || !path.basename(parent).startsWith(`${path.basename(output)}-`) ||
        bundlePath !== canonicalPath(bundlePath)) {
      throw Error(`Preserve existing bundle location: ${locationFile}`);
    }
    if (fs.existsSync(bundlePath)) {
      if (!fs.existsSync(path.join(bundlePath, 'index.html'))) throw Error(`Incomplete bundle: ${bundlePath}`);
      return bundlePath;
    }
  } else {
    fs.mkdirSync(scriptDirectory, {recursive: true});
    const runDirectory = fs.mkdtempSync(path.join(scriptDirectory, `${path.basename(output)}-`));
    bundlePath = path.join(runDirectory, 'bundle');
  }
  await bundle({entryPoint: path.join(root, 'src/index.ts'), rootDir: root, outDir: bundlePath,
    publicDir: path.join(root, 'public'), enableCaching: false, gitSource: null,
    askAIEnabled: false, interactivityEnabled: false});
  if (!recorded) {
    fs.writeFileSync(locationFile, JSON.stringify({bundlePath, workSource, inputSha256,
      createdAt: new Date().toISOString()}, null, 2) + '\n', {flag: 'wx'});
  }
  return bundlePath;
}
