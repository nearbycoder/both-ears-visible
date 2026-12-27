import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { serve } from './serve.mjs';

const server = process.env.SITE ? null : await serve();
const base = process.env.SITE || server.url;
assert(base.endsWith('/'), 'SITE must include its trailing slash');
const files = [];
async function visit(dir = '') {
  for (const file of await readdir('public/' + dir, { withFileTypes: true })) {
    if (file.name.startsWith('.')) continue;
    const path = dir + file.name;
    if (file.isDirectory()) await visit(path + '/');
    else files.push(path);
  }
}
const crossOrigin = new Set([
  'media/trailer-720.mp4',
  'media/trailer.mp4',
  'media/trailer.vtt',
  'sound/mabel/ceiling.mp3',
]);
const fingerprint = bytes => createHash('sha256').update(bytes).digest('hex');
let bytes = 0;
try {
  await visit();
  const failures = [];
  let next = 0;
  async function check() {
    while (next < files.length) {
      const path = files[next++];
      try {
        const reply = await fetch(new URL(path.replace(/index\.html$/, ''), base), {
          signal: AbortSignal.timeout(90000),
        });
        assert.equal(reply.status, 200, 'HTTP ' + reply.status);
        if (crossOrigin.has(path)) assert.equal(reply.headers.get('access-control-allow-origin'), '*');
        if (path.endsWith('.wasm'))
          assert.match(reply.headers.get('content-type'), /^application\/wasm/);
        const actual = Buffer.from(await reply.arrayBuffer());
        const expected = await readFile('public/' + path);
        assert.equal(fingerprint(actual), fingerprint(expected));
        bytes += actual.length;
      } catch (e) {
        failures.push([path, e.message]);
      }
    }
  }
  await Promise.all([check(), check(), check()]);
  assert.deepEqual(failures, []);
  console.log(files.length + ' published files match, ' + bytes + ' bytes.');
  console.log('Blood SHA-256', fingerprint(await readFile('public/play/booth.wasm')));
} finally {
  server?.close();
}
