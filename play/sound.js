// Dry, locally hosted takes. Audio is optional and never owns the clock.
import { lines } from './lines.js';

const fx = [
  'curtain',
  'squeeze',
  'bell',
  'tick',
  'seat',
  'stamp',
  'click',
  'tile',
  'paper',
  'flash',
  'error',
];
const url = path => new URL('../sound/' + path + '.mp3', import.meta.url);
const prefetched = new Map();
function data(path) {
  if (!prefetched.has(path)) {
    const body = fetch(url(path))
      .then(r => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null);
    prefetched.set(path, body);
  }
  return prefetched.get(path);
}

export class Sound {
  constructor(options) {
    this.options = options;
    this.buffers = new Map();
    this.bedTicket = 0;
    this.voTicket = 0;
    this.active = false;
    this.duck = false;
    this.paused = false;
    this.hidden = false;
    this.track = '';
    // Keep first response quick, even when the user taps on a cold cache.
    if (!options.mute)
      for (const p of ['mabel/welcome', 'fx/curtain', 'fx/squeeze', 'fx/tick', 'fx/flash']) data(p);
  }
  start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      try {
        const ctx = (this.ctx = new AC());
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -6;
        limiter.knee.value = 4;
        limiter.ratio.value = 12;
        limiter.attack.value = 0.004;
        limiter.release.value = 0.17;
        this.master = ctx.createGain();
        this.master.connect(limiter).connect(ctx.destination);
        for (const n of ['music', 'voice', 'effects']) {
          this[n] = ctx.createGain();
          this[n].gain.value = 0;
          this[n].connect(this.master);
        }
        this.active = true;
        this.apply();
        fx.forEach(n => this.load('fx/' + n));
        this.load('mabel/welcome');
      } catch {
        this.active = false;
        return;
      }
    }
    if (this.active && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }
  load(path) {
    if (!this.active) return Promise.resolve(null);
    if (!this.buffers.has(path)) {
      const result = data(path)
        .then(b => {
          if (!b) return null;
          prefetched.delete(path);
          return this.ctx.decodeAudioData(b.slice(0));
        })
        .catch(() => null);
      this.buffers.set(path, result);
    }
    return this.buffers.get(path);
  }
  apply() {
    if (!this.active) return;
    const o = this.options,
      t = this.ctx.currentTime;
    const set = (node, value, s = 0.024) => node.gain.setTargetAtTime(value, t, s);
    set(this.master, o.mute || this.hidden ? 0 : 0.94);
    set(this.music, (o.music / 100) * (this.duck ? 0.325 : 0.79) * (this.paused ? 0.42 : 1), 0.13);
    set(this.voice, o.voice / 100);
    set(this.effects, (o.effects / 100) * 0.89);
  }
  async score(track) {
    if (!this.active || this.track === track) return;
    this.track = track;
    const job = ++this.bedTicket;
    const buffer = await this.load(track);
    if (!buffer || job !== this.bedTicket) return;
    const t = this.ctx.currentTime;
    if (this.song) {
      this.song.bus.gain.setTargetAtTime(0, t, 0.25);
      this.song.src.stop(t + 1.5);
    }
    const src = this.ctx.createBufferSource(),
      bus = this.ctx.createGain();
    src.buffer = buffer;
    src.loop = true;
    bus.gain.value = 0;
    bus.gain.setTargetAtTime(1, t, 0.55);
    src.connect(bus).connect(this.music);
    src.start();
    this.song = { bus, src };
  }
  async effect(id, volume = 0.6, rate = 1) {
    if (!this.active || this.hidden || this.options.mute || !this.options.effects) return;
    const when = this.ctx.currentTime;
    const buffer = await this.load('fx/' + id);
    if (!buffer || this.ctx.currentTime - when > 0.45) return;
    const src = this.ctx.createBufferSource(),
      bus = this.ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    bus.gain.value = volume;
    src.connect(bus).connect(this.effects);
    src.start();
  }
  stopTalk() {
    this.voTicket++;
    if (this.speech) {
      this.speech.bus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.022);
      this.speech.src.stop(this.ctx.currentTime + 0.11);
      this.speech = null;
    }
    this.duck = false;
    this.apply();
  }
  async talk(id, done = () => {}) {
    this.stopTalk();
    if (!this.active || this.options.mute || !this.options.voice) return;
    const job = this.voTicket,
      request = this.ctx.currentTime;
    this.duck = true;
    this.apply();
    const buffer = await this.load('mabel/' + id);
    if (job !== this.voTicket) return;
    if (!buffer || this.ctx.currentTime - request > 1.65) {
      this.stopTalk();
      return;
    }
    const src = this.ctx.createBufferSource(),
      bus = this.ctx.createGain();
    src.buffer = buffer;
    src.connect(bus).connect(this.voice);
    src.onended = () => {
      if (this.voTicket === job) {
        this.speech = null;
        this.duck = false;
        this.apply();
        done();
      }
    };
    src.start();
    this.speech = { src, bus };
  }
}

// Mabel remembers what she's already told this player. Big story beats have
// a queue so a fast player cannot accidentally skip a sentence midway.
export class Clerk {
  constructor(sound, book, display) {
    this.sound = sound;
    this.book = book;
    this.display = display;
    this.line = null;
    this.clock = 0;
    this.queue = [];
    this.hold = 0;
    this.nextIdle = 19;
    this.default();
  }
  default() {
    this.display.listen(
      this.defaultText || 'All four on one strip. No time limit.',
      this.route || 'Bell Island · Departures',
      false
    );
  }
  welcome(mode, challenge, restored = false) {
    this.queue = [];
    this.route = challenge
      ? 'First strip or bust'
      : mode
        ? 'Ferry · Visa renewal'
        : 'Bell Island · Departures';
    this.defaultText = mode
      ? 'Time the shutter release to the wave marker.'
      : challenge
        ? 'One strip. One chance. Keep every ear in frame.'
        : 'Four sharp photos on one strip. No time limit.';
    if (!this.line) this.default();
    this.nextIdle = this.clock + 20;
    if (!restored) this.say(mode ? 'ferry' : 'welcome', true);
  }
  played(id) {
    return this.book.known.includes(id);
  }
  say(id, story = false, force = false) {
    if (!lines[id] || (!force && this.played(id))) return false;
    if (this.queue.includes(id) || this.line === id) return false;
    if (!story && (this.hold > 0 || this.line || this.queue.length)) return false;
    if (!this.line && (story || this.hold <= 0)) this.speak(id);
    else this.queue.push(id);
    return true;
  }
  speak(id) {
    this.line = id;
    this.remaining = lines[id][1] + 0.15;
    if (!this.played(id)) {
      this.book.known.push(id);
      this.book.save();
    }
    this.sound.talk(id);
    if (this.sound.options.captions) this.display.listen(lines[id][0]);
    this.hold = this.remaining + 6;
  }
  quiet() {
    this.sound.stopTalk();
    this.queue = [];
    this.line = null;
    this.default();
  }
  advance(dt) {
    this.clock += dt;
    this.hold -= dt;
    if (this.line) {
      this.remaining -= dt;
      if (this.remaining <= 0) {
        this.line = null;
        this.default();
        if (this.queue.length) this.speak(this.queue.shift());
      }
    }
  }
  progress(g) {
    const n = g.stage;
    if (g.mode) {
      if (n === 1) this.say('waves', true);
      else if (n === 2) this.say('brake', true);
      else if (n === 3) this.say('last', true);
    } else if (n > 0 && n < 4) {
      if (!this.say(['', 'ears', 'lap', 'crop'][n], true)) this.say(['', 'rise', 'brace', 'knot'][n]);
    }
    this.nextIdle = this.clock + 21;
  }
  watch(g) {
    if (this.line || this.hold > 0) return;
    if (g.age > 800 && g.phase === 0) {
      if (!g.mode && g.stage === 0) {
        if (g.tip === 1 && this.say('bow')) return;
        if (g.tip === 2 && this.say('tuck')) return;
        if (g.tip === 9 && this.say('oval')) return;
        if (this.say('island')) return;
      }
      if (g.mode && this.say('waves')) return;
      if (g.stage === 3 && g.looped && this.say('knot')) return;
      if (g.stage === 1 && this.say('rise')) return;
      if (g.stage === 2 && this.say('brace')) return;
    }
    if (this.clock >= this.nextIdle && g.phase === 0) {
      this.nextIdle = this.clock + 29;
      for (const key of ['booth', 'door', 'standard', 'bend', 'time', 'ticks']) if (this.say(key)) break;
    }
  }
  reject(g) {
    // A snapshot interrupts the intercom. Let the player hear an interrupted
    // piece of the family story again when they next reach that seat.
    if (['ears', 'lap', 'crop'].includes(this.line) && this.remaining > 1) {
      this.book.known = this.book.known.filter(key => key !== this.line);
      this.book.save();
    }
    this.quiet();
    const n = this.book.losses;
    const id =
      g.stage === 3 && g.fault === 5
        ? 'ceiling'
        : g.fault === 1
          ? 'knees'
          : g.mode
            ? 'sea'
            : g.fault === 3 && g.zoom >= 4.5
              ? 'nostril'
              : g.fault === 4
                ? 'still'
                : g.stage >= 2
                  ? 'keep'
                  : 'again';
    if (!this.say(id, true) && n % 3 === 0) {
      for (const key of ['again', 'keep', 'try', 'time']) if (this.say(key, true)) break;
    }
  }
}
