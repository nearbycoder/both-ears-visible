import { loadMachine, HZ, REJECT, WON } from './machine.js';
import { Input } from './input.js';
import { Sound, Clerk } from './sound.js';
import { Session } from './session.js';
import { Display } from './display.js';
import { Book } from './book.js';
import { showPaper, downloadPrint, saveReunion } from './paper.js';
import { icons } from '../icons.js';
import { lines } from './lines.js';

const waitPages = new Set([
  'menu',
  'settings',
  'help',
  'modes',
  'single',
  'album',
  'confirm',
  'postcard',
]);
const byId = k => document.getElementById(k);

class Booth {
  constructor(machine) {
    this.machine = machine;
    this.g = machine.state;
    this.book = new Book();
    this.sound = new Sound(this.book.options);
    this.display = new Display();
    this.clerk = new Clerk(this.sound, this.book, this.display);
    this.run = new Session(machine, this.book, this.sound, this.clerk);
    this.dialog = byId('paper');
    this.input = new Input(this);
    this.trail = [];
    this.page = null;
    this.index = 0;
    this.acc = 0;
    this.running = false;
    this.previous = performance.now();
    this.pageTime = 0;
    this.run.onPrint = (entry, feed) => this.display.print(entry, feed);
    this.run.onEnd = won => {
      this.input.reset();
      this.endWait = 0.24;
      this.ending = won ? 'checking' : 'reject';
    };
    this.display.redraw = () => this.draw();
    this.apply();
    this.bind();
    this.display.print({ shots: [], no: this.book.serial + 1, mode: 0 });
    this.draw();
    this.page = 'welcome';
    showPaper(this);
    byId('loading').hidden = true;
    requestAnimationFrame(t => this.loop(t));
  }
  get playing() {
    return this.running && !this.page && !this.ending;
  }
  audioGesture() {
    this.sound.start();
    if (this.running) this.sound.score(this.g.mode ? 'crossing' : 'counter');
  }
  apply() {
    const o = this.book.options;
    document.body.dataset.motion = o.motion ? 'full' : 'less';
    this.display.setSound(o.mute);
    this.sound.apply();
    this.book.save();
  }
  mute() {
    const o = this.book.options;
    o.mute = !o.mute;
    this.apply();
    if (this.page === 'welcome') showPaper(this);
    const box = this.dialog.querySelector('[data-setting="mute"]');
    if (box) box.checked = o.mute;
    if (!o.mute) this.sound.effect('bell', 0.42);
  }
  draw() {
    this.display.render(
      this.g,
      this.input.keys,
      this.input.toggle,
      this.input.type,
      this.book.options.motion
    );
  }
  enter(mode = 0, challenge = false, resume = false) {
    this.audioGesture();
    const start = !this.running || this.page === 'finish' || this.page === 'welcome';
    this.dialog.close();
    this.ending = null;
    this.page = null;
    this.trail.length = 0;
    this.running = true;
    this.previous = performance.now();
    this.acc = 0;
    this.display.history.length = 0;
    this.sound.paused = false;
    this.sound.apply();
    if (start) {
      this.clerk.quiet();
      this.sound.effect('curtain', 0.46);
      const cutaway = byId('cutaway');
      cutaway.classList.add('closed');
      for (const panel of cutaway.querySelectorAll('.drape')) panel.style.transitionDuration = '0s';
      void cutaway.offsetWidth;
      for (const panel of cutaway.querySelectorAll('.drape')) panel.style.transitionDuration = '';
      cutaway.classList.remove('closed');
    }
    this.input.reset(this.run.start(mode, challenge, resume));
    this.draw();
    byId('machine').focus({ preventScroll: true });
  }
  restart() {
    this.enter(this.run.entry.mode, this.run.entry.challenge);
  }
  pause() {
    if (this.playing) this.show('menu');
    if (this.running) this.run.save(this.input.keys);
  }
  show(name, replace = false) {
    if (!name) return;
    if (this.playing) {
      this.input.freeze();
      this.run.save(this.input.keys);
    }
    if (!replace && this.page) this.trail.push(this.page);
    if (replace) this.trail.length = 0;
    this.page = name;
    this.pageTime = 0;
    this.sound.paused = waitPages.has(name);
    if (this.sound.paused) this.sound.stopTalk();
    this.sound.apply();
    const speak = id => this.clerk.say(id, true, true);
    if (['checking', 'memory', 'landing', 'arrival', 'finish', 'welcome'].includes(name)) {
      this.clerk.quiet();
      if (name === 'checking') {
        if (this.g.mode) speak('approved');
        else {
          speak('four');
          speak('home');
        }
        this.sound.effect('bell', 0.47);
      }
      if (name === 'memory') {
        speak('letter');
        speak('together');
        this.sound.effect('paper');
      }
      if (name === 'landing') {
        speak('camera');
        speak('neck');
        this.sound.effect('curtain', 0.45, 0.83);
      }
      if (name === 'arrival') {
        this.book.reunion = true;
        this.book.save();
        this.sound.effect('flash', 0.81);
      }
      if (name === 'finish') this.sound.effect('stamp', 0.59);
    }
    if (name === 'reject') this.sound.effect('paper', 0.77, 0.89);
    showPaper(this);
    this.printQuote();
  }
  printQuote() {
    const q = this.dialog.querySelector('[data-quote]');
    if (!q) return;
    const id = this.clerk.line;
    if (!this.book.options.captions && this.page === 'reject') q.parentElement.hidden = true;
    else if (id && q.textContent !== lines[id][0]) q.textContent = lines[id][0];
  }
  back() {
    if (this.trail.length) {
      this.sound.stopTalk();
      const name = this.trail.pop();
      this.page = null;
      this.show(name);
      return;
    }
    if (this.page === 'reject') {
      this.restart();
      return;
    }
    if (this.page === 'welcome' || this.page === 'finish') return;
    if (['checking', 'memory', 'landing', 'arrival'].includes(this.page)) {
      this.show('finish', true);
      return;
    }
    this.dialog.close();
    this.page = null;
    this.previous = performance.now();
    this.acc = 0;
    this.sound.paused = false;
    this.sound.stopTalk();
    this.clerk.quiet();
    this.sound.apply();
    this.draw();
    byId('machine').focus({ preventScroll: true });
  }
  focusables() {
    return [...this.dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')];
  }
  select() {
    if (!this.page) return;
    const el = document.activeElement;
    if (this.dialog.contains(el) && el.matches('button,input,a')) el.click();
    else this.dialog.querySelector('.primary,button')?.click();
  }
  move(direction) {
    const list = this.focusables();
    if (!list.length) return;
    // A D-pad has no scroll wheel. Page through a tall form before moving
    // off its close or confirmation button, even on short landscape screens.
    const panel = this.dialog,
      active = document.activeElement;
    const canScroll =
      direction < 0
        ? panel.scrollTop > 1
        : panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1;
    if (this.page === 'help' && canScroll) {
      panel.scrollBy({ top: direction * panel.clientHeight * 0.72, behavior: 'instant' });
      if (direction === 1 && panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1)
        panel.querySelector('.primary')?.focus({ preventScroll: true });
      if (direction === -1 && panel.scrollTop <= 1) list[0].focus({ preventScroll: true });
      return;
    }
    const next = (list.indexOf(active) + direction + list.length) % list.length;
    list[next].focus();
  }
  horizontal(direction) {
    const el = document.activeElement;
    if (el.type === 'range') {
      direction > 0 ? el.stepUp() : el.stepDown();
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (this.page === 'single') this.act(direction > 0 ? 'next' : 'prev');
    else this.move(direction);
  }
  act(id) {
    this.audioGesture();
    if (id === 'memory' && this.page === 'welcome') this.sound.score('counter');
    if (id !== 'sound' && id !== 'sample') this.sound.effect('click', 0.23);
    if (id === 'start') return this.enter();
    if (id === 'continue') return this.enter(0, false, true);
    if (id === 'back') return this.back();
    if (id === 'retry') return this.restart();
    if (id === 'sound') return this.mute();
    if (id === 'sample') return this.sound.talk('ceiling');
    if (id === 'save') {
      downloadPrint(this);
      this.dialog.querySelector('.primary')?.focus({ preventScroll: true });
      return;
    }
    if (id === 'download-family') return saveReunion(this);
    if (id.startsWith('choose-') || id === 'retake') {
      const next =
        id === 'retake'
          ? [this.g.mode, this.run.entry.challenge]
          : [+(id === 'choose-ferry'), id === 'choose-bust'];
      if (this.book.progress) {
        this.pending = next;
        this.show('confirm');
        return;
      }
      return this.enter(...next);
    }
    if (id === 'replace') return this.enter(...this.pending);
    if (id === 'lobby') {
      this.running = false;
      return this.show('welcome', true);
    }
    if (id.startsWith('open-')) {
      this.index = Number(id.split('-')[1]);
      this.show('single');
      return;
    }
    if (id === 'prev' || id === 'next') {
      const n = this.book.prints.length;
      this.index = (this.index + (id === 'prev' ? -1 : 1) + n) % n;
      showPaper(this);
      this.dialog.querySelector('[data-action="' + id + '"]').focus();
      return;
    }
    if (id === 'together') return this.show('arrival', true);
    if (['finish', 'memory', 'landing'].includes(id)) return this.show(id, true);
    if (['settings', 'help', 'modes', 'album', 'postcard'].includes(id)) this.show(id);
  }
  bind() {
    this.dialog.addEventListener('cancel', e => {
      e.preventDefault();
      this.back();
    });
    this.dialog.addEventListener('click', e => {
      const b = e.target.closest('[data-action]');
      if (b) this.act(b.dataset.action);
    });
    this.dialog.addEventListener('input', e => {
      const item = e.target,
        key = item.dataset.setting;
      if (!(key in this.book.options)) return;
      const v = item.type === 'range' ? Number(item.value) : item.checked;
      this.book.options[key] = v;
      if (item.type === 'range') item.nextElementSibling.value = v;
      this.apply();
    });
    document.querySelector('nav').addEventListener('click', e => {
      const action = e.target.closest('button');
      if (!this.playing || !action) return;
      this.audioGesture();
      if (action.dataset.press === 'sound') {
        this.mute();
        byId('machine').focus({ preventScroll: true });
      } else if (action.dataset.page) this.show(action.dataset.page);
    });
  }
  loop(t) {
    const dt = Math.max(0, Math.min(0.14, (t - this.previous) / 1000));
    this.previous = t;
    this.input.poll();
    if (!document.hidden) {
      if (!this.page || this.page === 'reject' || ['checking', 'memory', 'landing'].includes(this.page))
        this.clerk.advance(dt);
      if (this.page) {
        const before = this.pageTime;
        this.pageTime += dt;
        if (this.page === 'reject' || this.page === 'checking') {
          if (this.pageTime > 0.31 && before <= 0.31)
            this.sound.effect(this.page === 'reject' ? 'error' : 'stamp', 0.4);
        }
        if (this.page === 'reject' && this.pageTime < 1.6) {
          this.acc += dt * HZ;
          while (this.acc >= 1) {
            this.machine.step(0);
            this.acc--;
          }
          this.draw();
        }
        if (this.clerk.line) this.printQuote();
      } else if (this.running) {
        this.acc += dt * HZ;
        while (this.acc >= 1) {
          this.run.tick(this.input.read());
          this.acc--;
        }
        this.draw();
        if (this.ending) {
          this.endWait -= dt;
          if (this.endWait <= 0) {
            const next = this.ending;
            this.ending = null;
            this.show(next, true);
          }
        }
      }
    }
    requestAnimationFrame(t => this.loop(t));
  }
}

async function start() {
  icons();
  const [machine] = await Promise.all([
    loadMachine(),
    ...['18px Lilita', '700 22px Station', '700 14px Code', '660 18px DM'].map(f =>
      document.fonts.load(f).catch(() => {})
    ),
  ]);
  new Booth(machine);
}

start().catch(error => {
  console.error('Cannot start the booth', error);
  byId('loading').innerHTML =
    '<div>The booth could not start.<br><button class="link">Reload the booth</button></div>';
  byId('loading').querySelector('button').onclick = () => location.reload();
});
