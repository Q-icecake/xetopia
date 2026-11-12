import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { dirname, extname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(dirname(fileURLToPath(import.meta.url)));
const port = Number(process.env.PORT || 5173);
const types = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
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
    const body = await readFile(file);
    const charset = type.startsWith('text/') || ['application/json','image/svg+xml'].includes(type) ? '; charset=utf-8' : '';
    res.writeHead(200, { 'Content-Type': type + charset, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('파일을 찾을 수 없습니다.');
  }
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `포트 ${port} 사용 중. 기존 서버를 확인하거나 PORT 환경 변수로 변경하세요.` : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`Xetopia 전체 게임: http://127.0.0.1:${port}/checkpoints/cp16-r2/\n세 퍼즐 바로 점검: http://127.0.0.1:${port}/checkpoints/cp16-r2/puzzles.html\n점검본 목록: http://127.0.0.1:${port}/dev/\n스도쿠 단독: http://127.0.0.1:${port}/\n종료: Ctrl+C`));
