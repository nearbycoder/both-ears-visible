// Only photos, settings and the unfinished strip are saved. The camera never
// requests device permissions. Storage failures downgrade to in-memory play.
import { lines } from './lines.js';
const key = 'both-ears-visible:passport:1';
const defaults = () => ({
  version: 1,
  serial: 0,
  prints: [],
  known: [],
  wins: 0,
  ferry: 0,
  firsts: 0,
  losses: 0,
  best: 0,
  options: {
    mute: false,
    music: 60,
    effects: 80,
    voice: 95,
    captions: true,
    sticky: false,
    gentle: false,
    motion: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  },
  progress: null,
  reunion: false,
});
const numeric = n => typeof n === 'number' && Number.isFinite(n);
const validPose = p =>
  p &&
  (p.z === undefined || (numeric(p.z) && p.z >= 1 && p.z <= 8)) &&
  ['x', 'y', 'r', 'look', 'gaze', 'smile', 'surprise', 'worry'].every(
    k => numeric(p[k]) && Math.abs(p[k]) < 2000
  );
const valid = s =>
  s &&
  [0, 1].includes(s.mode) &&
  Number.isSafeInteger(s.no) &&
  Array.isArray(s.shots) &&
  s.shots.length <= 4 &&
  s.shots.every(
    v =>
      v &&
      Number.isInteger(v.fault) &&
      v.fault >= 0 &&
      v.fault <= 7 &&
      numeric(v.quality) &&
      validPose(v.start) &&
      validPose(v.end) &&
      validPose(v.pose)
  );

export class Book {
  constructor() {
    Object.assign(this, defaults());
    this.local = true;
    try {
      const old = JSON.parse(localStorage.getItem(key));
      if (old?.version === 1) {
        for (const k of ['serial', 'wins', 'ferry', 'losses', 'firsts', 'best'])
          if (Number.isSafeInteger(old[k]) && old[k] >= 0) this[k] = old[k];
        for (const [k, v] of Object.entries(this.options)) {
          const x = old.options?.[k];
          if (typeof v === 'boolean' && typeof x === 'boolean') this.options[k] = x;
          if (numeric(v) && numeric(x)) this.options[k] = Math.max(0, Math.min(100, x));
        }
        this.known = Array.isArray(old.known) ? old.known.filter(k => Object.hasOwn(lines, k)) : [];
        this.prints = Array.isArray(old.prints) ? old.prints.filter(valid).slice(0, 24) : [];
        this.reunion = old.reunion === true;
        const p = old.progress;
        if (
          valid(p?.entry) &&
          Array.isArray(p.data) &&
          p.data.every(n => numeric(n) && Math.abs(n) < 1e9) &&
          Number.isInteger(p.keys)
        )
          this.progress = p;
      }
      this.save();
    } catch {
      this.local = false;
    }
  }
  save() {
    if (!this.local) return;
    try {
      localStorage.setItem(key, JSON.stringify(this));
    } catch {
      this.local = false;
    }
  }
  issue(mode = 0, challenge = false) {
    return { mode, challenge, no: ++this.serial, shots: [] };
  }
  record(entry, g) {
    if (g.phase === 6) {
      if (entry.mode) this.ferry++;
      else this.wins++;
      if (entry.challenge) this.firsts++;
      this.best = Math.max(this.best, Math.round(g.total / 4));
    } else this.losses++;
    this.prints.unshift(entry);
    if (this.prints.length > 24) this.prints.length = 24;
    this.progress = null;
    this.save();
  }
  checkpoint(machine, entry, keys, start = null, mid = null, bad = null) {
    if (machine.state.phase >= 5) return;
    this.progress = { entry, data: [...machine.data], keys, start, mid, bad };
    this.save();
  }
  restore(machine) {
    const p = this.progress;
    if (!p || p.data.length !== machine.data.length) return null;
    machine.data.set(p.data);
    const g = machine.state;
    if (
      g.stage !== p.entry.shots.length ||
      g.stage > 3 ||
      g.mode !== p.entry.mode ||
      ![0, 1, 2, 3].includes(g.phase) ||
      (g.phase === 3 && !validPose(p.start)) ||
      (p.mid && !validPose(p.mid)) ||
      (p.bad && !validPose(p.bad))
    ) {
      this.progress = null;
      machine.reset();
      return null;
    }
    return p;
  }
}
