import { BOW, CURL, TUCK, BULB } from './machine.js';

const kb = { KeyA: BOW, KeyS: CURL, KeyD: TUCK, Space: BULB };
const controlBit = code => kb[code] || 0;
const padMap = [
  [4, BOW],
  [2, CURL],
  [5, TUCK],
  [0, BULB],
];

// Pointer bends latch on contact. This preserves independent finger control
// while allowing a single mouse (or a single thumb) to reach every pose.
export class Input {
  constructor(app) {
    this.app = app;
    this.type = matchMedia('(pointer:coarse)').matches ? 'touch' : 'keyboard';
    this.padButtons = [];
    this.reset();
    this.bind();
  }
  reset(mask = 0) {
    this.latched = mask & 7;
    this.down = 0;
    this.once = 0;
    this.pointer = null;
    this.padHold = 0;
  }
  get keys() {
    return this.latched | this.down | this.padHold | (this.pointer !== null ? BULB : 0);
  }
  get toggle() {
    return this.type === 'mouse' || this.type === 'touch' || this.app.book.options.sticky;
  }
  read() {
    // Don't lose a shutter tap shorter than one animation frame.
    const mask = this.keys | this.once;
    this.once = 0;
    return mask;
  }
  freeze() {
    this.latched = this.keys & 7;
    this.down = this.padHold = this.once = 0;
    this.pointer = null;
  }
  set(bit, press, device) {
    if (!bit || !this.app.playing) return;
    const prop = device === 'pad' ? 'padHold' : 'down';
    this.type = device;
    if (press) {
      if (this.toggle && bit !== BULB) this.latched ^= bit;
      else {
        this.latched &= ~bit;
        this[prop] |= bit;
      }
      this.once |= bit & this.keys;
      if (bit !== BULB) this.app.sound.effect('click', 0.22, bit === 1 ? 0.81 : bit === 2 ? 1 : 1.27);
    } else this[prop] &= ~bit;
  }
  bind() {
    const app = this.app;
    window.addEventListener('keydown', e => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
      const key = e.code;
      const bit = controlBit(key);
      if (key === 'KeyM' && !e.repeat) {
        app.audioGesture();
        app.mute();
        e.preventDefault();
        return;
      }
      if (app.page) {
        if (e.repeat && (key === 'Space' || key === 'Enter')) {
          e.preventDefault();
          return;
        }
        if (app.page === 'reject' && bit && bit !== BULB && !e.repeat) {
          e.preventDefault();
          app.restart();
          this.set(bit, true, 'keyboard');
          return;
        }
        if (key === 'Escape' || key === 'KeyP') {
          e.preventDefault();
          if (!e.repeat) app.back();
          return;
        }
        if (key === 'Space' || key === 'Enter') {
          // The dialog's focused button owns the keyboard. Range inputs
          // still use the arrows and never fire the camera.
          e.preventDefault();
          if (!e.repeat) app.select();
        }
        if (key === 'ArrowUp' || key === 'ArrowDown') {
          if (e.target.type !== 'range') {
            e.preventDefault();
            app.move(key === 'ArrowUp' ? -1 : 1);
          }
        }
        if (key === 'ArrowRight' || key === 'ArrowLeft') {
          if (e.target.type !== 'range') {
            e.preventDefault();
            app.horizontal(key === 'ArrowRight' ? 1 : -1);
          }
        }
        return;
      }
      if (bit) {
        if (key === 'Space' && e.target.closest?.('nav button') && e.target.matches(':focus-visible'))
          return;
        e.preventDefault();
        if (!e.repeat) {
          app.audioGesture();
          this.set(bit, true, 'keyboard');
        }
        return;
      }
      if (e.repeat) return;
      if (['Escape', 'KeyP', 'KeyH', 'KeyG'].includes(key)) {
        e.preventDefault();
        app.show(key === 'KeyH' ? 'help' : key === 'KeyG' ? 'album' : 'menu');
      }
    });
    window.addEventListener('keyup', e => {
      const bit = controlBit(e.code);
      if (bit && this.down & bit) {
        e.preventDefault();
        this.set(bit, false, 'keyboard');
      }
    });
    for (const pad of document.querySelectorAll('[data-bit]')) {
      const bit = Number(pad.dataset.bit);
      pad.addEventListener('pointerdown', e => {
        if (!app.playing || e.button !== 0) return;
        e.preventDefault();
        app.audioGesture();
        document.getElementById('machine').focus({ preventScroll: true });
        this.type = e.pointerType === 'mouse' ? 'mouse' : 'touch';
        if (bit === BULB) {
          if (this.pointer !== null) return;
          this.pointer = e.pointerId;
          this.once |= bit;
          try {
            pad.setPointerCapture(e.pointerId);
          } catch {}
        } else this.set(bit, true, this.type);
      });
      const lift = e => {
        if (bit === BULB && this.pointer === e.pointerId) this.pointer = null;
      };
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
        pad.addEventListener(event, lift);
      pad.addEventListener('contextmenu', e => e.preventDefault());
      pad.addEventListener('click', e => {
        if (e.detail !== 0 || !app.playing) return;
        app.audioGesture();
        if (bit === BULB) this.once |= BULB;
        else this.set(bit, true, 'mouse');
      });
    }
    window.addEventListener('gamepaddisconnected', () => {
      if (this.type === 'pad' && app.playing) app.show('menu');
      this.padButtons = [];
    });
    window.addEventListener('blur', () => app.pause());
    window.addEventListener('pagehide', () => app.pause());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) app.pause();
      app.sound.hidden = document.hidden;
      app.sound.apply();
      app.previous = performance.now();
    });
  }
  poll() {
    let pad;
    try {
      pad = Array.from(navigator.getGamepads?.() ?? []).find(p => p?.connected);
    } catch {
      return;
    }
    if (!pad || document.hidden) return;
    const now = Array.from(
      { length: 16 },
      (_, i) => !!pad.buttons[i]?.pressed || pad.buttons[i]?.value > 0.58
    );
    if (pad.axes[1] < -0.63) now[12] = true;
    if (pad.axes[1] > 0.63) now[13] = true;
    if (pad.axes[0] < -0.63) now[14] = true;
    if (pad.axes[0] > 0.63) now[15] = true;
    const went = i => now[i] && !this.padButtons[i],
      app = this.app;
    if (now.some((_, i) => went(i))) {
      this.type = 'pad';
      app.audioGesture();
    }
    if (app.page) {
      if (went(12) || went(13)) app.move(went(12) ? -1 : 1);
      if (went(14) || went(15)) app.horizontal(went(14) ? -1 : 1);
      if (went(0)) app.select();
      else if (went(1) || went(9)) app.back();
    } else if (went(9) || went(1)) app.show('menu');
    else if (went(3)) app.show('help');
    else if (went(8)) app.show('album');
    else
      for (const [i, bit] of padMap) {
        if (went(i)) this.set(bit, true, 'pad');
        else if (!now[i] && this.padButtons[i]) this.set(bit, false, 'pad');
      }
    this.padButtons = now;
  }
}
