// Edit decision list. Each entry is a hard cut into the 2560 x 1440 rushes.
// The frame number is inclusive. The coordinate pair is the camera centre.
import { spawnSync } from 'node:child_process';
import { accessSync } from 'node:fs';

const raw = '.local/negative';
const cuts = [
  [0, 1.23, 1280, 720], // the ticket
  [54, 1, 1280, 720], // curtain
  [91, 1.69, 1642, 642], // a pair of knees
  [108, 1, 1280, 720], // bow
  [150, 1.78, 1622, 617], // both ears, upside down
  [193, 1, 1280, 720], // tuck and begin the first shot
  [259, 1.38, 1350, 610], // sweep
  [286, 1, 1280, 720], // the stool lifts
  [348, 1.47, 1080, 626], // catch the rail
  [396, 1, 1280, 720], // the seat slides
  [411, 1.81, 1642, 566], // check the glass
  [437, 1, 1280, 720],
  [500, 1.5, 1610, 618], // third stamp
  [544, 1, 1280, 720],
  [586, 1.46, 1010, 614], // unwind
  [621, 1, 1280, 720], // a precise curl
  [663, 1.36, 1380, 648], // hush
  [717, 1.71, 1630, 575], // three
  [730, 1.89, 1630, 550], // two
  [743, 1, 1280, 720], // one
  [773, 1.085, 1280, 726], // print
  [796, 1.25, 1280, 751], // punch line
  [824, 1, 1280, 720], // retry
  [872, 1.28, 1415, 651],
  [896, 1.52, 1619, 617],
  [920, 1, 1280, 720],
  [939, 1.075, 1280, 720], // upside down inspection
  [984, 1.32, 1190, 713], // the old photograph
];
function expression(column) {
  return cuts.reduceRight(
    (rest, row, i) =>
      i === cuts.length - 1
        ? String(row[column])
        : 'if(lt(in,' + cuts[i + 1][0] + '),' + row[column] + ',' + rest + ')',
    ''
  );
}
for (let i = 0; i < 1014; i++) accessSync(raw + '/' + String(i).padStart(4, '0') + '.jpg');
const size = '1920x1080',
  fps = 24;
const colour =
  'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv444p';
const finish = 'format=yuv420p,setsar=1,setpts=PTS-STARTPTS';
const graph = [
  '[0:v]' +
    colour +
    ",zoompan=z='" +
    expression(1) +
    "':x='" +
    expression(2) +
    "-iw/zoom/2':y='" +
    expression(3) +
    "-ih/zoom/2':s=" +
    size +
    ':fps=' +
    fps +
    ':d=1,' +
    finish +
    '[game]',
  '[1:v]' + colour + ',scale=1920:1080:flags=lanczos,' + finish + '[card]',
  '[game][card]concat=n=2:v=1:a=0[out]',
].join(';');
const args = [
  '-hide_banner',
  '-nostdin',
  '-y',
  '-loglevel',
  'error',
  '-filter_complex_threads',
  '4',
  '-framerate',
  '24',
  '-start_number',
  '0',
  '-i',
  raw + '/%04d.jpg',
  '-framerate',
  '24',
  '-loop',
  '1',
  '-t',
  '3.75',
  '-i',
  raw + '/card.jpg',
  '-i',
  raw + '/master.wav',
  '-filter_complex',
  graph,
  '-map',
  '[out]',
  '-map',
  '2:a',
  '-c:v',
  'libx264',
  '-preset',
  'medium',
  '-threads',
  '6',
  '-profile:v',
  'high',
  '-level:v',
  '4.1',
  '-pix_fmt',
  'yuv420p',
  '-r',
  '24',
  '-g',
  '48',
  '-crf',
  '18',
  '-maxrate',
  '8000k',
  '-bufsize',
  '18000k',
  '-color_range',
  'tv',
  '-colorspace',
  'bt709',
  '-color_trc',
  'bt709',
  '-color_primaries',
  'bt709',
  '-c:a',
  'aac',
  '-b:a',
  '192k',
  '-ar',
  '48000',
  '-movflags',
  '+faststart',
  '-metadata',
  'title=Both Ears Visible | Gameplay Trailer',
  '-metadata',
  'artist=nearbycoder',
  '-metadata',
  'comment=Captured in Both Ears Visible. Original score, effects and narration.',
  'public/media/trailer.mp4',
];
const result = spawnSync('ffmpeg', args, { stdio: 'inherit' });
if (result.status !== 0) throw Error('Film export failed');
