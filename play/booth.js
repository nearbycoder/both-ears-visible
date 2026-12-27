// Section through the cabin. The scenery and metalwork are cached separately
// from the paper puppet, including the alternate ferry backdrop.
import {
  ink,
  bone,
  gold,
  red,
  dark,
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
  random,
  lerp,
  clamp,
  sunburst,
} from './ink.js';
import { face, remote, neck, knees, stars } from './bev.js';
import { COUNT, EXPOSE, REJECT, WON } from './machine.js';

const centerX = 364,
  centerY = 274;
function curtain(c, x, y, width, height, intensity = 1) {
  const rnd = random(972);
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.rect(0, 0, width, height);
  c.clip();
  box(c, 0, 0, width, height, '#a91b17');
  at(c, 0, 0, 0, intensity, 1);
  for (let i = -52; i < width / intensity + 70; i += 56) {
    const k = rnd() * 13 - 7;
    at(c, i, 0, 0, 1, height / 580);
    const ripple = new Path2D();
    ripple.moveTo(0, 0);
    ripple.bezierCurveTo(k + 7, 112, k - 6, 390, -7, 565);
    ripple.quadraticCurveTo(23, 579, 63, 568);
    ripple.lineTo(66, 0);
    ripple.closePath();
    paint(
      c,
      ripple,
      grad(c, -4, 0, 57, 0, '#8a171a', '#c52b1d', '#e53821', '#db331c', '#a01918', '#75161d')
    );
    paint(c, 'M18 2 Q27 159 13 283 Q28 238 24 42 Z', '#ff694643');
    line(c, 'M6 9 Q0 195 3 324 T-7 565', '#75131877', 2.4);
    line(c, 'M22 370 Q12 447 17 559', '#f9482b75', 2);
    line(c, 'M-8 550 Q26 563 57 553', '#76101988', 3);
    line(c, 'M-8 553 Q26 566 57 556', '#f9623688', 1.15);
    c.restore();
  }
  c.restore();
  const shadow = grad(
    c,
    0,
    0,
    0,
    height,
    '#250b1bad',
    '#3008171c',
    '#45061600',
    '#48071f11',
    '#3c041354'
  );
  box(c, 0, 0, width, height, shadow);
  c.restore();
}

function rails(c) {
  box(c, 12, 25, 576, 47, grad(c, 0, 25, 0, 65, '#400d18bc', '#54162a22', '#54162a00'));
  for (let x = 49; x < 555; x += 54) {
    link(c, x, 32, x, 54, '#4a1b1c', 11);
    link(c, x, 34, x, 53, '#ffb84b', 6);
  }
  box(c, 7, 27, 587, 15, grad(c, 0, 27, 0, 42, '#f5d27a', '#fff4ba', '#b96524', '#764124'), ink, 2.5, 6);
  link(c, 29, 31, 573, 31, '#fff0c3', 1.8);
  for (let x = 49; x < 555; x += 54) {
    oval(c, x, 37, 7, 14, null, '#54221a', 5);
    oval(c, x, 37, 6, 14, null, '#df9e39', 2.6);
    link(c, x - 4, 28, x + 1, 23, '#ffeb99', 2.5);
    box(c, x - 8, 48, 16, 10, '#ca3621', ink, 1.8, 2);
  }
}

function sea(c) {
  box(c, 0, 0, 600, 580, grad(c, 0, 0, 0, 364, '#23838a', '#70cabb', '#efe491'));
  dot(c, 455, 185, 59, '#ffd359');
  for (const [x, y, r] of [
    [430, 120, 1],
    [230, 157, 0.58],
    [372, 226, 0.6],
  ]) {
    at(c, x, y, 0, r);
    paint(c, 'M-40 0 Q-29 -12 -11 -11 C-9 -34 29 -40 34 -16 Q55 -20 58 -5 L83 0Z', '#fff3c8');
    c.restore();
  }
  paint(c, 'M0 310 Q74 256 256 288 Q407 244 464 292 Q500 225 601 213 L604 350 L-9 355 Z', '#347e6e');
  paint(c, 'M396 294 Q545 255 615 268 V364 H401Z', '#1a5d60');
  box(c, -5, 304, 610, 285, '#2e939a');
  for (let i = 0; i < 9; i++) {
    at(c, -140 + (i % 2) * 53, 305 + i * 32);
    for (let x = 0; x < 830; x += 95) {
      at(c, x, 0);
      paint(c, 'M0 0 Q46 16 95 0 L97 42 L-2 42 Z', i % 2 ? '#116a80' : '#198098');
      line(c, 'M0 0 Q45 16 95 0', '#b8ebcd', 3);
      c.restore();
    }
    c.restore();
  }
}

function wall(c, flip = false) {
  if (flip) {
    c.translate(600, 0);
    c.scale(-1, 1);
  }
  box(
    c,
    -20,
    -4,
    55,
    584,
    grad(c, -5, 0, 34, 0, '#134349', '#7ab695', '#316563', '#103235'),
    ink,
    3,
    12
  );
  for (let i = 0; i < 6; i++) {
    box(
      c,
      -14,
      i * 90 + 16,
      48,
      85,
      grad(c, 5, 0, 35, 0, '#366761', '#66917a', '#39675d', '#1c3f40'),
      ink,
      2.7,
      12
    );
    line(c, 'M12 0 L16 0', '#ccdb8a', 2);
    link(c, 15, 26 + i * 90, 26, 31 + i * 90, '#c3cf8b', 2.4);
    link(c, 26, 40 + i * 90, 26, 84 + i * 90, '#1c4541', 1.7);
  }
}

function backdrop(c, mode) {
  if (mode) {
    sea(c);
    curtain(c, 0, 0, 110, 559, 0.85);
    curtain(c, 488, 0, 136, 559, 0.8);
    for (const x of [111, 485]) link(c, x, 5, x, 546, '#cd892e', 4);
    link(c, 91, 340, 525, 340, ink, 20);
    link(c, 91, 337, 525, 337, '#ffb239', 10);
  } else curtain(c, 0, 0, 600, 566);
  rails(c);
  // Enamel height gauge and etched seat marks.
  box(c, 39, 238, 20, 299, '#e1ae69', ink, 2.4, 4);
  box(c, 44, 244, 2.5, 280, '#9f582e');
  for (let i = 0; i < 28; i++) link(c, 46, 250 + i * 10, i % 4 === 0 ? 56 : 52, 250 + i * 10, ink, 1.65);
  box(c, 0, 518, 600, 69, grad(c, 0, 518, 0, 598, '#461e26', '#6c382a', '#b65731'), ink, 3);
  for (let i = -3; i <= 3; i++) {
    link(c, 300 + i * 87, 519, 300 + i * 145, 580, '#291524', 3);
    link(c, 306 + i * 87, 519, 306 + i * 145, 580, '#cb7a43', 1.5);
  }
  box(c, 0, 552, 600, 3, '#361722');
  box(c, 0, 557, 600, 2, '#d37b48');
  c.save();
  wall(c);
  c.restore();
  c.save();
  wall(c, true);
  c.restore();
  box(c, 0, -6, 600, 20, '#431d2a', null, 0);
  for (let i = 0; i < 6; i++) {
    box(c, i * 101 - 3, -9, 100, 22, '#ffe4a2', ink, 2.5, 3);
    link(c, i * 101 + 3, 9, i * 101 + 89, 9, '#aa5232', 1.5);
  }
  grain(c, 0, 0, 600, 580, 0.31, 0.9);
}

let rooms = [];
function room(mode) {
  if (!rooms[mode]) {
    const el = canvas(1050, 1015);
    const c = setup(el.getContext('2d'));
    c.scale(1.75, 1.75);
    backdrop(c, mode);
    rooms[mode] = el;
  }
  return rooms[mode];
}

function stool(c, x, y) {
  at(c, x, 0);
  oval(c, 0, 546, 124, 15, '#2b122796');
  box(
    c,
    -62,
    526,
    124,
    23,
    grad(c, -65, 0, 65, 0, '#3b3134', '#bed0ba', '#827564', '#563732'),
    ink,
    3.1,
    12
  );
  oval(c, 0, 532, 60, 7, '#d2cab1', ink, 2.6);
  box(
    c,
    -26,
    y + 10,
    52,
    522 - y,
    grad(c, -23, 0, 24, 0, '#6b3f38', '#cccabb', '#fff1c1', '#b4ad93', '#76544c', '#58342e'),
    ink,
    3
  );
  box(
    c,
    -30,
    497,
    60,
    33,
    grad(c, -29, 0, 29, 0, '#215456', '#84af95', '#3c7771', '#144142'),
    ink,
    3,
    5
  );
  box(c, -34, 499, 68, 8, '#b7ae8b', ink, 2.2, 2);
  at(c, 0, y);
  box(c, -85, 5, 169, 25, grad(c, -88, 0, 84, 0, '#a86439', '#fee99c', '#b9642f'), ink, 3.2, 14);
  box(c, -101, -18, 202, 37, grad(c, 0, -20, 0, 19, '#ff7043', '#df371c', '#8f141d'), ink, 3.5, 18);
  line(c, 'M-90 -5 Q-82 -14 -62 -11 L63 -11 Q83 -11 94 -4', '#ffbd74', 3);
  for (let n = -4; n < 5; n++) dot(c, n * 20, 10, 1.65, '#43161a');
  c.restore();
  c.restore();
}

function camera(c, timer, phase) {
  at(c, 569, 273);
  shade(c, 10, 7, -6);
  box(c, -35, -106, 72, 211, grad(c, -42, 0, 28, 0, '#2b7370', '#55a294', '#285f5a'), ink, 3.6, 14);
  flat(c);
  box(c, -29, -99, 64, 54, '#ffd994', ink, 2.8, 9);
  for (let y = -94; y <= -52; y += 6) link(c, -24, y, 21, y, '#fff1ce', 2.1);
  if (phase === EXPOSE) {
    c.save();
    c.shadowColor = '#fffbba';
    c.shadowBlur = 28;
    box(c, -29, -99, 64, 54, '#fff9e8', null, 0, 9);
    c.restore();
  }
  box(
    c,
    -56,
    -40,
    40,
    84,
    grad(c, -41, -40, -41, 41, '#4e1520', '#d6c79c', '#66574d', '#341724'),
    ink,
    2.5,
    5
  );
  box(c, -72, -31, 31, 63, grad(c, -60, -32, -60, 31, '#311f24', '#6a5953', '#221925'), ink, 2.8, 3);
  for (let x = -67; x < -44; x += 6) link(c, x, -28, x, 28, '#211924', 2.9);
  oval(c, -70, 0, 10, 33, '#ffce80', ink, 2.8);
  oval(c, -72, 0, 8, 27, '#211828', ink, 1);
  oval(c, -74, -10, 3.6, 10, '#7ec8bd');
  dot(c, -72, -16, 2.7, bone);
  box(c, -40, 55, 80, 35, '#224342', ink, 2.5, 6);
  for (let j = 0; j < 3; j++)
    dot(
      c,
      -27 + j * 18,
      73,
      6,
      phase === EXPOSE || (phase === COUNT && timer <= (3 - j) * 65) ? '#fff59a' : '#8e4e35',
      ink,
      1.7
    );
  bolt(c, -24, -113, -1);
  c.restore();
}

function luggage(c) {
  at(c, 480, 503, -0.075);
  oval(c, 0, 36, 92, 9, '#35152188');
  box(c, -26, -59, 52, 28, null, ink, 9, 9);
  box(c, -26, -59, 52, 28, null, '#aa562b', 4, 9);
  box(c, -75, -46, 150, 88, grad(c, 0, -46, 0, 42, '#ffb248', '#c86026', '#a33920'), ink, 3.5, 12);
  box(c, -70, -41, 140, 78, null, '#f6a047', 2.3, 10);
  for (let x of [-47, 47]) {
    box(c, x - 5, -46, 10, 87, '#6e2723', ink, 2, 2);
    box(c, x - 9, -32, 18, 14, '#f6c15c', ink, 2, 2);
    dot(c, x, -26, 2, ink);
  }
  at(c, 5, 1, 0.22);
  dot(c, 0, 0, 31, '#fbe4a4', ink, 1.8);
  dot(c, 0, 0, 26, '#327c7d', ink, 1.5);
  dot(c, 8, -7, 9, '#ffd548');
  paint(c, 'M-22 1 Q-8 1 -3 4 Q8 -2 22 2 L13 18 L-9 18Z', '#66bdab');
  paint(c, 'M-9 5 L-6 -11 L-1 -11 L2 5Z', bone);
  box(c, -9, -15, 11, 5, red);
  write(c, 'BELL', 0, 12, 14, bone);
  c.restore();
  at(c, -44, 6, -0.13);
  box(c, -29, -11, 57, 25, bone, ink, 1.9, 2);
  write(c, 'BEV', -3, 2, 16, ink, 'Code');
  dot(c, 20, 1, 3, ink);
  c.restore();
  c.restore();
}

function cable(c, x, y, k, press, t, pull) {
  const a = 0.08 * Math.sin(t * 3.8) + 0.3 * k;
  let bx = clamp(x - 20 * Math.sin(k), 127, 478),
    by = clamp(y + 107 + pull * 0.24, 93, 472);
  const wire = new Path2D();
  wire.moveTo(x - 16 * Math.sin(k), y + 40 * Math.cos(k));
  wire.quadraticCurveTo(x + 27, y + 69, bx, by - 6);
  wire.moveTo(bx, by - 3);
  wire.bezierCurveTo(bx + 47, by + 103, 514, 370, 506, 442);
  wire.bezierCurveTo(501, 487, 465, 410, 502, 421);
  wire.quadraticCurveTo(540, 437, 551, 338);
  line(c, wire, ink, 4.5);
  remote(c, bx, by, a, press, 0.88);
}

function tile(c, g, motion) {
  const z = 306 - g.tile;
  at(c, 277, 7, motion ? 1.07 + Math.sin(z * 0.117) * Math.exp(-z * 0.016) * 0.98 : 1.06);
  box(c, -4, -6, 116, 22, bone, ink, 3, 4);
  box(c, 6, 0, 100, 7, '#eba451');
  bolt(c, 3, 5, 0.2);
  c.restore();
  if (z < 85) stars(c, 360, 75, z * 0.016);
}

export function expression(g, time, motion = true) {
  const ok = g.guide === 0,
    fail = g.phase === REJECT;
  return {
    time: motion ? time : 0,
    look: clamp((g.dx * -1) / 110 + (ok ? [0.02, -0.49, 0.52, 0.12, 0.02][g.stage] : 0.4), -0.92, 0.92),
    gaze: clamp(-g.dy / 170 + (g.phase === COUNT ? -0.42 : 0.07), -0.81, 0.9),
    worry: fail ? 0.9 : ok ? 0.13 : 0.74,
    smile: g.phase === WON ? 1 : ok ? [0.44, 0.16, 0.63, 1, 1][g.stage] : fail ? -0.26 : 0.03,
    surprise: Math.max(g.tile > 228 ? 1 : 0, fail ? 0.95 : 0, Math.abs(g.vb * 84)),
    flop: motion ? clamp(g.vt * 33 + g.vb * 75 + g.vc * 47 + g.vsy * 0.15, -2, 2) : 0,
    still: !motion || g.phase === EXPOSE,
  };
}

export function drawBooth(c, g, time, { motion = true, showMarks = true } = {}) {
  c.save();
  c.beginPath();
  c.rect(0, 0, 600, 580);
  c.clip();
  if (motion && g.mode) {
    c.translate(300, 290);
    c.rotate(-g.swell * 0.023);
    c.scale(1.025, 1.025);
    c.translate(-300, -290);
  }
  c.drawImage(room(g.mode), 0, 0, 600, 580);
  const rise = g.seat_y + (g.mode ? g.sway * 0.3 : 0);
  const x = 146 + g.seat_x;
  const y = 414 + rise;
  const tx = centerX + g.dx,
    ty = centerY + g.dy;
  const a = clamp(g.bow, 0, 1),
    s = clamp(g.curl, 0, 1);
  const railY = 77;
  if (g.stage < 3 && g.phase !== REJECT && showMarks) {
    const next = 414 + g.next_y;
    c.save();
    c.setLineDash([7, 8]);
    link(c, 62, next, 197 + g.next_x, next, '#ffeb9caa', 2.8);
    c.restore();
    at(c, 58, next);
    paint(c, 'M0 0 L-13 -6 V6Z', '#fff2ac', ink, 1.75);
    c.restore();
  }
  stool(c, x, y);
  const hookX = 298;
  const reach = clamp(a * 1.2, 0, 1);
  const rail = clamp(s * (g.stage >= 2 ? 1.4 : 0.6) + g.looped, 0, 1);
  const p1 = [x - 16 - 33 * a + 11 * s, y - 173 - 25 * a];
  const p2 = [lerp(x - 15, x - 5 - 30 * s, reach), lerp(y - 302, 100 + (24 * rise) / 76 + 29 * s, a)];
  const p3 = [lerp(x + 4, lerp(x + 93, hookX, rail), a), lerp(y - 407, 92 + rise * 0.19 - 12 * rail, a)];
  const p4 = [
    lerp(x + 8, lerp(tx - 58, hookX + 40, rail), a),
    lerp(y - 492, 115 + rise * 0.32 + 38 * rail, a),
  ];
  const p5 = [lerp(x + 12, tx + (-8 - 98 * s), reach), lerp(ty + 89, ty - 94 + 31 * s, reach)];
  const points = [[x - 11, y - 46], p1, p2, p3, p4, p5, [tx - 10, ty - 5]];
  neck(c, points);
  knees(c, x - 4, y - 12, 0.98, rise);
  // Hook is in front of the neck. The lower lip and bronze wheel are visible
  // through an opening even when the neck curls over its top edge.
  link(c, hookX, 36, hookX, railY, '#431821', 10);
  link(c, hookX, 36, hookX, railY, '#ffc259', 5.5);
  const caught = g.bow_catch > 0 || g.curl_catch > 0;
  const ring = g.looped ? '#ff5238' : caught ? '#a5ee86' : '#fcd379';
  dot(c, hookX, railY, 19, ring, ink, 3.3);
  dot(c, hookX, railY, 12, '#92502b', ink, 2);
  bolt(c, hookX, railY, time * 0.01, 7.3);
  if (g.looped) {
    // Wind a short section of the red cord round the brass stud.
    at(c, hookX, railY);
    for (const [color, width] of [
      [ink, 8],
      ['#e1221c', 4.6],
    ]) {
      line(
        c,
        'M-8 54 C34 38 -36 -24 -12 -28 C30 -36 39 40 -28 23 C-59 14 -19 -39 17 -21 C55 2 15 40 38 73',
        color,
        width
      );
    }
    c.restore();
  }
  if ((caught || g.looped) && showMarks) {
    at(c, hookX + 38, railY - 13, -0.085);
    box(c, -10, -15, 79, 30, g.looped ? '#bd251c' : '#b8f599', ink, 2.4, 5);
    write(c, g.looped ? 'LOOP' : 'SET', 29, 0, 20, g.looped ? bone : ink, 'Station');
    c.restore();
  }
  luggage(c);
  cable(c, tx, ty, g.roll, g.press, time, g.pull);
  if (ty > -115) {
    face(c, tx, ty, g.roll, 0.93, expression(g, time, motion));
  }
  camera(c, g.timer, g.phase);
  if (g.tile > 0) tile(c, g, motion);
  if (g.phase === EXPOSE && motion) {
    paint(c, 'M505 250 L0 30 V507 L505 298Z', '#fff3af20');
  }
  const vignette = c.createRadialGradient(286, 274, 166, 286, 264, 423);
  vignette.addColorStop(0, '#36091400');
  vignette.addColorStop(1, '#17081961');
  box(c, 0, 0, 600, 580, vignette);
  grain(c, 0, 0, 600, 580, 0.17);
  if (g.flash > 0 && motion) box(c, 0, 0, 600, 580, 'rgba(255,246,213,' + (0.73 * g.flash) / 26 + ')');
  c.restore();
}
