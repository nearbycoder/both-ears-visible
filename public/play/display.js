import { canvas, setup, stock, clamp } from './ink.js';
import { drawBooth } from './booth.js';
import { finder, labels, drawStrip } from './camera.js';
import { HELD, COUNT, EXPOSE, REJECT, WON } from './machine.js';
import { icon } from '../icons.js';

const el = id => document.getElementById(id);
const two = n => String(n).padStart(2, '0');
function text(el, t) {
  if (el.textContent !== t) el.textContent = t;
}

function cue(g, keys, toggle, type) {
  const [a, s, d, space] =
    type === 'pad'
      ? ['LB', 'X', 'RB', 'A']
      : type === 'touch' || type === 'mouse'
        ? ['Bow', 'Curl', 'Tuck', 'Shutter']
        : ['A', 'S', 'D', 'Space'];
  const apply = toggle ? 'Tap' : 'Hold';
  const release = k => (toggle ? 'Tap ' + k + ' again' : 'Release ' + k);
  if (g.phase === WON) return ['Cleared', 'All four photos in one strip.', 'ready'];
  if (g.phase === REJECT) return ['Strip ejected', 'One bad frame. Start again.', 'late'];
  if (g.phase === EXPOSE)
    return g.fault
      ? ['Frame slipped', 'The shutter caught some movement.', 'late']
      : ['Hold steady', 'Keep the guide green for half a second.', 'ready'];
  if (g.phase === COUNT) {
    return g.guide
      ? ['Rescue the shot', 'You can still move until the sweep.', 'late']
      : ['Stay there', 'Hold through the flash.', 'ready'];
  }
  if (g.age < 48 && g.stage > 0)
    return ['Photo ' + g.stage + ' cleared', 'The stool is on the move.', 'ready'];
  if (g.looped) return [release(s), 'Unwind the loop before the final pose.', 'late'];
  if (keys & 1 && g.bow_hi > 0 && g.bow_catch === 0) {
    return g.bow_ready
      ? [release(a) + ' now', 'Set the bow against the brass rail.', 'ready']
      : g.bow > g.bow_hi
        ? [release(a), 'Past the band. Let it reset and try again.', 'late']
        : ['Watch ' + a, 'Release in the green band to brace.'];
  }
  if (keys & 2 && g.curl_hi > 0 && g.curl_catch === 0) {
    return g.curl_ready
      ? [release(s) + ' now', 'Rest the curl on its stop.', 'ready']
      : g.curl > g.curl_hi
        ? [release(s), 'Past the band. Let it reset and try again.', 'late']
        : ['Watch ' + s, 'Release in the green band to brace.'];
  }
  if (g.stage < 2 && !g.bow_catch && !(keys & 1))
    return [apply + ' ' + a, 'Bend from the shoulders to find the lens.'];
  if (!(keys & 4) && g.bow > 0.52) return [apply + ' ' + d, 'Tuck your chin to turn upright.'];
  if (g.stage === 3 && g.bow_catch === 0)
    return [apply + ' ' + a, 'Release in the green band to catch the rail.'];
  if (g.stage === 2 && !(keys & 2)) return [apply + ' ' + s, 'Curl all the way under the rail.'];
  if (g.stage === 2 && !(keys & 1) && g.bow_catch === 0)
    return [apply + ' ' + a, 'Brace the bow when the curl is full.'];
  if (g.stage === 0 && keys & 2) return [release(s), 'Ease the middle of your neck.'];
  if (g.tip === 4 || (g.curl_hi && g.curl_catch === 0 && !(keys & 2)))
    return [apply + ' ' + s, 'Release in the green band to catch the curl.'];
  if (g.tip === 1) return [apply + ' ' + a, 'Bring your head down into the oval.'];
  if (g.tip === 2) return [apply + ' ' + d, 'Keep the ears level with each other.'];
  if (g.mode === 1) {
    const target = Math.abs(g.swell) < 0.25;
    if (!target) return ['Watch the wave', 'Release ' + space + ' as the dot crosses green.'];
    return [
      'Between waves',
      g.phase === HELD ? 'Release ' + space + ' now.' : 'Tap ' + space + ' now. Hold your pose.',
      'ready',
    ];
  }
  if (g.phase === HELD) return ['Release ' + space, 'Let go to start the three ticks.', 'ready'];
  if (g.guide === 0)
    return ['Both ears visible', 'Tap ' + space + '. Hold your pose through the flash.', 'ready'];
  return ['Let it settle', 'Both ears inside. Nose between the marks.'];
}

export class Display {
  constructor() {
    this.booth = setup(el('booth').getContext('2d', { alpha: false }));
    this.finder = setup(el('finder').getContext('2d', { alpha: false }));
    this.strip = setup(el('strip').getContext('2d', { alpha: false }));
    this.history = [];
    this.type = 'keyboard';
    this.root = el('machine');
    this.pads = [...document.querySelectorAll('.pad')].map(node => ({
      node,
      key: node.querySelector('b'),
      pointer: node.querySelector('u'),
      range: node.querySelector('.meter i'),
    }));
    document.documentElement.style.setProperty('--stock', 'url("' + stock().toDataURL() + '")');
    this.resize = () => {
      const w = el('space').clientWidth,
        h = el('space').clientHeight;
      const tall = w / h < 0.94;
      const wide = !tall && (h < 525 || w / h > 2.03);
      this.root.toggleAttribute('data-wide', wide);
      this.root.toggleAttribute('data-tall', tall);
      const fit = Math.min(
        (w - 6) / (tall ? 430 : wide ? 920 : 1280),
        (h - 9) / (tall ? 838 : wide ? 426 : 800)
      );
      this.root.style.fontSize = 10 * Math.max(0.16, fit) + 'px';
      for (const [c, width, height] of [
        [this.booth, 600, 580],
        [this.finder, 380, 430],
      ]) {
        // Phone layouts shrink the two windows by different amounts. Use
        // each aperture's real width to avoid drawing invisible extra pixels.
        const size = tall || wide ? c.canvas.clientWidth / width : fit;
        const scale = Math.min(2.2, Math.max(1, Math.ceil(size * devicePixelRatio * 4) / 4));
        c.canvas.width = Math.round(width * scale);
        c.canvas.height = Math.round(height * scale);
        setup(c);
        c.scale(c.canvas.width / width, c.canvas.height / height);
      }
      this.redraw?.();
    };
    this.resize();
    new ResizeObserver(this.resize).observe(el('space'));
    window.addEventListener('resize', this.resize);
  }
  print(entry, feed = false) {
    const cur = entry.shots.length;
    drawStrip(this.strip, entry, {
      current: cur < 4 && !entry.shots.at(-1)?.fault ? cur : -1,
      compact: true,
    });
    this.strip.canvas.setAttribute(
      'aria-label',
      cur +
        ' of 4 photos, ' +
        (entry.shots.at(-1)?.fault ? 'rejected' : cur === 4 ? 'approved' : 'in progress')
    );
    this.strip.canvas.classList.remove('feed');
    if (feed) {
      void this.strip.canvas.offsetHeight;
      this.strip.canvas.classList.add('feed');
    }
  }
  listen(t, who = 'Mabel · Passport control', speaking = true) {
    text(el('caption'), t);
    text(el('speaker'), who);
    el('intercom').classList.toggle('speaking', speaking);
  }
  setSound(mute) {
    const b = el('machine').querySelector('[data-press="sound"]');
    b.setAttribute('aria-label', mute ? 'Unmute' : 'Mute');
    b.innerHTML = icon(mute ? 'mute' : 'audio');
  }
  render(g, keys, toggle, type, motion) {
    const t = g.tick / 120;
    drawBooth(this.booth, g, t, { motion });
    finder(this.finder, g, t, { motion, history: this.history });
    if (this.history.length && this.history.at(-1).tick > g.tick) this.history.length = 0;
    if (!this.history.length || g.tick - this.history.at(-1).tick >= 5) {
      this.history.push({ x: g.face_x, y: g.face_y, r: g.roll, z: g.zoom, tick: g.tick });
      if (this.history.length > 6) this.history.shift();
    }
    text(el('seat'), g.phase === WON ? 'Approved' : labels[Math.min(3, g.stage)]);
    text(el('count'), two(Math.min(4, g.stage + 1)) + ' / 04');
    const [title, detail, signal = 'normal'] = cue(g, keys, toggle, type);
    text(el('advice'), title);
    text(el('detail'), detail);
    if (el('tip').dataset.signal !== signal) el('tip').dataset.signal = signal;
    this.updateKeys(g, keys, type);
  }
  updateKeys(g, keys, type) {
    const letters = type === 'pad' ? ['LB', 'X', 'RB', 'A'] : ['A', 'S', 'D', 'Space'];
    this.pads.forEach(({ node, key, pointer, range }, idx) => {
      const field = ['bow', 'curl', 'tuck', 'press'][idx],
        pressed = Boolean(keys & (1 << idx));
      text(key, letters[idx]);
      const caught = g[field + '_catch'] > 0;
      const ready = pressed && g[field + '_ready'] > 0;
      node.classList.toggle('pressed', pressed);
      node.classList.toggle('caught', caught);
      node.classList.toggle('ready', ready);
      const aria = String(pressed);
      if (node.getAttribute('aria-pressed') !== aria) node.setAttribute('aria-pressed', aria);
      if (pointer) {
        const pos = clamp(Math.round(g[field] * 1000) / 10, 0, 100) + '%';
        if (pointer.style.left !== pos) pointer.style.left = pos;
        const lo = g[field + '_lo'],
          hi = Math.min(1, g[field + '_hi']);
        const hasBand = hi > 0;
        if (range.hidden === hasBand) range.hidden = !hasBand;
        if (hasBand) {
          range.style.left = lo * 100 + '%';
          range.style.width = (hi - lo) * 100 + '%';
        }
      }
    });
  }
}
