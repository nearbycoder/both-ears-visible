// Ink & paper. Geometry here never participates in the camera's verdict.
export const ink = '#461c26',
  umber = '#81331e',
  gold = '#ffb324',
  peach = '#ffd09a',
  bone = '#fff0cc',
  red = '#df3a20',
  dark = '#2b1b27',
  mint = '#91d0b7',
  petrol = '#145355';
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
export const lerp = (a, b, t) => a + (b - a) * t;

export function random(seed) {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

export function canvas(w, h = w) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return el;
}

export function setup(c) {
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  return c;
}

const paths = new Map();
export function path(d) {
  if (typeof d !== 'string') return d;
  let p = paths.get(d);
  if (!p) {
    p = new Path2D(d);
    paths.set(d, p);
  }
  return p;
}
export function paint(c, d, fill, stroke, width = 2) {
  const p = path(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(p);
  }
  return p;
}
export function line(c, d, color = ink, w = 2) {
  paint(c, d, null, color, w);
}
export function box(c, x, y, w, h, fill, stroke, width = 2, r = 0) {
  if (!r && !stroke) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
    return;
  }
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return paint(c, p, fill, stroke, width);
}
export function oval(c, x, y, a, b, fill, stroke, w = 2, ang = 0) {
  const p = new Path2D();
  p.ellipse(x, y, a, b, ang, 0, Math.PI * 2);
  return paint(c, p, fill, stroke, w);
}
export function dot(c, x, y, r, fill, stroke, w = 2) {
  return oval(c, x, y, r, r, fill, stroke, w);
}
export function link(c, x1, y1, x2, y2, color = ink, w = 2) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}
export function grad(c, x, y, x2, y2, ...colors) {
  const fill = c.createLinearGradient(x, y, x2, y2);
  colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
  return fill;
}
export function write(c, t, x, y, size, color = bone, font = 'Station', align = 'center') {
  c.fillStyle = color;
  c.font = (font === 'Lilita' ? '' : '700 ') + size + 'px ' + font + ', sans-serif';
  c.textAlign = align;
  c.fillText(t, x, y);
  c.textAlign = 'center';
}
export function at(c, x, y, rot = 0, sx = 1, sy = sx) {
  c.save();
  c.translate(x, y);
  if (rot) c.rotate(rot);
  if (sx !== 1 || sy !== 1) c.scale(sx, sy);
}
export function shade(c, blur = 12, y = 6, x = 1, a = 0.36) {
  const z = Math.abs(c.getTransform().a);
  c.shadowColor = 'rgba(39,7,13,' + a + ')';
  c.shadowBlur = blur * z;
  c.shadowOffsetY = y * z;
  c.shadowOffsetX = x * z;
}
export function flat(c) {
  c.shadowColor = 'transparent';
  c.shadowBlur = c.shadowOffsetX = c.shadowOffsetY = 0;
}

let paper;
export function stock() {
  if (paper) return paper;
  const el = canvas(240);
  const c = el.getContext('2d');
  const img = c.createImageData(240, 240);
  const rnd = random(88011);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = clamp(22 + (rnd() + rnd()) * 106, 0, 255);
    img.data[i] = v + 14;
    img.data[i + 1] = v + 3;
    img.data[i + 2] = v - 5;
    img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  for (let n = 0; n < 1700; n++) {
    c.fillStyle = rnd() > 0.49 ? '#483b37' : '#fff9ef';
    c.fillRect(rnd() * 240, rnd() * 240, 1.4 * rnd() + 0.4, rnd() * 2 + 0.4);
  }
  paper = el;
  return el;
}
const patterns = new WeakMap();
export function grain(c, x, y, w, h, amount = 0.2, scale = 0.82) {
  let p = patterns.get(c);
  if (!p) {
    p = c.createPattern(stock(), 'repeat');
    patterns.set(c, p);
  }
  c.save();
  c.globalAlpha *= amount;
  c.globalCompositeOperation = 'overlay';
  c.scale(scale, scale);
  c.fillStyle = p;
  c.fillRect(x / scale, y / scale, w / scale, h / scale);
  c.restore();
}

export function sunburst(c, x, y, r, fill, count = 8, r2 = 0.66) {
  const p = new Path2D();
  for (let i = 0; i < count * 2; i++) {
    const a = (i / count - 0.5) * Math.PI,
      rad = i % 2 === 0 ? r : r * r2;
    p.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  p.closePath();
  paint(c, p, fill);
}
export function bolt(c, x, y, angle = 0, r = 5) {
  at(c, x, y, angle);
  dot(c, 0, 1, r + 1.5, '#421f2377');
  dot(c, 0, 0, r, grad(c, -r, 0, r, 0, '#e7a858', '#ffeeae', '#ae6230'), ink, 1.45);
  link(c, 0, -r + 2, 0, r - 2, '#692b24', 1.9);
  c.restore();
}
