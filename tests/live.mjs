// A second playthrough using the ordinary browser clock. Watch the visible
// meter bands and green confirmation instead of counting simulation ticks.
// Run on a machine with time to render a frame inside a player's reaction window.
import { strict as assert } from 'node:assert';
import { launch } from './driver.mjs';
import { serve } from '../tools/serve.mjs';

const server = process.env.SITE ? null : await serve();
const url = (process.env.SITE || server.url) + 'play/';
const { browser, engine } = await launch(process.env.ENGINE);
try {
  for (const control of (process.env.INPUTS || 'keyboard touch').split(' ')) {
    const touch = control === 'touch';
    const page = await browser.newPage({
      viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      hasTouch: touch,
      deviceScaleFactor: touch ? 2 : 1,
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
    });
    await page.goto(url);
    page.setDefaultTimeout(9000);
    const pad = key => '[data-bit="' + { a: 1, s: 2, d: 4, Space: 8 }[key] + '"]';
    const wait = time => page.waitForTimeout(time);
    const action = id =>
      touch ? page.locator('[data-action="' + id + '"]').tap() : page.keyboard.press('Enter');
    const toggle = async (key, down) => {
      if (!touch) return page.keyboard[down ? 'down' : 'up'](key);
      const box = await page.locator(pad(key)).boundingBox();
      assert(box, 'Missing input ' + key);
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    };
    const hold = key => toggle(key, true);
    const letGo = key => toggle(key, false);
    const shutter = () => (touch ? hold('Space') : page.keyboard.press('Space', { delay: 75 }));
    const lamp = t =>
      page.waitForFunction(title => document.querySelector('#advice')?.textContent === title, t);
    const resetBend = key =>
      page.waitForFunction(css => document.querySelector(css + ' u').style.left === '0%', pad(key));
    const releaseInGreen = async (key, delay) => {
      for (let attempt = 0; attempt < 3; attempt++) {
        await page.waitForFunction(
          css => document.querySelector(css).classList.contains('ready'),
          pad(key)
        );
        await wait(attempt ? delay / 2 : delay);
        await letGo(key);
        // A high-refresh display can paint a released button before the
        // next physics tick. Wait for the catch or the spring's return.
        await page.waitForFunction(css => {
          const button = document.querySelector(css);
          return (
            !button.classList.contains('pressed') &&
            (button.classList.contains('caught') || button.querySelector('u').style.left === '0%')
          );
        }, pad(key));
        if (await page.locator(pad(key) + '.caught').count()) return;
        // Input delivery or a slow frame can overshoot the band. Recover
        // the same way a player would, without spending a frame of film.
        if (attempt < 2) {
          console.log(engine, control, 'releasing and trying again', key);
          await hold(key);
        }
      }
      assert.fail('Missed the green band three times on ' + key);
    };
    const shoot = async seat => {
      await lamp('Both ears visible');
      await wait(640);
      assert.equal(await page.locator('#advice').textContent(), 'Both ears visible');
      await shutter();
      if (seat === 'Approved') await page.locator('[data-card="checking"]').waitFor();
      else await page.getByRole('heading', { name: seat, exact: true }).waitFor();
      console.log(engine, control, '→', seat);
    };
    await page.locator('[data-action="start"]').waitFor();
    await action('start');
    await shutter();
    await page.locator('[data-card="reject"]').waitFor();
    await action('retry');
    await hold('a');
    await wait(1120);
    await hold('d');
    await shoot('Going up');
    await wait(660);
    await hold('s');
    await releaseInGreen('s', 145);
    await shoot('Slide forward');
    await hold('s');
    await releaseInGreen('a', 360);
    await shoot('Final clearance');
    await letGo('s');
    await wait(1730);
    // Deliberately miss the last bow. The player should be able to let
    // the spring unwind, re-seat the bend and keep the three good frames.
    await hold('a');
    await page.waitForFunction(() =>
      document.querySelector('#detail').textContent.startsWith('Past the band.')
    );
    await wait(260);
    await letGo('a');
    await resetBend('a');
    assert.equal(await page.locator('#strip').getAttribute('aria-label'), '3 of 4 photos, in progress');
    assert.equal(await page.locator(pad('a') + '.caught').count(), 0);
    console.log(engine, control, 'overshot the bow and kept all three photos');
    await hold('a');
    await releaseInGreen('a', 85);
    await wait(710);
    await hold('s');
    await releaseInGreen('s', 85);
    await shoot('Approved');
    if (!touch) await letGo('d');
    assert.equal(await page.locator('#strip').getAttribute('aria-label'), '4 of 4 photos, approved');
    assert.deepEqual(errors, []);
    console.log(engine, control, 'real-clock rejection, retry and four approved frames');
    await page.close();
  }
} finally {
  await browser.close();
  server?.close();
}
