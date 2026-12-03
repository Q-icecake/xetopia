// 배포판의 파일만 같은 컴퓨터에 제공한다. 창을 닫으면 서버도 함께 끝난다.
const { createServer } = require('node:http');
const { createReadStream } = require('node:fs');
const { realpath, stat } = require('node:fs/promises');
const path = require('node:path');
const { pipeline } = require('node:stream/promises');
const { spawn } = require('node:child_process');

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.txt': 'text/plain; charset=utf-8',
};

function mediaRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || !size || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end && start < size ? { start, end } : null;
}

async function serve(root, req, res) {
  if (req.headers.host !== '127.0.0.1:' + req.socket.localPort) return res.writeHead(403).end();
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    if (name === '/favicon.ico') return res.writeHead(204).end();
    if (/[\\:\x00]/.test(name)) return res.writeHead(400).end();
    const file = await realpath(path.join(root, name.endsWith('/') ? name + 'index.html' : name));
    const rel = path.relative(root, file);
    const type = mime[path.extname(file)];
    if (!type || rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel))
      return res.writeHead(404).end();
    const info = await stat(file);
    if (!info.isFile()) return res.writeHead(404).end();
    const headers = { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes' };
    let range;
    if (req.headers.range) {
      range = mediaRange(req.headers.range, info.size);
      if (!range) return res.writeHead(416, { 'Content-Range': 'bytes */' + info.size }).end();
      headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + info.size;
    }
    headers['Content-Length'] = range ? range.end - range.start + 1 : info.size;
    res.writeHead(range ? 206 : 200, headers);
    if (req.method === 'HEAD') res.end();
    else await pipeline(createReadStream(file, range), res);
  } catch {
    if (!res.headersSent && !res.destroyed) res.writeHead(404).end();
  }
}

async function start() {
  const root = await realpath(path.join(path.dirname(process.execPath), '자료', 'web'));
  await stat(path.join(root, 'index.html'));
  const server = createServer((req, res) => serve(root, req, res));
  // 기존 게임이나 다른 프로그램이 쓰는 포트는 그대로 둔다.
  for (let port = 5173; port <= 65535; port++) {
    try {
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, '127.0.0.1', () => { server.off('error', reject); resolve(); });
      });
    } catch (error) {
      server.removeAllListeners('listening');
      if (error.code === 'EADDRINUSE') continue;
      throw error;
    }
    const address = 'http://127.0.0.1:' + port + '/';
    console.log('XETOPIA · 인터넷 창에서 게임을 엽니다.\n' + address +
      '\n창이 열리지 않으면 위 주소를 인터넷 창에 입력해 주세요.\n이 창을 닫으면 게임이 꺼집니다.');
    // 주소는 위에서 만든 로컬 주소만 넘긴다. PATH의 Node나 명령 해석기를 사용하지 않는다.
    const opener = path.join(process.env.SystemRoot, 'System32', 'rundll32.exe');
    const child = spawn(opener, ['url.dll,FileProtocolHandler', address], { windowsHide: true, stdio: 'ignore' });
    child.on('error', () => console.log('위 주소를 인터넷 창에 입력해 주세요.'));
    child.unref();
    return;
  }
  throw Error('사용할 수 있는 포트가 없습니다.');
}
start().catch(() => {
  console.error('게임을 열지 못했어요. 압축을 모두 푼 폴더에서 다시 실행해 주세요.\n이 창을 닫으면 끝납니다.');
  process.exitCode = 1;
  if (process.stdin.isTTY) process.stdin.resume();
});
