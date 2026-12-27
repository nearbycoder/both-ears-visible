// Perform two real strips. Input is scheduled at the 24 fps camera cadence
// (five Blood ticks per frame). For the recovery montage only, skip the
// uneventful time between shots. The browser still plays every intervening tick.
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { launch, controlled } from '../../tests/driver.mjs';
import { serve } from '../../tools/serve.mjs';

const root = '.local/negative';
const fps = 24;
const frameName = n => root + '/' + String(n).padStart(4, '0') + '.jpg';
const site = await serve();
const { browser } = await launch();
await mkdir(root, { recursive: true });
const sample = process.env.SAMPLE ? new Set(process.env.SAMPLE.split(',').map(Number)) : null;
try {
  const s = await controlled(browser, site.url, 'keyboard', {
    viewport: { width: 1280, height: 720 },
    dpr: 2,
  });
  const { page } = s;
  await page.waitForTimeout(350);
  // Hide voice subtitles using the actual settings. The edited film has its
  // own narration, sound mix and timed text track.
  await s.click('[data-action="settings"]');
  await page.waitForTimeout(320);
  await s.click('[data-setting="captions"]');
  await s.click('[data-setting="mute"]');
  await s.click('[data-action="back"]');
  await page.waitForTimeout(350);
  assert.equal((await s.book()).options.captions, false);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(img => img.decode()));
    // Synchronise CSS transitions and camera ticks even if the computer
    // needs longer than a frame to write a high quality still.
    const born = new WeakMap();
    window.slate = async () => {
      const now = performance.now();
      for (const item of document.getAnimations()) {
        if (!born.has(item)) {
          born.set(item, now);
          item.pause();
        }
        const end = item.effect.getComputedTiming().endTime;
        item.currentTime = Math.min(end, now - born.get(item));
      }
      await Promise.all([...document.images].filter(img => !img.complete).map(img => img.decode()));
    };
  });
  let frame = 0;
  const take = async (n, mask) => {
    if (mask !== undefined) await s.set(mask);
    for (let i = 0; i < n; i++) {
      await s.frame(5);
      await page.evaluate(() => window.slate());
      if (!sample || sample.has(frame)) {
        await page.screenshot({ path: frameName(frame), type: 'jpeg', quality: 97 });
      }
      if (frame % 120 === 0) console.log('Film second', frame / fps, await s.screen());
      frame++;
    }
  };
  await take(54); // the boarding pass
  await s.select();
  const edits = [
    [54, 0],
    [108, 1],
    [193, 5],
    [224, 13],
    [235, 5],
    [297, 7],
    [308, 5],
    [334, 13],
    [345, 5],
    [433, 7],
    [459, 6],
    [480, 14],
    [492, 6],
    [585, 4],
    [609, 5],
    [613, 4],
    [634, 6],
    [641, 4],
    [704, 12],
    [717, 4],
    [743, 5],
    [748, 4],
    [780, 0],
  ];
  for (let i = 0; i < edits.length; i++) {
    const [at, mask] = edits[i],
      end = edits[i + 1]?.[0] ?? 824;
    assert.equal(frame, at);
    await take(end - at, mask);
  }
  assert.equal(await s.screen(), 'reject');
  let rolls = (await s.book()).prints;
  assert.deepEqual(
    rolls[0].shots.map(p => p.fault),
    [0, 0, 0, 5]
  );
  console.log(
    'First strip',
    rolls[0].shots.map(p => [p.fault, p.quality])
  );
  await s.reset();
  await s.select();
  await take(24, 5);
  for (const n of [0, 1, 2, 3]) {
    if (n) await s.stage(n);
    else await s.hold(5, 125);
    const key = [5, 5, 6, 4][n];
    await s.hold(key | 8, 10);
    await s.hold(key, 214);
    await take(24);
  }
  await s.reset();
  assert.equal(await s.screen(), 'checking');
  await take(40);
  await s.select();
  assert.equal(await s.screen(), 'memory');
  await take(30);
  rolls = (await s.book()).prints;
  assert.deepEqual(
    rolls[0].shots.map(p => p.fault),
    [0, 0, 0, 0]
  );
  assert.equal(frame, 1014);
  assert.deepEqual(s.errors, []);
  console.log(
    'Second strip',
    rolls[0].shots.map(p => [p.fault, p.quality])
  );
  await writeFile(root + '/verdicts.json', JSON.stringify(rolls, null, 2));
} finally {
  await browser.close();
  site.close();
}
