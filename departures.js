import { icons } from './icons.js';
import { stock } from './play/ink.js';
import { lines } from './play/lines.js';
import { practice } from './practice.js';

const byId = id => document.getElementById(id);
const each = (query, run) => document.querySelectorAll(query).forEach(run);
icons();
document.documentElement.style.setProperty('--grain', 'url(' + stock().toDataURL() + ')');

const coin = byId('coin');
coin.onclick = () => {
  const lit = coin.closest('.hero').classList.toggle('lit');
  coin.setAttribute('aria-pressed', String(lit));
  byId('shift').textContent = lit ? '05:04 · Dawn pending' : '';
};

const mabel = new Audio();
mabel.preload = 'none';
const quotes = ['ceiling', 'door', 'standard', 'bend', 'knees', 'booth', 'time', 'keep'];
let cue = 0;
function speak(advance = false) {
  if (!mabel.paused) {
    mabel.pause();
    if (!advance) return;
  }
  if (advance) cue = (cue + 1) % quotes.length;
  const id = quotes[cue];
  document.querySelector('.words').textContent = '“' + lines[id][0] + '”';
  mabel.src = new URL('./sound/mabel/' + id + '.mp3', import.meta.url);
  mabel.play().catch(() => {
    byId('listen-label').textContent = 'Try again';
  });
}
byId('listen').onclick = () => speak(mabel.ended);
byId('officer').onclick = () => speak(true);
mabel.onplaying = () => {
  byId('listen-label').textContent = 'Stop voice';
};
mabel.onpause = () => {
  byId('listen-label').textContent = 'Hear Mabel';
};
mabel.onended = () => {
  byId('listen-label').textContent = 'Another line';
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) mabel.pause();
});

const cinema = byId('cinema');
const movie = cinema.querySelector('video');
let firstScreening = true;
function open(el) {
  mabel.pause();
  el.showModal();
  el.querySelector('.close')?.focus({ preventScroll: true });
}
each('[data-watch]', button => {
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    open(cinema);
    // Some WebKit builds leave a default track unloaded. Start captioned
    // once, then keep the viewer's choice when they reopen the trailer.
    if (firstScreening && movie.textTracks[0]) {
      movie.textTracks[0].mode = 'showing';
      firstScreening = false;
    }
    if (movie.ended) movie.currentTime = 0;
    movie.play().catch(() => {
      movie.focus();
    });
  });
});
cinema.addEventListener('close', () => movie.pause());
each('dialog', dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      if (e.target === dialog) dialog.close();
    }
  });
});
byId('ticket').onclick = () => {
  const strip = byId('strip');
  strip.querySelector('img').src = './media/three-and-a-tile.png';
  open(strip);
};

const reel = byId('scene'),
  viewer = byId('viewer');
const shots = [
  ['Hold that pose', reel.alt],
  ['The first bend', 'Bev finally reaches the viewfinder. She is upside down, legs still on the stool.'],
  [
    'The last loop',
    'The stool drops, the shutter cord loops round the rail and Bev slips below the frame.',
  ],
  ['So close', 'Mabel examines a strip of three beautiful portraits and one ceiling tile. Rejected.'],
  ['Visa renewal', 'A sunny ferry crossing. Bev lines up the camera between waves.'],
];
let which = 0;
function photo(step) {
  which = (which + step + shots.length) % shots.length;
  const id = String(which + 1).padStart(2, '0') + ' / 0' + shots.length;
  const [caption, description] = shots[which];
  const src = './media/gameplay-' + (which + 1) + '.jpg';
  if (step) {
    reel.src = src;
    reel.alt = description;
    byId('number').textContent = id;
    byId('scene-name').textContent = caption;
  }
  if (viewer.open) {
    byId('large').src = src;
    byId('large').alt = description;
    byId('index').textContent = id + ' · ' + caption;
    byId('description').textContent = description;
  }
}
byId('expand').onclick = () => {
  open(viewer);
  photo(0);
};
each('[data-step]', b => (b.onclick = () => photo(Number(b.dataset.step))));
document.addEventListener('keydown', e => {
  if (viewer.open || document.activeElement.closest?.('.reel')) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      photo(e.key === 'ArrowLeft' ? -1 : 1);
    }
  }
});
let touchX = 0;
byId('large').addEventListener('touchstart', e => (touchX = e.touches[0].clientX), { passive: true });
byId('large').addEventListener(
  'touchend',
  e => {
    const shift = e.changedTouches[0].clientX - touchX;
    if (Math.abs(shift) > 60) photo(shift < 0 ? 1 : -1);
  },
  { passive: true }
);

practice().catch(() => {
  byId('try').textContent = 'Open the booth to try the controls.';
  document.querySelector('.practice').hidden = true;
});

// Without a mouse the start button is the first stop. Standard controllers
// can then tab through links, the instructions and full-screen photographs.
let padId = 0,
  was = [];
function padNavigation() {
  const pad = Array.from(navigator.getGamepads?.() || []).find(
    p => p?.connected && p.mapping === 'standard'
  );
  if (!pad) {
    padId = 0;
    return;
  }
  const state = pad.buttons.map(b => b.pressed);
  const pressed = id => state[id] && !was[id];
  const dialog = document.querySelector('dialog[open]');
  if (document.hasFocus() && !document.hidden) {
    if (pressed(1) && dialog) dialog.close();
    else if (pressed(9) && !dialog) byId('play').click();
    else if (pressed(0)) {
      const active = document.activeElement;
      if (active.matches('button,a[href]')) active.click();
      else if (!dialog) byId('play').focus();
    } else if (viewer.open && (pressed(14) || pressed(15))) photo(pressed(14) ? -1 : 1);
    else if ([12, 13, 14, 15].some(pressed)) {
      const nodes = [...(dialog || document).querySelectorAll('button,a[href]')].filter(
        el => el.offsetWidth && !el.closest('dialog:not([open])')
      );
      const index = nodes.indexOf(document.activeElement);
      const dir = pressed(12) || pressed(14) ? -1 : 1;
      const next =
        index < 0 && !dialog ? byId('play') : nodes[(index + dir + nodes.length) % nodes.length];
      next?.focus();
    }
  }
  was = state;
  padId = requestAnimationFrame(padNavigation);
}
window.addEventListener('gamepadconnected', () => {
  if (!padId) padNavigation();
});
