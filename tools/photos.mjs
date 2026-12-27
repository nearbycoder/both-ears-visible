// Press kit. Take full-viewport photos with the same player controls as the
// browser suite. The PNG is the game's real export, including its blank stock.
import { mkdir } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { launch, controlled } from '../tests/driver.mjs';
import { serve } from './serve.mjs';

const site = await serve(),
  { browser } = await launch();
await mkdir('public/media', { recursive: true });
try {
  const s = await controlled(browser, site.url, 'keyboard', { viewport: { width: 1600, height: 1000 } });
  const { page, select, frame, stage, hold, shoot, screen } = s;
  const snap = async (name, wait = 420) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: 'public/media/' + name + '.jpg', quality: 94 });
    console.log('Developed', name);
  };
  await select();
  await frame(190);
  await hold(1, 166);
  await snap('gameplay-2', 1100);
  await hold(5, 155);
  await shoot(5);
  await stage(1);
  await shoot(5);
  await stage(2);
  await hold(14, 22);
  await hold(6, 97);
  await snap('gameplay-1');
  await hold(6, 210);
  await snap('gameplay-3', 760);
  await stage(3);
  await hold(12, 10);
  await hold(4, 130);
  await hold(5, 25);
  await hold(4, 180);
  await s.reset();
  assert.equal(await screen(), 'reject');
  assert.equal((await s.book()).prints[0].shots.at(-1).fault, 5);
  await snap('gameplay-4', 790);
  const save = page.waitForEvent('download');
  await s.click('[data-action="save"]');
  await (await save).saveAs('public/media/three-and-a-tile.png');
  await select();
  await s.four();
  for (const next of ['memory', 'landing', 'together', 'finish', 'choose-ferry']) {
    await page.waitForTimeout(340);
    await s.click('[data-action="' + next + '"]');
  }
  await frame(166);
  await stage(0, true);
  for (let i = 0; i < 48 && (await page.locator('#advice').textContent()) !== 'Between waves'; i++)
    await frame(6);
  await frame(14);
  await snap('gameplay-5', 780);
  assert.deepEqual(s.errors, []);
} finally {
  await browser.close();
  site.close();
}
