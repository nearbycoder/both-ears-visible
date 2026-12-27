// Make only the web rendition. Both passes read the released 1080p movie.
// Keep pass logs and incomplete files outside the web root.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs';

mkdirSync('.local', { recursive: true });
const dir = mkdtempSync('.local/trailer-720-');
const output = dir + '/trailer-720.mp4';
// Frame numbers from the 24 fps cut. Split long shots and leave nearly two
// seconds between the first two keyframes on the opening ticket.
const keys = [
  0, 45, 54, 91, 108, 150, 193, 226, 259, 286, 317, 348, 396, 411, 437, 468, 500, 544, 586, 621, 663,
  690, 717, 743, 773, 796, 824, 872, 896, 920, 939, 984, 1014, 1059,
];
const args = [
  '-hide_banner',
  '-nostdin',
  '-y',
  '-loglevel',
  'warning',
  '-threads',
  '3',
  '-i',
  'public/media/trailer.mp4',
  '-map',
  '0:v:0',
  '-sn',
  '-dn',
  '-vf',
  'scale=1280:720:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709:out_color_matrix=bt709,setsar=1',
  '-c:v',
  'libx264',
  '-preset',
  'slow',
  // A single encoder thread makes VBV decisions repeatable on this build.
  '-threads:v',
  '1',
  '-profile:v',
  'high',
  '-level:v',
  '3.1',
  '-pix_fmt',
  'yuv420p',
  '-fps_mode:v',
  'passthrough',
  '-g',
  '48',
  '-keyint_min',
  '1',
  '-sc_threshold',
  '0',
  '-force_key_frames',
  keys.map(n => (n / 24).toFixed(7)).join(','),
  '-b:v',
  '2190k',
  '-maxrate:v',
  '2300k',
  '-bufsize:v',
  '830k',
  // Spend less on the nearly still ticket after its sharp first frame.
  // This leaves room for the poster and page images on a cold connection.
  '-x264-params',
  'nal-hrd=vbr:ref=5:rc-lookahead=48:vbv-init=0.91:zones=1,53,b=0.4',
  '-color_range',
  'tv',
  '-colorspace',
  'bt709',
  '-color_primaries',
  'bt709',
  '-color_trc',
  'bt709',
  '-passlogfile',
  dir + '/video',
];
try {
  execFileSync('ffmpeg', [...args, '-pass', '1', '-an', '-f', 'null', '-'], { stdio: 'inherit' });
  execFileSync(
    'ffmpeg',
    [
      ...args,
      '-pass',
      '2',
      '-map',
      '0:a:0',
      '-c:a',
      'copy',
      '-movflags',
      '+faststart',
      '-map_chapters',
      '-1',
      output,
    ],
    { stdio: 'inherit' }
  );
  renameSync(output, 'public/media/trailer-720.mp4');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
