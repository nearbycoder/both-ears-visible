// Real browser clocks, a new context per run, a second origin for embedding.
// SITE can be the public base URL including its trailing slash.
import { mkdir, readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { createServer } from 'node:http';
import { serve } from '../tools/serve.mjs';
import { launch, dir } from './driver.mjs';

const server = process.env.SITE ? null : await serve();
const root = process.env.SITE || server.url;
const { browser, engine } = await launch(process.env.ENGINE);
const remote = createServer((_req, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.end(
    '<!doctype html><iframe width="1180" height="720" allow="gamepad;autoplay" src="' +
      root +
      'play/"></iframe>'
  );
});
await new Promise(resolve => remote.listen(0, '127.0.0.1', resolve));
await mkdir(dir, { recursive: true });
const checks = [];
const note = message => {
  checks.push(message);
  console.log(engine, message);
};

async function denied(context) {
  await context.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    })
  );
}
async function media(page) {
  const box = page.locator('#cinema'),
    v = box.locator('video');
  await box.waitFor();
  await page.waitForFunction(() => document.querySelector('#cinema video').currentTime > 0.24);
  await page.waitForFunction(() => document.querySelector('#cinema track').readyState === 2);
  const info = await v.evaluate(v => ({
    width: v.videoWidth,
    height: v.videoHeight,
    length: v.duration,
    captions: v.textTracks[0].cues.length,
  }));
  assert.equal(info.width, 1920);
  assert.equal(info.height, 1080);
  assert(Math.abs(info.length - 46) < 0.1);
  assert.equal(info.captions, 23);
  await v.evaluate(video => {
    video.pause();
    video.textTracks[0].mode = 'showing';
    video.currentTime = 32.72;
  });
  await page.waitForFunction(() => {
    const video = document.querySelector('#cinema video');
    return !video.seeking && video.textTracks[0].activeCues?.[0]?.text === 'Oh, Bev.';
  });
  await page.screenshot({ path: dir + '/trailer-' + page.viewportSize().width + '.jpg' });
  await box.locator('.close').click();
  await box.waitFor({ state: 'hidden' });
  assert(await v.evaluate(v => v.paused));
}
async function onScreen(p) {
  return p.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    cta: document.getElementById('play').getBoundingClientRect().bottom,
  }));
}

try {
  for (const touch of [false, true]) {
    const [width, height] = touch ? [390, 844] : [1440, 900];
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      deviceScaleFactor: touch ? 2 : 1,
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(20000);
    if (touch) await denied(page.context());
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => {
      if (r.status() >= 400) errors.push(r.url() + ' ' + r.status());
    });
    const click = selector => page.locator(selector).first()[touch ? 'tap' : 'click']();
    await page.goto(root, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const top = await onScreen(page);
    assert(top.width <= width);
    assert(top.cta < height);
    await page.screenshot({ path: dir + '/front-' + width + '.jpg', quality: 94 });
    if (!touch) {
      await page.locator('#coin').focus();
      await page.keyboard.press('Enter');
    } else await click('#coin');
    assert.equal(await page.locator('#coin').getAttribute('aria-pressed'), 'true');
    await page.waitForFunction(
      () => getComputedStyle(document.querySelector('.daylight')).opacity > 0.9
    );
    await page.screenshot({ path: dir + '/sunrise-' + width + '.jpg' });
    await click('#coin');
    assert.equal(await page.locator('#shift').textContent(), '');
    await click('[data-watch]');
    await media(page);
    note(width + ' trailer plays and seeks, timed captions and sunrise work');
    await click('#expand');
    for (let j = 2; j <= 5; j++) {
      if (touch) await click('#viewer [data-step="1"]');
      else await page.keyboard.press('ArrowRight');
      await page.locator('#large').evaluate(img => img.decode());
      assert.equal(await page.locator('#large').evaluate(img => img.naturalWidth), 1600);
      assert((await page.locator('#large').getAttribute('src')).includes('gameplay-' + j));
    }
    if (touch) await click('#viewer .close');
    else await page.keyboard.press('Escape');
    await click('#ticket');
    await page.locator('#strip img').evaluate(img => img.decode());
    assert.equal(await page.locator('#strip img').evaluate(img => img.naturalWidth), 900);
    await click('#strip .close');
    note(width + ' gallery and full-resolution strip');
    await click('[data-mode="pad"]');
    assert.equal(await page.locator('[data-bit="1"] kbd').textContent(), 'LB');
    await click(touch ? '[data-mode="touch"]' : '[data-mode="keyboard"]');
    await page.locator('#practice').scrollIntoViewIfNeeded();
    if (touch) {
      await click('[data-bit="1"]');
      await click('[data-bit="4"]');
    } else {
      await page.keyboard.down('a');
      await page.keyboard.down('d');
    }
    await page.waitForFunction(() => document.getElementById('try').textContent.includes('green.'));
    if (touch) await click('[data-bit="8"]');
    else await page.keyboard.press('Space');
    await page.waitForFunction(() =>
      document.getElementById('try').textContent.includes('Both ears visible!')
    );
    if (!touch) {
      await page.keyboard.up('a');
      await page.keyboard.up('d');
    }
    note(width + ' Blood-powered practice shutter');
    let heard = false;
    page.on('response', res => {
      if (res.url().endsWith('/ceiling.mp3') && res.ok()) heard = true;
    });
    await click('#listen');
    await page.waitForFunction(
      () => document.getElementById('listen-label').textContent === 'Stop voice'
    );
    assert(heard);
    await click('#listen');
    await click('#officer');
    assert((await page.locator('.words').textContent()).includes('door'));
    await page.locator('#listen').click();
    if (touch) {
      for (const [w, h] of [
        [320, 568],
        [844, 390],
        [768, 1024],
        [1024, 768],
      ]) {
        await page.setViewportSize({ width: w, height: h });
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(180);
        const dims = await onScreen(page);
        assert(dims.width <= w, w + ' horizontal overflow');
        assert(dims.cta < h, w + ' primary button below window');
        await page.screenshot({ path: dir + '/front-' + w + '.jpg' });
      }
    }
    await click('#play');
    await page.locator('[data-action=start]').waitFor();
    assert.equal(page.url(), root + 'play/');
    assert.deepEqual(errors, []);
    note(width + ' actual voice playback, responsive layout and play route');
    await page.close();
  }
  const p = await browser.newPage({ viewport: { width: 1230, height: 770 }, reducedMotion: 'reduce' });
  await denied(p.context());
  const embeds = [];
  p.on('response', r => {
    if (r.url().endsWith('booth.wasm')) embeds.push(r);
  });
  const portal = 'http://127.0.0.1:' + remote.address().port + '/test.html';
  await p.goto(portal);
  const remoteGame = p.frameLocator('iframe');
  await remoteGame.locator('[data-action="start"]').click();
  await p.keyboard.down('a');
  await p.keyboard.down('d');
  await remoteGame.locator('#tip[data-signal="ready"]').waitFor();
  await p.keyboard.press('Space');
  await remoteGame.getByRole('heading', { name: 'Going up' }).waitFor({ timeout: 7000 });
  await p.keyboard.up('a');
  await p.keyboard.up('d');
  assert.equal(p.url(), portal);
  assert.equal(embeds.length, 1);
  const wasm = await embeds[0].body();
  assert.deepEqual(wasm, await readFile('public/play/booth.wasm'));
  await p.screenshot({ path: dir + '/embedded.jpg' });
  note(
    'real-time cross-origin frame plays first shot with storage blocked and the compiled Blood binary'
  );
  const check = await p.evaluate(async url => {
    const request = async (path, headers = {}) => {
      const r = await fetch(url + path, { mode: 'cors', headers });
      const bytes = await r.arrayBuffer();
      return [r.status, r.headers.get('content-type'), bytes.byteLength];
    };
    return Promise.all([
      request('media/trailer.mp4', { Range: 'bytes=0-1023' }),
      request('media/trailer.vtt'),
      request('sound/mabel/ceiling.mp3'),
    ]);
  }, root);
  assert.deepEqual(check[0], [206, 'video/mp4', 1024]);
  assert.equal(check[1][0], 200);
  assert.match(check[1][1], /^text\/vtt/i);
  assert.equal(check[2][0], 200);
  assert.match(check[2][1], /^audio\/(mpeg|mp3)(?:;|$)/i);
  assert.equal(check[2][2], (await readFile('public/sound/mabel/ceiling.mp3')).length);
  note('cross-origin MP4 byte range, VTT and Mabel sample');
  console.log(checks.length + ' site checks complete');
} finally {
  await browser.close();
  server?.close();
  remote.close();
}
