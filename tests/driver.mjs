// A virtual display clock and a standard Gamepad API fixture, both installed
// outside the build. No object from the game is read or replaced. Keys,
// touchscreen and mouse go through Playwright's input devices.
import { chromium, firefox, webkit } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { strict as assert } from 'node:assert';

export const dir = process.env.ARTIFACTS || '.local/qa';
export async function launch(engine = 'chromium') {
  const settings = { headless: true };
  if (engine === 'webkit' && process.env.WEBKIT_BIN) settings.executablePath = process.env.WEBKIT_BIN;
  return { browser: await { chromium, firefox, webkit }[engine].launch(settings), engine };
}
export async function controlled(browser, url, type = 'keyboard', options = {}) {
  await mkdir(dir, { recursive: true });
  const page = await browser.newPage({
    viewport: options.viewport || { width: 1280, height: 800 },
    deviceScaleFactor: options.dpr || 1,
    hasTouch: type === 'touch',
    acceptDownloads: true,
    reducedMotion: options.reduced ? 'reduce' : 'no-preference',
  });
  const errors = [];
  page.on('pageerror', e => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status());
  });
  await page.addInitScript(
    ({ type, blocked }) => {
      let seq = 0,
        tick = 0;
      const frames = new Map();
      window.requestAnimationFrame = callback => {
        frames.set(++seq, callback);
        return seq;
      };
      window.cancelAnimationFrame = id => frames.delete(id);
      Object.defineProperty(performance, 'now', { value: () => (tick * 1000) / 120 });
      window.advanceDisplay = (n, chunk = 12) => {
        do {
          const step = Math.min(n, chunk);
          tick += step;
          n -= step;
          const list = [...frames.values()];
          frames.clear();
          for (const cb of list) cb(performance.now());
        } while (n > 0);
      };
      if (type === 'pad') {
        const buttons = Array.from({ length: 16 }, () => ({ pressed: false, value: 0, touched: false }));
        Object.defineProperty(navigator, 'getGamepads', {
          value: () => [
            { connected: true, id: 'Standard test pad', buttons, axes: [0, 0], mapping: 'standard' },
          ],
        });
        window.pressPad = (id, state) => {
          buttons[id].pressed = state;
          buttons[id].value = Number(state);
        };
      }
      if (blocked)
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new DOMException('Blocked', 'SecurityError');
          },
        });
    },
    { type, blocked: options.blocked }
  );
  await page.goto(url + 'play/');
  await page.locator('[data-card="welcome"]').waitFor({ state: 'attached' });
  const frame = (n = 0, chunk = 12) =>
    page.evaluate(([ticks, perFrame]) => window.advanceDisplay(ticks, perFrame), [n, chunk]);
  const snap = async (name, wait = 320) => {
    if (wait) await page.waitForTimeout(wait);
    await page.screenshot({ path: dir + '/' + name + '.png' });
  };
  const padSet = (id, pressed) => page.evaluate(([id, on]) => window.pressPad(id, on), [id, pressed]);
  const pad = async id => {
    await padSet(id, true);
    await frame();
    await padSet(id, false);
    await frame();
  };
  const book = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('both-ears-visible:passport:1')));
  const screen = () =>
    page.evaluate(() => document.querySelector('dialog[open] .card')?.dataset.card ?? 'booth');
  const click = async selector => {
    const loc = page.locator(selector).first();
    await loc.evaluate(el => el.scrollIntoView({ block: 'nearest' }));
    const b = await loc.boundingBox();
    assert(b, 'No button ' + selector);
    const pos = [b.x + b.width / 2, b.y + b.height / 2];
    if (type === 'touch') await page.touchscreen.tap(...pos);
    else await page.mouse.click(...pos);
  };
  const select = async (id = null) => {
    if (type === 'pad') return pad(0);
    if (type === 'keyboard') return page.keyboard.press('Enter');
    return click(id ? '[data-action="' + id + '"]' : '#paper .primary');
  };
  const bits = [1, 2, 4, 8],
    codes = ['a', 's', 'd', 'Space'],
    btns = [4, 2, 5, 0];
  let mask = 0;
  const set = async next => {
    for (const [i, bit] of bits.entries()) {
      if (!((mask ^ next) & bit)) continue;
      if (type === 'keyboard') await page.keyboard[next & bit ? 'down' : 'up'](codes[i]);
      else if (type === 'pad') await padSet(btns[i], Boolean(next & bit));
      else if (bit === 8 && type === 'mouse') {
        const b = await page.locator('[data-bit="8"]').boundingBox();
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
        if (next & bit) await page.mouse.down();
        else await page.mouse.up();
      } else if (bit !== 8 || next & bit) await click('[data-bit="' + bit + '"]');
    }
    mask = next;
  };
  const hold = async (next, ticks, chunk = 12) => {
    await set(next);
    await frame(ticks, chunk);
  };
  const shoot = async k => {
    if (type === 'touch') {
      await hold(k + 8, 1);
      await hold(k, 260);
    } else {
      await hold(k + 8, 12);
      await hold(k, 260);
    }
  };
  const reset = async () => {
    if (type === 'keyboard') for (const code of codes) await page.keyboard.up(code);
    if (type === 'pad') for (const btn of btns) await padSet(btn, false);
    mask = 0;
    await frame();
  };
  const stage = async (n, allowSwell = false) => {
    if (n === 0) {
      await hold(1, 146);
      await hold(5, 133);
    }
    if (n === 1) {
      await hold(5, 81);
      await hold(7, 54);
      await hold(5, 121);
    }
    if (n === 2) {
      await hold(7, 152);
      await hold(6, 121);
    }
    if (n === 3) {
      await hold(4, 240);
      await hold(5, 73);
      await hold(4, 93);
      await hold(6, 34);
      await hold(4, 136);
    }
    if (!allowSwell)
      assert.equal(
        await page.locator('#tip').getAttribute('data-signal'),
        'ready',
        'Seat ' + n + ' green'
      );
  };
  const four = async (bad = false, prefix = '') => {
    for (const n of [0, 1, 2, 3]) {
      await stage(n);
      if (prefix) await snap(prefix + '-seat-' + (n + 1), 100);
      if (bad && n === 3) {
        await hold(12, 10);
        await hold(4, 130);
        await hold(5, 25);
        await hold(4, 111);
      } else await shoot([5, 5, 6, 4][n]);
    }
    await frame(50);
    await reset();
    assert.equal(await screen(), bad ? 'reject' : 'checking');
  };
  const ferry = async () => {
    const between = async () => (await page.locator('#advice').textContent()) === 'Between waves';
    for (const n of [0, 1, 2, 3]) {
      const k = [5, 5, 6, 4][n];
      await stage(n, true);
      if (n === 0) await snap(type + '-ferry');
      // Observe the same lamp as the player. Wait for the start of the
      // next safe window, then tap the bulb before the wave has passed.
      for (let i = 0; i < 7 && (await between()); i++) await frame(8);
      for (let i = 0; i < 32 && !(await between()); i++) await frame(8);
      assert(await between(), 'wave marker on seat ' + (n + 1));
      await frame(12);
      await hold(k | 8, 3);
      await hold(k, 262);
      assert.equal(await screen(), 'booth');
    }
    await frame(46);
    await reset();
    assert.equal(await screen(), 'checking');
  };
  return {
    page,
    type,
    errors,
    pad,
    padSet,
    book,
    screen,
    snap,
    frame,
    select,
    click,
    hold,
    shoot,
    reset,
    stage,
    four,
    set,
    ferry,
  };
}
