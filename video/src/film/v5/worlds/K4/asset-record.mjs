import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
// T13-only intake. Original files are copied byte-for-byte, with exclusive creation.
const [world, operation, argument] = process.argv.slice(2);
if (!['K4', 'K5', 'K6'].includes(world)) throw Error('T13 world required');
const base = path.resolve(`video/public/art/film-v5/${world}`);
fs.mkdirSync(path.join(base, 'originals'), {recursive: true});
const catalogPath = path.join(base, 'prompts.json');
const catalog = fs.existsSync(catalogPath) ? JSON.parse(fs.readFileSync(catalogPath)) : {tool: 'image_gen', generationLimit: 24, generations: []};
const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
if (operation === 'prepare') {
  const row = JSON.parse(Buffer.from(argument, 'base64').toString('utf8'));
  if (catalog.generations.length >= 24 || catalog.generations.some(g => g.status === 'pending')) throw Error('Limit or pending generation');
  row.number = catalog.generations.length + 1; row.status = 'pending';
  catalog.generations.push(row);
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n');
  console.log(JSON.stringify(row));
} else if (operation === 'save') {
  const row = catalog.generations.at(-1);
  if (row?.status !== 'pending') throw Error('No pending generation');
  const file = `originals/${String(row.number).padStart(2, '0')}-${row.id}.png`;
  fs.copyFileSync(argument, path.join(base, file), fs.constants.COPYFILE_EXCL);
  const originalHash = hash(argument);
  if (originalHash !== hash(path.join(base, file))) throw Error('Copy mismatch');
  const target = path.join(base, 'provenance.json');
  const provenance = fs.existsSync(target) ? JSON.parse(fs.readFileSync(target)) : {schemaVersion: 1, tool: 'image_gen', generationLimit: 24, assets: []};
  provenance.assets.push({number: row.number, id: row.id, file, generatedSource: argument, sha256: originalHash, copiedWithoutModification: true, requestedTransparency: row.transparent, promptNumber: row.number, createdAt: new Date().toISOString(), references: row.references.map(p => ({path: p, sha256: hash(p)}))});
  fs.writeFileSync(target, JSON.stringify(provenance, null, 2) + '\n');
  row.status = 'generated';
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n');
  console.log(JSON.stringify({file, sha256: originalHash}));
} else if (operation === 'fail') {
  const row = catalog.generations.at(-1); if (row?.status !== 'pending') throw Error('No pending generation');
  row.status = 'failed'; row.failure = argument;
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n');
} else throw Error('prepare, save, or fail required');
