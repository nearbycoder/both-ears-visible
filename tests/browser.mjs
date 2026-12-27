import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { serve } from '../tools/serve.mjs';
import { controlled, launch, dir } from './driver.mjs';

const server = process.env.SITE ? null : await serve();
const url = process.env.SITE || server.url;
const { browser, engine } = await launch(process.env.ENGINE);
const sizes = { keyboard: [1440, 900], mouse: [1100, 690], pad: [1280, 720], touch: [390, 844] };
const tests = (process.env.INPUTS || 'keyboard mouse touch pad').split(' ');
const logs = [];
const report = (name, test, ok = true) => {
  const line = [engine, name, test, ok].join('  ');
  logs.push(line);
  console.log(line);
};

async function save(item, action = 'save', afterClick) {
  const event = item.page.waitForEvent('download', { timeout: 15000 });
  await item.click('[data-action="' + action + '"]');
  await afterClick?.();
  const download = await event;
  const output = dir + '/' + item.type + '-' + download.suggestedFilename();
  await download.saveAs(output);
  const buffer = await readFile(output);
  assert.equal(buffer.toString('ascii', 1, 4), 'PNG');
  assert.equal(buffer.readUInt32BE(16), action === 'save' ? 900 : 1536);
  assert.equal(buffer.readUInt32BE(20), action === 'save' ? 3456 : 1280);
  report(item.type, 'export ' + download.suggestedFilename());
}

try {
  for (const type of tests) {
    const [width, height] = sizes[type];
    const s = await controlled(browser, url, type, {
      viewport: { width, height },
      dpr: type === 'touch' ? 2 : 1,
    });
    const { page, select, frame, snap, screen, book, reset } = s;
    await page.waitForTimeout(380);
    assert.equal(await screen(), 'welcome');
    await select();
    assert.equal(await screen(), 'booth');
    await frame(118);
    if (type === 'keyboard') {
      await page.keyboard.press('m');
      assert.equal((await book()).options.mute, true);
      await page.keyboard.press('m');
      await page.keyboard.press('h');
      assert.equal(await screen(), 'help');
      await page.keyboard.press('Escape');
      assert.equal(await screen(), 'booth');
      await s.four(true, 'kb');
      const fail = (await book()).prints[0].shots;
      assert.deepEqual(
        fail.map(v => v.fault),
        [0, 0, 0, 5]
      );
      report(type, 'three perfect then tile');
      await snap('three-and-tile', 670);
      await save(s);
    } else {
      await s.shoot(0);
      await frame(60);
      await reset();
      assert.equal(await screen(), 'reject');
      assert.equal((await book()).prints[0].shots[0].fault, 1);
    }
    await page.waitForTimeout(310);
    await select();
    assert.equal(await screen(), 'booth');
    report(type, 'reject & retry');
    await s.four(false, type === 'touch' ? 'small' : '');
    const b = await book();
    assert.equal(b.wins, 1);
    assert.equal(b.progress, null);
    assert.deepEqual(
      b.prints[0].shots.map(s => s.fault),
      [0, 0, 0, 0]
    );
    await snap(type + '-win', 1280);
    if (type === 'mouse') await save(s);
    // Withhold the family photograph until a thumb has actually tapped Save.
    // A late response must neither move the button nor drop the download.
    const photo = Promise.withResolvers();
    if (type === 'touch')
      await page.route('**/art/home.webp', async route => {
        await photo.promise;
        await route.continue();
      });
    await select('memory');
    assert.equal(await screen(), 'memory');
    if (type === 'keyboard' || type === 'touch') await snap(type + '-memory');
    await page.waitForTimeout(290);
    await select('landing');
    assert.equal(await screen(), 'landing');
    await page.waitForTimeout(320);
    await select('together');
    assert.equal(await screen(), 'arrival');
    if (type === 'touch') {
      await page
        .locator('#paper .card')
        .evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)).then(() => true));
      const target = page.locator('[data-action="download-family"]');
      const before = await target.boundingBox();
      assert.equal(await page.locator('#home-photo').evaluate(img => img.complete), false);
      await save(s, 'download-family', async () => {
        assert.equal(await target.getAttribute('aria-busy'), 'true');
        photo.resolve();
      });
      const after = await target.boundingBox();
      assert(Math.abs(after.y - before.y) < 1, 'photo changed the Save button position');
      report(type, 'late photograph held the Save button steady');
    }
    await snap(type + '-arrival');
    if (type === 'pad') {
      await s.pad(13);
      await select();
    } else if (type === 'keyboard') {
      await page.keyboard.press('Tab');
      await select();
    } else await select('finish');
    assert.equal(await screen(), 'finish');
    report(type, 'four frames, story and reunion');
    await page.waitForTimeout(300);
    await select('choose-ferry');
    assert.equal(await screen(), 'booth');
    await frame(60);
    assert.equal((await book()).progress.entry.mode, 1);
    if (type === 'touch') {
      await page.setViewportSize({ width: 844, height: 390 });
      await page.waitForTimeout(200);
      await frame(90);
      await snap('ferry-wide');
      await page.setViewportSize({ width: 320, height: 568 });
      await page.waitForTimeout(200);
      await frame(120);
      await snap('ferry-tiny');
    }
    await s.ferry();
    assert.equal((await book()).ferry, 1);
    assert.equal((await book()).prints[0].mode, 1);
    await page.waitForTimeout(300);
    await select('finish');
    assert.equal(await screen(), 'finish');
    report(type, 'full ferry win using the wave lamp');
    await page.waitForTimeout(300);
    await select('choose-ferry');
    await frame(70);
    if (type === 'keyboard') {
      await page.keyboard.press('Escape');
      assert.equal(await screen(), 'menu');
      await frame(800);
      await page.reload();
      await page.locator('[data-action="continue"]').waitFor({ state: 'attached' });
      await select();
      await frame(2);
      assert.equal((await book()).progress.entry.mode, 1);
      report(type, 'resume ferry after reload');
      await page.keyboard.press('g');
      assert.equal(await screen(), 'album');
      await snap('album');
    }
    if (type === 'pad') {
      await s.pad(9);
      assert.equal(await screen(), 'menu');
      await s.pad(13);
      await select();
      assert.equal(await screen(), 'help');
      await s.pad(1);
      await s.pad(1);
      assert.equal(await screen(), 'booth');
      await s.pad(8);
      assert.equal(await screen(), 'album');
      await select();
      assert.equal(await screen(), 'single');
      await s.pad(15);
      await s.pad(1);
      await s.pad(12);
      await s.pad(12);
      await select();
      assert.equal(await screen(), 'postcard');
      await s.pad(1);
      await s.pad(1);
      report(type, 'standard Gamepad API menu and album');
    }
    assert.deepEqual(s.errors, []);
    await page.close();
  }
  if (tests.includes('mouse')) {
    const s = await controlled(browser, url, 'mouse', {
      blocked: true,
      reduced: true,
      viewport: { width: 820, height: 500 },
    });
    await s.page.waitForTimeout(340);
    await s.select();
    assert.equal(await s.page.locator('body').getAttribute('data-motion'), 'less');
    await s.four();
    await s.snap('storage-blocked');
    report('mouse', 'storage denied, reduced motion, full win');
    assert.deepEqual(s.errors, []);
    await s.page.close();
  }
  console.log(logs.length + ' checks complete');
} finally {
  await browser.close();
  server?.close();
}
