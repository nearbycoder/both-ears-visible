import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../public/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt; charset=utf-8',
  '.json': 'application/json',
};
export async function serve(port = 0) {
  const server = http.createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, 'http://localhost');
      const file = resolve(
        dir,
        '.' + decodeURIComponent(pathname) + (pathname.endsWith('/') ? 'index.html' : '')
      );
      if (!file.startsWith(dir)) throw Error();
      const info = await stat(file);
      if (info.isDirectory()) {
        res.writeHead(301, { Location: pathname + '/' });
        res.end();
        return;
      }
      const header = {
        'Content-Type': types[extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        'Access-Control-Allow-Origin': '*',
        'Accept-Ranges': 'bytes',
      };
      const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      const start = range ? +range[1] : 0;
      const end = Math.min(Number(range?.[2] || info.size - 1), info.size - 1);
      if (start > end) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + info.size });
        res.end();
        return;
      }
      if (range) header['Content-Range'] = 'bytes ' + start + '-' + end + '/' + info.size;
      res.writeHead(range ? 206 : 200, { ...header, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') res.end();
      else createReadStream(file, { start, end }).pipe(res);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });
  await new Promise((resolve, reject) =>
    server.once('error', reject).listen(port, '127.0.0.1', resolve)
  );
  return { url: 'http://127.0.0.1:' + server.address().port + '/', close: () => server.close() };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const s = await serve(Number(process.env.PORT || 8080));
  console.log('Playing at ' + s.url);
}
