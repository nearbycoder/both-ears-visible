import { COUNT, HELD, EXPOSE, REJECT, WON } from './machine.js';
import { snapshot } from './camera.js';
import { expression } from './booth.js';

// Keep pictures, sound cues and saves at simulation boundaries, independent
// of refresh rate. Decisions and physical state always come from Blood.
export class Session {
  constructor(machine, book, sound, clerk) {
    this.machine = machine;
    this.g = machine.state;
    this.book = book;
    this.sound = sound;
    this.clerk = clerk;
  }
  start(mode = 0, challenge = false, resume = false) {
    const run = resume && this.book.restore(this.machine);
    if (run) {
      this.entry = run.entry;
      this.startPose = run.start;
      this.midPose = run.mid;
      this.badPose = run.bad;
    } else {
      this.machine.reset(mode, this.book.options.gentle);
      this.entry = this.book.issue(mode, challenge);
      this.startPose = this.midPose = this.badPose = null;
    }
    this.lastCue = -1;
    this.finished = false;
    this.sound.score(this.entry.mode ? 'crossing' : 'counter');
    this.clerk.welcome(this.entry.mode, this.entry.challenge, !!run);
    this.onPrint?.(this.entry);
    this.save(run ? run.keys : 0);
    return run ? run.keys : 0;
  }
  save(keys = this.g.prev) {
    if (this.entry && !this.finished)
      this.book.checkpoint(this.machine, this.entry, keys, this.startPose, this.midPose, this.badPose);
  }
  frame() {
    return snapshot(this.g, expression(this.g, this.g.tick / 120));
  }
  tick(mask) {
    const g = this.g;
    const { phase, timer, guide, bow_catch, curl_catch, looped, hits, snaps } = g;
    this.machine.step(mask);
    if (this.finished) return;
    const sound = this.sound;
    if (g.phase === HELD && phase !== HELD) sound.effect('squeeze', 0.42);
    if (g.phase === COUNT && (phase !== COUNT || g.timer === 130 || g.timer === 65))
      sound.effect('tick', 0.82, 1.05 + (194 - g.timer) / 720);
    if (g.hits > hits) sound.effect('tile', 0.42);
    if (g.bow_catch > bow_catch || g.curl_catch > curl_catch) sound.effect('stamp', 0.6, 1.22);
    if (g.looped < looped) sound.effect('click', 0.46, 0.7);
    if (g.guide === 0 && guide !== 0 && g.tick - this.lastCue > 84 && g.age > 65 && g.phase === 0) {
      sound.effect('bell', 0.19, 1.28);
      this.lastCue = g.tick;
    }
    if (g.phase === EXPOSE && phase !== EXPOSE) {
      this.startPose = this.frame();
      this.midPose = this.badPose = null;
    }
    if (g.sampled) this.midPose = this.frame();
    if (g.phase === EXPOSE && g.fault && !this.badPose) this.badPose = this.frame();
    if (g.snaps === snaps) {
      if (g.age === 31 && g.stage > 0) sound.effect('seat', 0.4);
      if (g.age === 53 && g.stage > 0) sound.effect('bell', 0.27, 1 + g.stage * 0.085);
      if (g.tick % 48 === 0) this.clerk.watch(g);
      return;
    }
    sound.effect('flash', 0.85);
    const end = this.frame();
    const photo =
      g.fault === 5
        ? end.tile && end.y < -184
          ? end
          : this.badPose
        : g.fault && g.fault !== 4
          ? this.badPose
          : this.midPose;
    this.entry.shots.push({
      start: this.startPose,
      pose: photo ?? end,
      end,
      quality: Math.round(g.quality),
      fault: g.fault,
    });
    this.onPrint?.(this.entry, true);
    if (g.phase === REJECT || g.phase === WON) {
      this.finished = true;
      this.book.record(this.entry, g);
      if (g.phase === REJECT) this.clerk.reject(g);
      this.onEnd?.(g.phase === WON, this.entry);
    } else {
      this.clerk.progress(g);
      this.save(mask);
    }
  }
}
