import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync as read, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { lines } from '../public/play/lines.js';

const file = 'public/media/trailer.mp4';
const probe = path =>
  JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', path], {
      encoding: 'utf8',
    })
  );

test('movie is fast-start AVC/AAC with matching picture and stereo sound durations', () => {
  const { streams, format } = probe(file);
  const [v, a] = streams;
  assert.equal(v.codec_name, 'h264');
  assert.equal(v.pix_fmt, 'yuv420p');
  assert.equal(v.width, 1920);
  assert.equal(v.height, 1080);
  assert.equal(v.r_frame_rate, '24/1');
  assert.equal(v.nb_frames, '1104');
  assert.equal(a.codec_name, 'aac');
  assert.equal(a.channels, 2);
  assert.equal(a.sample_rate, '48000');
  assert(Math.abs(a.duration - v.duration) < 0.01);
  assert.equal(Number(format.duration), 46);
  const bytes = read(file);
  assert(bytes.indexOf('moov') > 0 && bytes.indexOf('moov') < bytes.indexOf('mdat'));
  assert(bytes.length < 50 * 1024 * 1024);
  const forbidden = ['/home/', 'C:\\Users\\', '.local/'];
  for (const x of forbidden) assert(!Object.values(format.tags).some(v => v.includes(x)));
});

test('English timed text preserves every spoken word, remains readable and fits the movie', () => {
  const text = read('public/media/trailer.vtt', 'utf8');
  const [intro, ...blocks] = text.trim().split(/\n\n/);
  assert.equal(intro, 'WEBVTT');
  let end = 0;
  const parse = stamp => stamp.split(':').reduce((t, n) => 60 * t + Number(n), 0);
  const spoken = [];
  for (const block of blocks) {
    const [range, ...caption] = block.split('\n');
    const [inTime, outTime] = range.split(' --> ').map(parse);
    assert(inTime >= end && outTime > inTime && outTime <= 46);
    end = outTime;
    assert(caption.length <= 2);
    assert(caption.join(' ').length / (outTime - inTime) <= 20, 'Fast cue ' + caption);
    for (const line of caption) {
      assert(line.length <= 42, 'Long line ' + line);
      if (!line.startsWith('[')) spoken.push(line);
    }
  }
  assert.deepEqual(spoken, [
    'Bev has a flight to catch.',
    'All we need is four little photographs.',
    'Both ears visible.',
    "Bit of a squeeze, isn't it?",
    'Steady now.',
    'One more.',
    "Don't move.",
    'Oh, Bev.',
    "Come on. Let's get you home.",
  ]);
  const transcript = read('public/media/transcript.html', 'utf8');
  for (const line of spoken) assert(transcript.includes(line));
});

test('every voiced line has a local file of the stated duration', () => {
  assert.equal(Object.keys(lines).length, 36);
  assert.equal(lines.ceiling[0], 'Three perfect photos. One ceiling tile.');
  for (const [id, [text, seconds]] of Object.entries(lines)) {
    assert(text.length > 1);
    const data = probe('public/sound/mabel/' + id + '.mp3');
    assert.equal(data.streams.length, 1);
    assert.equal(data.streams[0].codec_name, 'mp3');
    assert(Math.abs(Number(data.streams[0].duration) - seconds) < 0.09, id);
  }
});

test('all runtime HTML, CSS, module and font references resolve below the site root', () => {
  const root = resolve('public');
  const visited = new Set();
  const walk = path => {
    const full = statSync(path).isDirectory() ? resolve(path, 'index.html') : path;
    if (visited.has(full)) return;
    visited.add(full);
    assert(full.startsWith(root + '/'));
    if (!/\.(html|css|js)$/.test(full)) return;
    const source = read(full, 'utf8');
    const refs = full.endsWith('.html')
      ? /\b(?:src|href)="([^"]+)"/g
      : full.endsWith('.css')
        ? /url\(["']?([^)'"\s]+)["']?\)/g
        : /(?:from\s+|import\(|new URL\()["'](\.\.?\/[^'"]+\.[a-z0-9]+)["']/g;
    for (const match of source.matchAll(refs)) {
      const link = match[1];
      if (link.startsWith('#') || link.startsWith('https://')) continue;
      assert(!link.startsWith('/') && !link.startsWith('http:'), link);
      const next = resolve(dirname(full), link);
      assert(existsSync(next), 'Missing ' + link + ' in ' + full);
      walk(next);
    }
  };
  walk(resolve('public/index.html'));
  assert(visited.has(resolve('public/play/booth.wasm')));
  for (const n of [1, 2, 3, 4, 5]) {
    const frame = probe('public/media/gameplay-' + n + '.jpg').streams[0];
    assert.deepEqual([frame.width, frame.height], [1600, 1000]);
  }
});
