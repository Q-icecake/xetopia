import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { crc32, deflateRawSync } from 'node:zlib';

export function files(root, prefix = '') {
  return readdirSync(join(root, prefix), { withFileTypes: true }).sort((a,b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0).flatMap(entry => {
    const name = prefix + entry.name;
    if (entry.isDirectory()) return files(root, name + '/');
    if (!entry.isFile()) throw Error('일반 파일만 포함합니다. ' + name);
    return [name];
  });
}

// 한글 이름은 UTF-8, 날짜는 초판 날짜로 고정한다. Windows 기본 압축 풀기와 호환되는 ZIP32다.
export function zipFolder(root, output) {
  writeFileSync(output, zipBytes(files(root), name => readFileSync(join(root, name))), { flag: 'wx' });
}

export function zipBytes(names, read) {
  const bodies = [], directory = [];
  let offset = 0;
  for (const name of names) {
    const filename = Buffer.from(name);
    const data = read(name);
    const body = deflateRawSync(data, { level: 9 });
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(((2026-1980)<<9) | (12<<5) | 4, 12);
    local.writeUInt32LE(crc32(data), 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(filename.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50);
    central.writeUInt16LE(20, 4);
    local.copy(central, 6, 4, 30);
    central.writeUInt32LE(offset, 42);
    directory.push(central, filename);
    bodies.push(local, filename, body);
    offset += local.length + filename.length + body.length;
  }
  const index = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(directory.length / 2, 8);
  end.writeUInt16LE(directory.length / 2, 10);
  end.writeUInt32LE(index.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...bodies, index, end]);
}
