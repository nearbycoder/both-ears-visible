// Offline stereo mix of the approved, edited Sound takes. FFmpeg decodes
// all inputs to the same sample rate and measures the final output.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const rate = 48000,
  length = 46 * rate,
  root = '.local/negative',
  stems = 'production/trailer';
mkdirSync(root, { recursive: true });
const bed = new Float32Array(length * 2),
  dialogue = bed.slice(),
  effects = bed.slice();
const gains = new Float32Array(length).fill(1);
const linear = db => 10 ** (db / 20);
const decoded = new Map();
function clip(name) {
  if (!decoded.has(name)) {
    const bytes = execFileSync(
      'ffmpeg',
      ['-v', 'error', '-i', name + '.mp3', '-f', 'f32le', '-ac', '2', '-ar', String(rate), '-'],
      { maxBuffer: 32 * 1024 * 1024 }
    );
    decoded.set(name, new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4));
  }
  return decoded.get(name);
}
function lay(bus, name, time, level, pan = 0, speed = 1) {
  const samples = clip(name);
  const gain = linear(level);
  const at = Math.round(rate * time);
  const amount = Math.floor(samples.length / (2 * speed)) - 1;
  for (let i = 0; i < amount && at + i < length; i++) {
    const pos = i * speed,
      j = Math.floor(pos),
      frac = pos - j;
    for (let c = 0; c < 2; c++) {
      const source = samples[2 * j + c] * (1 - frac) + samples[2 * j + 2 + c] * frac;
      bus[2 * (at + i) + c] += source * gain * (1 + (c ? 1 : -1) * pan);
    }
  }
}
function duck(start, end, db) {
  for (let i = Math.floor((start - 0.18) * rate); i < (end + 0.31) * rate; i++) {
    const t = i / rate;
    const f = Math.min(1, (t - start + 0.18) / 0.18, (end + 0.31 - t) / 0.31);
    const envelope = 0.5 - 0.5 * Math.cos(Math.PI * f);
    gains[i] = Math.min(gains[i], linear(envelope * db));
  }
}
lay(bed, stems + '/lift-off', 0, -1.2);
for (const [name, at, start, end, level = 3, depth = -7.5] of [
  ['flight', 0.13, 0.3, 1.98],
  ['little', 2.81, 2.95, 5.63],
  ['ears', 6.21, 6.31, 7.43],
  ['tight', 17.03, 17.17, 18.37],
  ['steady', 19.05, 19.28, 20.08],
  ['one', 23.01, 23.23, 24.14, 3.9],
  ['freeze', 28.23, 28.49, 29.33, 3.4, -9.4],
  ['bev', 32.15, 32.35, 33.03, 3.7],
  ['homeward', 39.24, 39.42, 41.52, 3.7, -11.2],
]) {
  lay(dialogue, stems + '/vo-' + name, at, level);
  duck(start, end, depth);
}
function fx(name, time, level = 0, pan = 0, pitch = 1) {
  lay(effects, 'public/sound/fx/' + name, time, level, pan, pitch);
}
fx('curtain', 2.18, -4, -0.14, 1.18);
fx('click', 4.46, -1, -0.19, 0.86);
fx('click', 7.98, 0, 0.06, 1.1);
fx('bell', 8.56, -3, 0.15, 1.29);
for (const [index, frames] of [
  [224, 235, 285],
  [334, 345, 395],
  [480, 492, 542],
  [704, 717, 767],
].entries()) {
  const [press, release, snap] = frames.map(t => t / 24);
  fx('squeeze', press - 0.04, 1, -0.14);
  for (let i = 0; i < 3; i++) fx('tick', release + (65 / 120) * i - 0.05, 1.3, 0.11, 1.015 + 0.1 * i);
  fx('flash', snap - 0.05, 1.4, 0.15);
  if (index !== 3) {
    fx('paper', snap + 0.12, -1.4, 0.25, 1.4);
    fx('seat', snap + 0.15, index === 1 ? -5 : -1, -0.21, 1.14 - 0.066 * index);
  }
}
fx('click', 12.34, -1, -0.22);
fx('stamp', 12.79, 1, -0.14, 1.2);
fx('click', 17.99, -1, -0.17);
fx('stamp', 19.06, 1.2, -0.1, 1.2);
fx('squeeze', 24.31, -1, -0.2, 0.83);
fx('click', 25.04, 0.6, -0.18, 0.72);
fx('stamp', 25.49, 2.2, -0.15, 1.13);
fx('click', 26.37, 1, -0.13);
fx('stamp', 26.66, 2, -0.18, 1.33);
fx('bell', 27.02, 0, 0.13, 1.17);
fx('click', 31.14, 2, -0.15, 0.83);
fx('tile', 31.49, -0.6, -0.14, 1.13);
fx('paper', 32.16, -1, 0.18, 1.13);
fx('click', 34.31, 1.5, -0.16);
for (let i = 0; i < 4; i++) {
  const at = (855 + 24 * i) / 24;
  fx('flash', at - 0.05, 2, 0.17);
  fx('stamp', at + 0.18, 0.3, 0.1, 1.04 + i * 0.09);
}
fx('bell', 39.03, 0.8, 0.07, 1.02);
fx('paper', 41.43, -4, -0.1, 0.89);
fx('stamp', 42.2, 1, 0.05, 0.85);

const out = new Float32Array(length * 2);
for (let i = 0; i < length; i++) {
  for (let ch = 0; ch < 2; ch++) {
    const j = i * 2 + ch;
    out[j] = bed[j] * gains[i] + dialogue[j] + effects[j] * (0.42 + 0.58 * gains[i]);
  }
}
writeFileSync(root + '/raw.f32', Buffer.from(out.buffer));
const input = ['-f', 'f32le', '-ar', String(rate), '-ac', '2', '-i', root + '/raw.f32'];
const target = 'loudnorm=I=-16.0:TP=-1.9:LRA=14';
const analysis = spawnSync(
  'ffmpeg',
  ['-hide_banner', '-nostats', ...input, '-af', target + ':print_format=json', '-f', 'null', '-'],
  { encoding: 'utf8' }
);
if (analysis.status) throw Error(analysis.stderr);
const stats = JSON.parse(analysis.stderr.match(/{[^}]+}/)[0]);
console.log('Pre-master', stats);
const measured =
  ':measured_I=' +
  stats.input_i +
  ':measured_TP=' +
  stats.input_tp +
  ':measured_LRA=' +
  stats.input_lra +
  ':measured_thresh=' +
  stats.input_thresh +
  ':offset=' +
  stats.target_offset;
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  ...input,
  '-af',
  target + measured + ':linear=true',
  '-ar',
  '48000',
  '-c:a',
  'pcm_s24le',
  root + '/master.wav',
]);
