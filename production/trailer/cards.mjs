// Typeset the social card, movie poster and last frame from the original
// illustration, using the same fonts and lettering as the station frontage.
import { serve } from '../../tools/serve.mjs';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const site = await serve(),
  browser = await chromium.launch();
await mkdir('.local/negative', { recursive: true });
try {
  for (const [width, height, file, caption] of [
    [1200, 630, 'public/media/cover.jpg', ''],
    [1920, 1080, 'public/media/poster.jpg', ''],
    [2560, 1440, '.local/negative/card.jpg', 'Play free in your browser'],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(site.url);
    await page.addStyleTag({
      content: `
      .hero{width:100vw;height:100vh;position:absolute;inset:0;aspect-ratio:auto}
      .headline{width:${height === 630 ? 37.4 : 33.8}vw;left:0}
      #title{font-size:${height === 630 ? 9.76 : 8.74}vw;margin:0}
      .keyart{left:auto;right:0;aspect-ratio:1672/941;width:auto;height:100vh}
      #coin,.cta,.headline p,.daylight,#shift{display:none}
      .billing{display:flex;align-items:center;justify-content:center;gap:1.3vw;color:#962818;margin-top:4.05vw;transform:rotate(-4deg)}
      .billing span{font:700 1.94vw/1 var(--label);text-transform:uppercase;letter-spacing:.055em}
      .billing i{font:700 1.13vw/1.2 var(--mono);letter-spacing:.17em;font-style:normal}
      .billing svg {width:4.1vw;height:4.1vw}
      .billing b{border:solid .23vw;border-radius:50%;display:grid;place-content:center;transform:rotate(-6deg);width:5.1vw;height:5.1vw}
    `,
    });
    await page.evaluate(async caption => {
      const hero = document.querySelector('.hero');
      document.body.replaceChildren(hero);
      if (caption) {
        const { icon } = await import('./icons.js');
        const billing = document.createElement('div');
        billing.className = 'billing';
        billing.innerHTML = '<b>' + icon('pad') + '</b><span>' + caption + '</span>';
        hero.querySelector('.headline').append(billing);
      }
      await document.fonts.ready;
      await document.querySelector('.keyart img').decode();
    }, caption);
    await page.screenshot({ path: file, type: 'jpeg', quality: 96 });
    await page.close();
  }
} finally {
  site.close();
  await browser.close();
}
