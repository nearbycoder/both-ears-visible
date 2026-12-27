// An inked puppet. Its face uses the same coordinates as Blood's ear and
// muzzle tests. Blink, pupils, nostrils, lip and brows have independent timing.
import {
  ink,
  umber,
  gold,
  bone,
  peach,
  red,
  paint,
  line,
  oval,
  dot,
  link,
  grad,
  at,
  random,
  clamp,
  shade,
  flat,
  sunburst,
} from './ink.js';

const edge = '#531d21',
  chocolate = '#742418',
  tufts = '#521725';
const jaw =
  'M-49 44 C-51 17 -31 4 -3 4 C28 3 49 14 50 43 C52 65 37 79 16 79 C5 79 -1 77 -11 79 C-31 82 -48 70 -49 44Z';
const skull = 'M-48 -9 Q-52 -54 -27 -62 C-13 -69 16 -69 30 -61 Q51 -51 48 -9 L43 32 L-44 30 Z';
const ear = 'M37 -38 C60 -56 85 -54 119 -32 C108 -6 87 2 68 -8 C56 -13 49 -26 40 -22 Z';
const fleck =
  'M-1 -1 C-.53 -1.1 -.21 -1.15 .26 -.92 Q.94 -.61 .95 -.28 C1.1 .11 1.05 .54 .55 .75 Q.05 1.05 -.46 .94 C-.89 .92 -1.1 .32 -.99 -.12 Z';

function fuzzy(c, x, y, r) {
  const rnd = random(120);
  const p = new Path2D();
  for (let n = 0; n < 60; n++) {
    const a = (n * Math.PI) / 30,
      t = r * (0.87 + rnd() * 0.21);
    p.lineTo(x + Math.cos(a) * t, y + Math.sin(a) * t);
  }
  p.closePath();
  paint(c, p, tufts, tufts, 1);
  for (let i = 0; i < 12; i++)
    dot(c, x + (rnd() - 0.6) * r * 1.35, y + (rnd() - 0.66) * r * 1.3, 0.4 + rnd() * 0.6, '#a0331e');
}
function side(c, flop, horn) {
  at(c, 39, -31, flop);
  c.translate(-39, 31);
  paint(c, ear, grad(c, 37, -65, 77, 0, '#ffe96f', gold, '#e16e22'), edge, 2.3);
  paint(
    c,
    'M45 -31 Q67 -52 115 -32 C100 -15 86 -1 65 -16 Q57 -24 45 -26Z',
    grad(c, 77, -41, 86, -8, '#a0372c', '#ec684a', '#ffaf7e')
  );
  line(c, 'M44 -31 C62 -48 86 -45 114 -32', '#ffde75', 1.8);
  line(c, 'M52 -29 Q69 -33 84 -25', '#bd4633', 1.4);
  line(c, 'M85 -11 Q100 -11 115 -30', '#ffcb82', 1.65);
  c.restore();
  at(c, 16, -55, horn);
  paint(c, 'M-8 0 C-2 -11 0 -20 0 -34 L12 -34 Q12 -14 16 -1 Z', gold, edge, 2.5);
  line(c, 'M4 -28 L2 -10', '#ffdb66', 2.8);
  fuzzy(c, 6, -36, 10.4);
  c.restore();
}

export function face(c, x, y, angle = 0, scale = 1, pose = {}) {
  const {
    time = 0,
    look = 0,
    gaze = 0,
    worry = 0,
    smile = 0,
    surprise = 0,
    flop = 0,
    still = false,
    eyes = 1,
  } = pose;
  at(c, x, y, angle, scale);
  const blink = still ? 1 : clamp(Math.abs(((time + 1.7) % 4.25) - 2.09) * 11, 0.035, 1);
  const opening = clamp(blink * eyes, 0.045, 1);
  for (const s of [-1, 1]) {
    at(c, 0, 0, 0, s, 1);
    side(c, flop * (0.035 + s * 0.016), flop * 0.06);
    c.restore();
  }
  paint(c, skull, grad(c, -42, -56, 40, 32, '#ffcf39', '#ffae17', '#f29018'), edge, 2.45);
  line(c, 'M-43 -27 Q-43 -51 -23 -59', '#ffdd66', 3.5);
  for (const [px, py, rx, ry, rot] of [
    [-2, -22, 5.5, 5.9, 0.32],
    [1, -6, 5, 4, 0.52],
    [-40, 12, 5, 8, -0.42],
    [41, 11, 5.3, 8, 0.36],
    [30, -51, 7, 4.3, 0.6],
    [-32, -50, 5, 4, 0.1],
  ]) {
    at(c, px, py, rot, rx, ry);
    paint(c, fleck, umber);
    c.restore();
  }
  paint(
    c,
    'M-5 -53 Q-23 -58 -26 -72 Q-18 -66 -12 -67 Q-24 -81 -20 -91 Q-16 -77 -6 -76 Q-11 -86 -2 -98 Q-4 -85 4 -75 Q8 -84 18 -86 Q8 -77 12 -68 Q20 -72 26 -67 Q12 -66 12 -55 Q6 -67 1 -66 Q7 -59 6 -49 Q-1 -56 -6 -63Z',
    tufts
  );
  line(c, 'M-17 -75 Q-15 -71 -8 -68', '#99311a', 1.4);
  for (const s of [-1, 1]) {
    at(c, 23 * s, -12, s * 0.06, s, 1);
    const blinkHeight = 17.9 * opening;
    at(c, 0, -23 - s * 4 * worry - surprise * 3, (worry - 0.17) * 0.27);
    paint(c, 'M-12 1 Q-3 -12 9 -5 Q14 -2 14 2 Q5 -5 -1 -3 Q-8 -2 -12 1Z', tufts);
    c.restore();
    at(c, 0, 0, 0, 1, opening);
    paint(c, 'M12 -10 Q25 -8 33 -19 Q29 -9 18 -6 Q28 -5 35 -10 Q30 0 17 0 Q26 4 31 0 Q27 7 12 5 Z', ink);
    c.restore();
    oval(c, 0, 0, 17.7, blinkHeight, '#fff3d4', ink, 2.25);
    if (opening > 0.26) {
      c.save();
      c.beginPath();
      c.ellipse(0, 0, 17, blinkHeight - 0.25, 0, 0, Math.PI * 2);
      c.clip();
      const px = -3 + s * look * 8,
        py = 1 + gaze * 9;
      oval(c, px, py, 5.8, 6.45, '#26121c');
      dot(c, px - 1.2 * s, py - 2.65, 1.28, '#fff6eb');
      c.restore();
    } else line(c, 'M-17 1 Q0 5 18 0', ink, 2.5);
    c.restore();
  }
  paint(c, jaw, grad(c, -9, 0, 10, 82, '#ffe3ad', peach, '#ffa769'), edge, 2.55);
  line(c, 'M-45 39 Q-43 12 -12 9', '#ffefbb', 3.5);
  for (const s of [-1, 1]) {
    at(c, s * 20.7, 30, s * 0.13);
    oval(c, 0, 0, 5.5 + surprise * 1.4, 9.4, ink);
    line(c, 'M-4 -6 Q-1 -10 3 -7', '#9e4e32', 1.6);
    if (scale > 1.6) {
      // The rubbery reflection of the booth light comes into focus at
      // very short distances. It stays on the developed print.
      line(c, 'M-3 1 Q-3 6 0 7', '#813f41', 1.2);
      oval(c, -2.2, -3, 1, 2, '#fff6ce', null, 0, 0.3);
      dot(c, 0, -5, 0.46, '#fff6ce');
      line(c, 'M-6.5 6 Q-4 12 2 11', '#fff0bf', 1.05);
      dot(c, 4.3, 10, 0.72, '#fff0bf');
    }
    c.restore();
    for (const [fx, fy, fr] of [
      [31, 44, 1.3],
      [35, 40, 1],
      [38, 47, 1.2],
      [32, 50, 0.7],
    ])
      dot(c, s * fx, fy, fr, '#c77344');
  }
  if (surprise > 0.56) {
    oval(c, 0, 59, 7, 9, tufts);
    oval(c, 0, 64, 4, 2.9, '#f77961');
  } else if (smile > 0.72) {
    paint(c, 'M-18 54 Q-6 61 17 53 Q2 82 -18 54Z', ink, ink, 2);
    paint(c, 'M-9 62 Q-1 58 7 63 Q1 71 -9 62Z', '#e76750');
  } else {
    c.beginPath();
    c.moveTo(-12, 60 - smile * 3);
    c.quadraticCurveTo(0, 56 + smile * 15 - worry * 3, 12, 60 - smile * 3);
    c.lineWidth = 2.85;
    c.strokeStyle = ink;
    c.stroke();
  }
  c.restore();
}

export function ghost(c, x, y, rot, scale = 1) {
  at(c, x, y, rot, scale);
  c.strokeStyle = '#fffacf';
  c.lineWidth = 2;
  for (const dir of [-1, 1]) {
    at(c, 0, 0, 0, dir, 1);
    line(c, ear, '#fffacf', 1.8);
    c.restore();
  }
  line(c, skull, '#fffacf', 2);
  line(c, jaw, '#fffacf', 2);
  c.restore();
}

export function remote(c, x, y, rotation, squeeze = 0, scale = 1) {
  at(c, x, y, rotation, scale, scale);
  at(c, 0, 0, 0, 1 - squeeze * 0.37, 1 + squeeze * 0.07);
  paint(
    c,
    'M-5 0 C-7 8 -20 18 -19 35 C-17 63 17 63 19 35 C21 17 6 8 5 0Z',
    grad(c, -21, 25, 20, 25, '#a41e19', '#ff4932', red, '#94101a'),
    ink,
    2.5
  );
  line(c, 'M-3 3 C-11 18 -17 38 -6 49', '#9d151b', 1.45);
  line(c, 'M4 4 Q18 36 6 51', '#901522', 1.45);
  line(c, 'M-10 17 Q-16 27 -15 34', '#ffc089', 3.6);
  line(c, 'M-3 4 Q-6 17 -5 26', '#ff835c', 1.5);
  paint(c, 'M-6 0 L-6 -7 L6 -7 L6 0Z', '#b49768', ink, 2.2);
  link(c, -4, -3, -1, -3, bone, 2.2);
  c.restore();
  c.restore();
}

function vectorChain(points) {
  // Arc length re-sampling lets the hide follow the bend without stretching
  // individual patches into long streaks when a bend doubles back.
  const line = [],
    dist = [];
  let length = 0;
  for (let n = 0; n < points.length - 1; n++) {
    const v0 = points[Math.max(0, n - 1)],
      v1 = points[n],
      v2 = points[n + 1],
      v3 = points[Math.min(points.length - 1, n + 2)];
    const count = 14;
    for (let i = n === 0 ? 0 : 1; i <= count; i++) {
      const t = i / count;
      const evalPoint = j =>
        (2 * v1[j] +
          (-v0[j] + v2[j]) * t +
          (2 * v0[j] - 5 * v1[j] + 4 * v2[j] - v3[j]) * t * t +
          (-v0[j] + 3 * v1[j] - 3 * v2[j] + v3[j]) * t * t * t) *
        0.5;
      const p = [evalPoint(0), evalPoint(1)];
      if (line.length) length += Math.hypot(line.at(-1)[0] - p[0], line.at(-1)[1] - p[1]);
      line.push(p);
      dist.push(length);
    }
  }
  return { line, dist, length };
}

const spots = random(739),
  hide = Array.from({ length: 40 }, (_, n) => [
    n % 2 === 0 ? -0.57 + spots() * 0.3 : 0.28 + spots() * 0.37,
    0.36 + spots() * 0.2,
    0.35 + spots() * 0.2,
    spots() * 2,
  ]);

export function neck(c, points, thickness = 1) {
  const { line: centres, dist, length } = vectorChain(points);
  const offset = (i, d) => {
    const a = centres[Math.max(0, i - 1)],
      b = centres[Math.min(i + 1, centres.length - 1)];
    const theta = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const radius = thickness * (42 - (dist[i] / length) * 16);
    return [
      centres[i][0] - Math.sin(theta) * radius * d,
      centres[i][1] + Math.cos(theta) * radius * d,
      theta,
      radius,
    ];
  };
  const branch = (from, to, side) => {
    const p = new Path2D();
    for (let i = from; i <= to; i++) {
      const v = offset(i, side);
      p.lineTo(v[0], v[1]);
    }
    return p;
  };
  // Paint a series of overlapping ribbons. Seams are open across the neck
  // and inked only on the outer edges, including where it overlaps itself.
  const ribbons = [0, Math.floor((centres.length - 1) * 0.53), centres.length - 1];
  for (let n = 1; n < ribbons.length; n++) {
    const l = Math.max(0, ribbons[n - 1] - 1),
      r = ribbons[n];
    const shell = branch(l, r, 1);
    for (let i = r; i >= l; i--) {
      const v = offset(i, -1);
      shell.lineTo(v[0], v[1]);
    }
    shell.closePath();
    paint(c, shell, gold);
    c.save();
    c.clip(shell);
    paint(c, branch(l, r, -0.96), null, '#df6514', 14 * thickness);
    paint(c, branch(l, r, 0.89), null, '#ffda5d', 7 * thickness);
    for (let z = 0; z < hide.length; z++) {
      const d = ((z + 0.35) * length) / 21;
      if (d < dist[l] - 30 || d > dist[r] + 30) continue;
      let i = 0;
      while (i + 1 < dist.length && dist[i + 1] < d) i++;
      const [side, rx, ry, angle] = hide[z];
      const [x, y, a, radius] = offset(i, side);
      at(c, x, y, a + angle, rx * radius, ry * radius);
      paint(c, fleck, z % 3 === 0 ? '#812916' : chocolate);
      c.restore();
    }
    c.restore();
    line(c, branch(l, r, 1), edge, 3.15 * thickness);
    line(c, branch(l, r, -1), edge, 3.15 * thickness);
  }
}

export function knees(c, x, y, scale = 1, rise = 0) {
  at(c, x, y, 0, scale);
  // Small tufted tail swings behind the haunch.
  line(c, 'M-44 -53 C-104 -91 -85 4 -131 0', ink, 8);
  line(c, 'M-44 -53 C-104 -91 -85 4 -131 0', gold, 3.9);
  paint(c, 'M-119 -4 Q-133 -17 -148 -1 L-141 -2 L-149 6 Q-123 18 -119 -4Z', tufts, ink, 2);
  for (let n = 0; n < 2; n++) {
    at(c, 0, n === 0 ? -18 : 4, (n === 0 ? -0.19 : -0.024) - Math.max(0, rise) * 0.0057);
    paint(
      c,
      'M-36 -41 Q5 -36 51 -32 Q93 -36 92 3 L107 94 L73 99 L50 13 Q-36 34 -52 10Z',
      n ? '#fca51b' : '#d77a1d',
      edge,
      3
    );
    for (const [u, v, rx, ry, a] of [
      [35, -12, 15, 12, 0.25],
      [68, -7, 13, 17, -0.55],
      [78, 32, 12, 11, 0.1],
      [93, 65, 12, 16, 0.24],
    ])
      oval(c, u, v, rx, ry, chocolate, null, 0, a);
    paint(
      c,
      'M72 89 Q83 94 106 86 Q129 99 127 115 Q106 126 77 119 Z',
      grad(c, 78, 86, 89, 123, '#843427', '#3a1924'),
      ink,
      3
    );
    line(c, 'M102 95 Q111 108 107 120', ink, 2);
    c.restore();
  }
  paint(c, 'M-59 4 Q-93 -31 -50 -90 Q-8 -116 24 -104 Q65 -83 56 -25 Q18 18 -59 4Z', gold, edge, 3);
  for (const [u, v, rx, ry, a] of [
    [-45, -49, 19, 15, 0.22],
    [-9, -39, 11, 17, 0.27],
    [22, -52, 18, 14, -0.61],
    [-32, -14, 16, 11, 0.1],
    [5, -10, 11, 8, 0.52],
    [38, -82, 11, 10, 0.4],
  ])
    oval(c, u, v, rx, ry, chocolate, null, 0, a);
  line(c, 'M-45 -16 Q-10 8 28 -13', '#e47717', 4);
  // The collar of Bev's travelling scarf sits over the shoulder hinge.
  at(c, -16, -94, -0.14);
  paint(c, 'M-26 0 Q-58 -24 -83 -18 Q-69 -2 -61 2 Q-84 3 -87 19 Q-64 26 -36 10Z', '#297373', ink, 2.8);
  line(c, 'M-54 -6 L-74 -14 M-52 8 L-73 13', '#81c2a3', 2.2);
  paint(c, 'M-44 -14 Q-4 -23 39 -11 L44 5 Q25 22 -37 12Z', '#1f7776', ink, 3);
  paint(c, 'M-45 -6 Q-1 6 40 -3 Q37 8 38 11 Q-5 30 -45 6Z', '#60ba9b', ink, 2.5);
  line(c, 'M-39 -11 Q-1 -17 29 -10', '#97dfae', 2.6);
  oval(c, -42, 1, 13, 11, '#6bc6a4', ink, 2.3, -0.19);
  for (let i = -1; i <= 2; i++) dot(c, 14 * i - 6, 8 - i * 0.35, 2.3, bone);
  c.restore();
  c.restore();
}

export function stars(c, x, y, t) {
  for (let i = 0; i < 5; i++) {
    const a = (i * 0.4 + t) * Math.PI;
    at(c, x + Math.cos(a) * 66, y + Math.sin(a) * 14, a, 1);
    sunburst(c, 0, 0, 8, bone, 5, 0.48);
    c.restore();
  }
}
