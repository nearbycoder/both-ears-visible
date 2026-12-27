// The finder, print slot and downloadable contact sheet share a renderer.
// Every frame in the archive is a small set of pose samples from the sweep.
import {
  ink,
  bone,
  red,
  dark,
  gold,
  mint,
  petrol,
  paint,
  line,
  oval,
  dot,
  box,
  link,
  grad,
  write,
  at,
  shade,
  flat,
  grain,
  canvas,
  setup,
  bolt,
  clamp,
  random,
} from './ink.js';
import { face, ghost, remote } from './bev.js';
import { COUNT, EXPOSE, HELD, REJECT } from './machine.js';
import { expression } from './booth.js';

export const reasons = [
  'Cleared',
  'Only knees',
  'Ear outside',
  'Nose off mark',
  'Too much wobble',
  'Ceiling tile',
  'Rail tangled',
  'Head turned',
];
export const labels = ['Front & centre', 'Going up', 'Slide forward', 'Final clearance'];
const chalk = '#fff5d8',
  lime = '#bcff87',
  rose = '#ff6642',
  deep = '#0f4049';
const paperBacks = [];
function paperBack(mode) {
  if (!paperBacks[mode]) {
    const sheet = canvas(760, 860),
      c = setup(sheet.getContext('2d'));
    c.scale(2, 2);
    const fill = c.createRadialGradient(190, 180, 10, 191, 191, 310);
    const tones = mode ? ['#99d8e1', '#438eaf', '#28465f'] : ['#87c9b6', '#3c958d', '#195659'];
    tones.forEach((tone, i) => fill.addColorStop(i / 2, tone));
    box(c, 0, 0, 380, 430, fill);
    c.save();
    c.globalAlpha = 0.2;
    for (let i = 0; i < 55; i++)
      for (let j = 0; j < 47; j++) {
        const x = 4 + j * 8 + (i % 2) * 4,
          y = i * 8;
        dot(c, x, y, Math.min(1.5, (Math.abs(y - 200) + Math.abs(x - 190)) * 0.005), '#093c48');
      }
    c.restore();
    grain(c, 0, 0, 380, 430, 0.31);
    paperBacks[mode] = sheet;
  }
  return paperBacks[mode];
}

export function snapshot(g, expressionNow) {
  return {
    x: +g.face_x.toFixed(2),
    y: +g.face_y.toFixed(2),
    r: +g.roll.toFixed(4),
    z: +g.zoom.toFixed(4),
    tile: g.tile > 0,
    look: +expressionNow.look.toFixed(2),
    gaze: +expressionNow.gaze.toFixed(2),
    smile: +expressionNow.smile.toFixed(2),
    worry: +expressionNow.worry.toFixed(2),
    surprise: +expressionNow.surprise.toFixed(2),
  };
}

function legs(c, t) {
  for (const s of [-1, 1]) {
    at(c, 68 * s, 148, 0.08 * s, s, 1);
    paint(c, 'M-32 63 L-32 -23 Q-45 -64 -17 -102 C38 -158 75 -95 65 -52 Q45 -12 41 67Z', gold, ink, 3.5);
    for (const [x, y, a, b] of [
      [-17, -43, 16, 20],
      [39, -9, 12, 11],
      [29, -88, 25, 17],
      [3, 16, 18, 13],
    ])
      oval(c, x, y, a, b, '#84221e', null, 1, 0.35);
    line(c, 'M-22 -69 Q-5 -111 36 -105', '#ffdb75', 6);
    c.restore();
  }
  remote(c, -4, 99, Math.sin(t * 2) * 0.07, 0, 1.38);
}
function ceiling(c) {
  at(c, 21, -193, 0.98);
  line(c, 'M-8 0 Q-4 113 94 68 T186 52', ink, 3.5);
  box(c, -10, -20, 204, 60, '#f2c078', ink, 3, 4);
  box(c, -7, -24, 204, 58, '#ffe8af', ink, 3, 4);
  bolt(c, 5, 5, 0.3, 8);
  bolt(c, 186, 3, 1.6, 8);
  const rand = random(715);
  for (let j = 0; j < 36; j++)
    dot(c, rand() * 145 + 22, rand() * 49 - 20, rand() * 1.9 + 0.35, '#be8954');
  c.restore();
  line(c, 'M-161 -196 Q-97 -48 21 -193', '#20212a', 3.5);
}

function portrait(c, p, t = 0, motion = false, pose = null) {
  const { x, y, r, z = 1 } = p;
  if (y < -184 && z === 1) {
    if (p.tile) ceiling(c);
    else legs(c, t);
    if (y < -304 || p.tile) return;
  }
  at(c, x, y, r, z);
  // Front elevation of the neck, seen past the chin.
  const neckPath =
    'M-30 22 Q-49 117 -43 168 Q-99 176 -145 235 L-158 616 L151 616 L135 243 Q103 188 44 168 Q36 110 33 19Z';
  paint(c, neckPath, grad(c, -45, 0, 43, 0, '#e4711c', '#ffb324', '#ffb324', '#df721a'), ink, 3);
  c.save();
  c.clip(new Path2D(neckPath));
  for (const [u, v, rx, ry, ang] of [
    [-27, 88, 16, 23, -0.5],
    [33, 96, 21, 16, 0.12],
    [-6, 132, 17, 21, -0.5],
    [-39, 147, 10, 14, 0.5],
    [39, 146, 16, 25, 0.43],
    [11, 182, 18, 15, 0.6],
    [-42, 195, 17, 25, 0.43],
    [67, 194, 19, 18, 0.12],
  ]) {
    oval(c, u, v, rx, ry, '#872917', null, 0, ang);
  }
  c.restore();
  line(c, 'M-31 60 Q-13 99 13 106 Q25 112 58 243', '#361820', 3.7);
  remote(c, 13, 107, motion ? Math.cos(t * 3) * 0.12 : 0.1, 0, 0.9);
  c.restore();
  const style = pose ?? { ...p, time: t, still: !motion };
  face(c, x, y, r, z, style);
}

function corners(c) {
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      at(c, a * 166, b * 178 - 3, 0, a, b);
      line(c, 'M0 -24 L0 0 L-26 0', '#fff5d8bf', 3);
      c.restore();
    }
}

function earTarget(c, x, y, ok) {
  if (Math.abs(x) > 176 || Math.abs(y) > 175) return;
  dot(c, x, y, 6.25, ok ? lime : rose, '#14373b', 2.5);
  if (ok) lineAt(c, x, y, 'M-2 0 L0 2 L3 -2', deep, 1.6);
}
function lineAt(c, x, y, path, color, w) {
  at(c, x, y);
  line(c, path, color, w);
  c.restore();
}

function guides(c, g, t, reduced) {
  const watching = g.phase === EXPOSE;
  const good = g.guide === 0 && !(watching && g.fault);
  const color = good ? lime : watching ? rose : chalk;
  const mid = good ? lime : chalk;
  c.save();
  if (!good) c.setLineDash([8, 8]);
  oval(c, 0, -7, 148, 126, null, '#10383e77', 5.5);
  if (good && !reduced) {
    c.shadowBlur = 8;
    c.shadowColor = '#ceff61';
  }
  oval(c, 0, -7, 148, 126, null, color, 3);
  c.restore();
  for (const s of [-1, 1]) {
    at(c, s * 25, 40, 0, s, 1);
    const d = 'M-8 -25 L0 -25 V-15 M0 15 V25 H-8';
    line(c, d, '#30213198', 5);
    line(c, d, g.nose ? lime : mid, 2.6);
    c.restore();
  }
  if (g.dy > -170) {
    earTarget(c, g.ear_lx, g.ear_ly, g.left);
    earTarget(c, g.ear_rx, g.ear_ry, g.right);
    dot(c, g.nose_x, g.nose_y, 4.7, g.nose ? lime : rose, ink, 1.6);
  }
  if (g.phase === COUNT) {
    const beat = Math.max(1, Math.ceil(g.timer / 65));
    at(c, 0, -153);
    dot(c, 0, 0, 35, '#301621', bone, 2.8);
    write(c, String(beat), 0, 2, 48, '#ffe789', 'Lilita');
    c.restore();
  } else if (watching) {
    const z = (60 - g.timer) / 60;
    if (!reduced) {
      const y = -201 + z * 400;
      box(c, -185, y - 25, 370, 25, grad(c, 0, y - 25, 0, y, '#fffab900', '#fff7aa90'));
      link(c, -184, y, 184, y, '#fffcd5', 2);
    }
    box(c, -74, -177, 148, 9, '#11262f', null, 0, 8);
    box(c, -74, -177, 148 * z, 9, g.fault ? rose : lime, null, 0, 8);
  } else if (g.mode) {
    box(c, -87, -173, 174, 18, '#153644b5', null, 0, 10);
    link(c, -77, -164, 77, -164, '#cfe4dd', 1.6);
    link(c, -19, -164, 19, -164, lime, 5.5);
    dot(c, 72 * g.swell, -164, 6.2, '#ffbe2c', ink, 1.8);
  } else {
    box(c, -44, -176, 88, 24, '#163638a6', null, 0, 12);
    dot(c, -24, -164, 4.7, good ? lime : '#ff6d50');
    write(c, good ? 'READY' : 'LIVE', 7, -164, 15, bone, 'Code');
  }
  // The same three mechanical pilot lights as the camera in the cutaway.
  if (g.phase === COUNT || watching) {
    for (let j = 0; j < 3; j++)
      dot(
        c,
        -26 + j * 26,
        163,
        7.5,
        watching || g.timer <= (3 - j) * 65 ? '#ffde63' : '#355358',
        '#193036',
        2
      );
  } else {
    for (const [n, v] of [
      [-1, g.left],
      [0, g.nose],
      [1, g.right],
    ]) {
      at(c, n * 82, 162);
      box(c, -38, -13, 76, 26, '#102e35c4', null, 0, 12);
      dot(c, -24, 0, 4.1, v ? lime : '#f78058');
      write(c, n === 0 ? 'NOSE' : n === -1 ? 'L EAR' : 'R EAR', 7, 0, 14, v ? lime : bone, 'Station');
      c.restore();
    }
  }
}

export function finder(c, g, t, { motion = true, history = [] } = {}) {
  c.save();
  c.beginPath();
  c.rect(0, 0, 380, 430);
  c.clip();
  c.drawImage(paperBack(g.mode), 0, 0, 380, 430);
  at(c, 190, 215, 0, 1.064);
  if (motion && g.dy > -255) {
    c.save();
    for (let i = 0; i < history.length; i++) {
      const p = history[i];
      if (Math.hypot(p.x - g.face_x, p.y - g.face_y) > 4) {
        c.globalAlpha = 0.02 + 0.18 * (i / history.length);
        ghost(c, p.x, p.y, p.r, p.z);
      }
    }
    c.restore();
  }
  const pose = expression(g, t, motion);
  portrait(c, snapshot(g, pose), t, motion, pose);
  if (g.phase === EXPOSE) {
    c.save();
    c.globalAlpha = 0.73;
    ghost(
      c,
      g.ox + Math.sin(g.origin_roll) * 40 * g.origin_zoom,
      g.oy - Math.cos(g.origin_roll) * 40 * g.origin_zoom,
      g.origin_roll,
      g.origin_zoom
    );
    c.restore();
  }
  if (motion) {
    let idx = 0;
    for (const p of history) {
      const x = p.x - 40 * p.z * Math.sin(p.r),
        y = p.y + 40 * p.z * Math.cos(p.r);
      if (Math.hypot(x - g.nose_x, y - g.nose_y) > 7) dot(c, x, y, 1.25 + idx * 0.58, '#ffedadad');
      idx++;
    }
  }
  grain(c, -190, -215, 380, 430, 0.19);
  corners(c);
  guides(c, g, t, !motion);
  c.restore();
  if (g.flash > 0 && motion) box(c, 0, 0, 380, 430, 'rgba(255,250,223,' + (0.94 * g.flash) / 26 + ')');
  c.restore();
}

export function photo(c, shot, mode, w, h) {
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  c.drawImage(paperBack(mode), 0, 0, w, h);
  const k = Math.min(w / 284, h / 235);
  at(c, w / 2, h * 0.51, 0, k);
  if (shot.fault === 4) {
    c.save();
    c.globalAlpha = 0.26;
    portrait(c, shot.start);
    portrait(c, shot.end);
    c.restore();
  }
  portrait(c, shot.pose);
  c.restore();
  box(c, 0, 0, w, h, '#f1983718');
  grain(c, 0, 0, w, h, 0.27, Math.max(0.36, w / 398));
  c.restore();
}

export function stamp(c, x, y, ok, size = 1) {
  at(c, x, y, ok ? -0.18 : 0.14, size);
  const color = ok ? '#126149' : '#c52e17';
  dot(c, 0, 0, 29, '#fff1cb', color, 4);
  dot(c, 0, 0, 24, null, color, 1.5);
  if (ok) line(c, 'M-12 -1 L-3 9 L14 -10', color, 6.8);
  else line(c, 'M-10 -10 L10 10 M10 -10 L-10 10', color, 6.5);
  c.restore();
}

export function drawStrip(c, entry, { current = -1, compact = false } = {}) {
  // Printable 300x1152 press sheet. Scale to the output resolution in CSS or
  // via c.scale. Blanks never get placeholder portraits on a rejected strip.
  const { shots, mode, no, challenge } = entry;
  const passed = shots.length === 4 && !shots.at(-1).fault;
  box(c, 0, 0, 300, 1152, '#fff0cd');
  write(c, 'BOTH EARS VISIBLE', 150, 33, 29, ink, 'Lilita');
  const title = mode ? 'BELL ISLAND FERRY' : 'BELL ISLAND AIR';
  write(c, title + '   /   ' + String(no).padStart(3, '0'), 150, 64, 16, ink, 'Code');
  for (let i = 0; i < 4; i++) {
    const y = 86 + i * 248;
    const shot = shots[i];
    c.save();
    c.translate(17, y);
    box(c, 0, 0, 266, 227, '#e5d6b6', '#7b6857', 1);
    if (shot) {
      photo(c, shot, mode, 266, 227);
      stamp(c, 236, 202, !shot.fault, 1.04);
      if (!compact) {
        box(c, 0, 199, shot.fault ? 150 : 112, 28, shot.fault ? '#a13020' : '#155c49');
        write(
          c,
          shot.fault ? reasons[shot.fault].toUpperCase() : 'OK · ' + Math.round(shot.quality) + '%',
          9,
          214,
          17,
          bone,
          'Station',
          'left'
        );
      }
    } else {
      if (current === i) box(c, 0, 0, 266, 227, '#ffde89', '#9a351f', 5);
      write(
        c,
        String(i + 1).padStart(2, '0'),
        133,
        112,
        93,
        current === i ? '#923419' : '#a28c6e',
        'Code'
      );
    }
    c.restore();
  }
  c.save();
  c.setLineDash([6, 5]);
  link(c, 17, 1074, 283, 1074, ink, 1.5);
  c.restore();
  if (current === -1) {
    write(c, passed ? 'APPROVED' : 'REJECTED', 150, 1100, 31, passed ? '#15644b' : '#bb2719', 'Station');
    write(
      c,
      challenge ? 'FIRST STRIP OR BUST' : mode ? 'VISA RENEWAL' : 'PASSPORT OFFICE',
      150,
      1130,
      16,
      ink,
      'Code'
    );
  } else write(c, 'STRIP  ' + String(no).padStart(3, '0'), 150, 1110, 28, ink, 'Code');
  grain(c, 0, 0, 300, 1152, 0.14);
}
export function exportStrip(entry, scale = 3) {
  const el = canvas(300 * scale, 1152 * scale),
    c = setup(el.getContext('2d'));
  c.scale(scale, scale);
  drawStrip(c, entry);
  return el;
}
