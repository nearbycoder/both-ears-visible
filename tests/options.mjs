// Traverse the menus with Tab, arrows, Enter and Esc, including a page
// reload while the shutter is physically part-way through its sweep.
import { strict as assert } from 'node:assert';
import { serve } from '../tools/serve.mjs';
import { controlled, launch } from './driver.mjs';
import { poses } from './replay.mjs';

const host = process.env.SITE ? null : await serve();
const root = process.env.SITE || host.url;
const { browser, engine } = await launch(process.env.ENGINE);
try {
  const s = await controlled(browser, root, 'keyboard', { viewport: { width: 980, height: 630 } });
  const { page, select, book, screen, frame } = s;
  const press = key => page.keyboard.press(key);
  async function focus(query) {
    for (let i = 0; i < 32; i++) {
      const ready = await page.evaluate(q => document.activeElement.matches(q), query);
      if (ready) return;
      await press('Tab');
    }
    assert.fail('Keyboard cannot reach ' + query);
  }
  async function action(id) {
    await focus('[data-action="' + id + '"]');
    await select();
  }
  async function reload() {
    await page.reload();
    await page.locator('[data-card="welcome"]').waitFor({ state: 'attached' });
  }
  await action('settings');
  for (const name of ['music', 'effects', 'voice']) {
    await focus('[data-setting="' + name + '"]');
    await press('ArrowLeft');
  }
  for (const name of ['mute', 'captions', 'motion', 'sticky', 'gentle']) {
    await focus('[data-setting="' + name + '"]');
    await select();
  }
  const settings = (await book()).options;
  assert.deepEqual(settings, {
    mute: true,
    captions: false,
    motion: false,
    sticky: true,
    gentle: true,
    music: 55,
    effects: 75,
    voice: 90,
  });
  await press('Escape');
  await reload();
  assert.deepEqual((await book()).options, settings);
  console.log(engine, 'keyboard navigation, three levels and five switches persist');
  await action('modes');
  await action('choose-bust');
  await frame(34);
  await press('Space');
  await frame(313);
  assert.equal(await screen(), 'reject');
  let b = await book();
  assert.equal(b.firsts, 0);
  assert.equal(b.losses, 1);
  assert.equal(b.prints[0].challenge, true);
  assert.equal(b.prints[0].shots.length, 1);
  assert(await page.locator('.quote').isHidden());
  await select();
  assert.equal(await screen(), 'booth');
  assert.equal((await book()).serial, 2);
  console.log(engine, 'first-strip failure, rejected evidence and new challenge');
  let held = 0;
  for (const [n, recipe] of poses.entries()) {
    for (const [keys, ticks] of recipe) {
      for (const [bit, key] of [
        [1, 'a'],
        [2, 's'],
        [4, 'd'],
      ])
        if ((held ^ keys) & bit) await press(key);
      held = keys;
      await frame(Math.round(ticks / 0.66));
    }
    assert.equal(await page.locator('#tip').getAttribute('data-signal'), 'ready', 'seat ' + (n + 1));
    await press('Space');
    if (n === 0) {
      await frame(228);
      await press('Escape');
      assert.equal(await screen(), 'menu');
      const p = (await book()).progress;
      assert(p.start && p.mid && !p.bad);
      await frame(600);
      assert.deepEqual((await book()).progress, p);
      await reload();
      await select();
      await frame(80);
      assert.equal((await book()).progress.entry.shots.length, 1);
      await press('Escape');
      await action('retake');
      assert.equal(await screen(), 'confirm');
      await select();
      assert.equal(await screen(), 'menu');
      await press('Escape');
      assert.equal((await book()).progress.entry.shots.length, 1);
      console.log(engine, 'resume a half-developed photo and decline a retake');
    } else await frame(n === 3 ? 316 : 266);
  }
  b = await book();
  assert.equal(await screen(), 'checking');
  assert.equal(b.wins, 1);
  assert.equal(b.firsts, 1);
  assert.equal(b.prints[0].challenge, true);
  assert.equal(b.prints[0].shots.length, 4);
  assert.equal(b.progress, null);
  await reload();
  await select();
  assert.equal(await screen(), 'memory');
  await select();
  assert.equal(await screen(), 'landing');
  await select();
  assert.equal(await screen(), 'arrival');
  assert((await book()).reunion);
  await action('finish');
  assert.equal(await screen(), 'finish');
  await action('choose-ferry');
  assert.equal((await book()).progress.entry.mode, 1);
  assert.deepEqual(s.errors, []);
  console.log(engine, 'tap mode and wider catches win, reload before reunion, unlock ferry');
} finally {
  await browser.close();
  host?.close();
}
