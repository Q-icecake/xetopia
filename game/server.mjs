import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, realpath, stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { dirname, extname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(dirname(fileURLToPath(import.meta.url)));
const port = Number(process.env.PORT || 5173);
const types = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
types['.mp4'] = 'video/mp4';
types['.ogg'] = 'audio/ogg';
types['.mp3'] = 'audio/mpeg';

// A media request selects one inclusive byte range. Suffixes may cover the whole file.
function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!match || (!match[1] && !match[2]) || !size) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end && start < size ? { start, end } : null;
}

async function sendMovie(req, res, file) {
  const {size} = await stat(file);
  const headers = {'Content-Type':'video/mp4', 'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff', 'Accept-Ranges':'bytes'};
  let range;
  if (req.headers.range !== undefined) {
    range = byteRange(req.headers.range, size);
    if (!range) {
      res.writeHead(416, {...headers, 'Content-Range': 'bytes */' + size}).end();
      return;
    }
    headers['Content-Range'] = `bytes ${range.start}-${range.end}/${size}`;
  }
  headers['Content-Length'] = range ? range.end - range.start + 1 : size;
  res.writeHead(range ? 206 : 200, headers);
  if (req.method === 'HEAD') res.end();
  else await pipeline(createReadStream(file, range), res);
}
const server = createServer(async (req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
    const url = new URL(req.url, 'http://localhost');
    const name = decodeURIComponent(url.pathname);
    if (name === '/favicon.ico') { res.writeHead(204).end(); return; }
    const file = await realpath(resolve(root, '.' + (name.endsWith('/') ? name + 'index.html' : name)));
    const rel = relative(root, file);
    if (rel.startsWith('..') || isAbsolute(rel)) { res.writeHead(403).end(); return; }
    const type = types[extname(file)];
    if (!type) { res.writeHead(404).end(); return; }
    if (type === 'video/mp4') { await sendMovie(req, res, file); return; }
    const body = await readFile(file);
    const charset = type.startsWith('text/') || ['application/json','image/svg+xml'].includes(type) ? '; charset=utf-8' : '';
    res.writeHead(200, { 'Content-Type': type + charset, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    if (res.headersSent || res.destroyed) return;
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('파일을 찾을 수 없습니다.');
  }
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `포트 ${port} 사용 중. 기존 서버를 확인하거나 PORT 환경 변수로 변경하세요.` : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  const address = 'http://127.0.0.1:' + server.address().port;
  console.log(`Xetopia 전체 게임: ${address}/checkpoints/cp24-r1/\n세 퍼즐 바로 점검: ${address}/checkpoints/cp24-r1/puzzles.html\n점검본 목록: ${address}/dev/\n스도쿠 단독: ${address}/\n종료: Ctrl+C`);
});
