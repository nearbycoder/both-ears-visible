// A spare viewfinder at the ticket counter. It uses seat one of the real
// machine, without a session, an album or a way to affect saved progress.
import { loadMachine, HZ, HELD, COUNT, EXPOSE, REJECT } from './play/machine.js';
import { finder, reasons } from './play/camera.js';
import { setup } from './play/ink.js';

export async function practice() {
  const station = document.getElementById('controls');
  const display = document.getElementById('practice');
  const hint = document.getElementById('try');
  const ctx = setup(display.getContext('2d', { alpha: false }));
  ctx.scale(2, 2);
  const buttons = [...station.querySelectorAll('[data-bit]')];
  const choices = [...station.querySelectorAll('[data-mode]')];
  const devices = {
    keyboard: [['A', 'S', 'D', 'Space'], 'Hold bends together. Release a key to spring back.'],
    pad: [['LB', 'X', 'RB', 'A'], 'Hold the bumpers and X to bend. Start pauses the game.'],
    touch: [
      ['Bow', 'Curl', 'Tuck', 'Shoot'],
      'Tap a bend to hold it. Tap again to let go. Squeeze and release the shutter.',
    ],
  };
  function mode(key) {
    const [caps, description] = devices[key];
    for (const button of choices)
      button.setAttribute('aria-pressed', String(button.dataset.mode === key));
    document.getElementById('mode-hint').textContent = description;
    buttons.forEach((b, n) => {
      b.querySelector('kbd').textContent = caps[n];
    });
  }
  choices.forEach(b => b.addEventListener('click', () => mode(b.dataset.mode)));
  if (matchMedia('(pointer:coarse)').matches) mode('touch');
  const sim = await loadMachine();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const g = sim.state;
  const keys = { KeyA: 1, KeyS: 2, KeyD: 4, Space: 8 };
  let latched = 0,
    held = 0,
    once = 0,
    before = 0,
    acc = 0,
    frame = 0,
    until = 0,
    done = false,
    visible = false;
  const tracking = () => {
    buttons
      .slice(0, 3)
      .forEach((b, i) => b.setAttribute('aria-pressed', String(!!((latched | held) & (1 << i)))));
  };
  function draw() {
    finder(ctx, g, g.tick / HZ, { motion: !done && !reduced.matches });
    const message = done
      ? g.phase === REJECT
        ? reasons[g.fault] + '. Have another go.'
        : 'Both ears visible! Try for all four in the booth.'
      : g.phase === HELD
        ? 'Release for the three ticks.'
        : g.phase === COUNT
          ? 'Three ticks. Keep your pose.'
          : g.phase === EXPOSE
            ? 'Stay still through the sweep.'
            : g.guide === 0
              ? 'The oval is green. Try the shutter.'
              : g.tick < 40
                ? 'Try the four buttons. No film wasted.'
                : !(latched & 1 || held & 1)
                  ? 'Bow to bring Bev into the frame.'
                  : !(latched & 4 || held & 4)
                    ? 'Tuck to turn right side up.'
                    : (latched | held) & 2
                      ? 'Release Curl for this one.'
                      : 'Wait for the green oval.';
    if (hint.textContent !== message) hint.textContent = message;
    display.setAttribute('aria-label', 'Practice camera. ' + message);
  }
  function run(t) {
    frame = 0;
    if (!visible || document.hidden || done) return;
    acc += Math.max(0, Math.min(0.12, (t - before) / 1000)) * HZ;
    before = t;
    while (acc >= 1) {
      sim.step(latched | held | once);
      once = 0;
      acc--;
      if (g.snaps > 0) {
        done = true;
        break;
      }
    }
    draw();
    if (!done && (t < until || g.phase !== 0)) frame = requestAnimationFrame(run);
  }
  function wake() {
    until = performance.now() + 3900;
    if (done) {
      sim.reset();
      done = false;
    }
    if (!frame && visible) {
      before = performance.now();
      frame = requestAnimationFrame(run);
    }
    tracking();
  }
  buttons.forEach(b =>
    b.addEventListener('click', () => {
      const bit = Number(b.dataset.bit);
      if (bit === 8) once = 8;
      else latched ^= bit;
      wake();
    })
  );
  const active = () => visible && !document.querySelector('dialog[open]');
  document.addEventListener('keydown', e => {
    const bit = keys[e.code];
    if (!active() || !bit || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    if (bit === 8 && !held && !e.target.closest?.('.keyrow')) return;
    if (bit === 8 && !held && e.target.closest?.('button')) return;
    e.preventDefault();
    if (e.repeat) return;
    held |= bit;
    latched &= ~bit;
    once |= bit;
    wake();
  });
  document.addEventListener('keyup', e => {
    if (held & keys[e.code]) {
      held &= ~keys[e.code];
      if (!done) wake();
      else tracking();
    }
  });
  window.addEventListener('blur', () => {
    held = once = 0;
    tracking();
  });
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible && !done) wake();
  }).observe(station);
  draw();
}
