// Real-time cold start on a shared 512 KiB/s connection. Throttle before
// navigation so fonts, poster and page assets compete with the first frames.
import { strict as assert } from 'node:assert';
import { chromium } from 'playwright';
import { serve } from '../tools/serve.mjs';

const server = process.env.SITE ? null : await serve();
const root = process.env.SITE || server.url;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 90,
    downloadThroughput: 512 * 1024,
    uploadThroughput: 128 * 1024,
    connectionType: 'cellular4g',
  });
  const movies = new Set();
  page.on('request', req => {
    if (req.url().endsWith('.mp4')) movies.add(req.url());
  });
  await page.goto(root, { waitUntil: 'domcontentloaded' });
  const video = page.locator('#cinema video');
  const monitor = await video.evaluateHandle(v => {
    const data = { startMs: null, waiting: [], stalled: [], cues: [] };
    const track = v.textTracks[0];
    track.addEventListener('cuechange', () => {
      for (const cue of track.activeCues || [])
        if (!data.cues.includes(cue.startTime)) data.cues.push(cue.startTime);
    });
    let tapped;
    document.querySelector('[data-watch]').addEventListener(
      'click',
      () => {
        tapped = performance.now();
      },
      { capture: true }
    );
    v.addEventListener('playing', () => {
      data.startMs ??= Math.round(performance.now() - tapped);
    });
    for (const event of ['waiting', 'stalled'])
      v.addEventListener(event, () => {
        if (data.startMs !== null) data[event].push(v.currentTime);
      });
    return data;
  });
  await page.locator('[data-watch]').first().tap();
  await page.waitForFunction(
    () => {
      const v = document.querySelector('#cinema video');
      return v.ended || v.error;
    },
    null,
    { timeout: 85000 }
  );
  const stats = await monitor.jsonValue();
  const result = await video.evaluate(v => ({
    error: v.error?.message,
    played: Array.from({ length: v.played.length }, (_, i) => [v.played.start(i), v.played.end(i)]),
    muted: v.muted,
    volume: v.volume,
    audioBytes: v.webkitAudioDecodedByteCount,
    frames: v.getVideoPlaybackQuality().totalVideoFrames,
    dropped: v.getVideoPlaybackQuality().droppedVideoFrames,
    tracks: v.textTracks.length,
    mode: v.textTracks[0].mode,
  }));
  console.log('512 KiB/s, 90 ms latency', { ...stats, cues: stats.cues.length, ...result });
  assert.deepEqual([...movies], [root + 'media/trailer-720.mp4']);
  assert(!result.error);
  assert.equal(result.played.length, 1);
  assert(result.played[0][0] < 0.05 && result.played[0][1] >= 45.95);
  assert(stats.startMs !== null);
  assert.deepEqual(stats.waiting, []);
  assert.deepEqual(stats.stalled, []);
  assert(result.audioBytes > 0 && !result.muted && result.volume > 0);
  assert.equal(result.tracks, 1);
  assert.equal(result.mode, 'showing');
  assert.equal(stats.cues.length, 23);
  await page.locator('#cinema .close').tap();
} finally {
  await browser.close();
  server?.close();
}
