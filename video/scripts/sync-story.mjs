import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, '../docs/planning/XETOPIA_STORY_V4.json');
const destination = path.join(root, 'src/story/story-v4.json');
const bytes = fs.readFileSync(source);
const sha256 = createHash('sha256').update(bytes).digest('hex');
if (sha256 !== '55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e') throw Error('Source hash differs from the task specification');
fs.mkdirSync(path.dirname(destination), {recursive: true});
if (fs.existsSync(destination)) {
  if (!bytes.equals(fs.readFileSync(destination))) throw Error('Preserve existing story copy: bytes differ');
} else fs.writeFileSync(destination, bytes, {flag: 'wx'});
console.log(`STORY_COPY PASS SHA256=${sha256}`);
