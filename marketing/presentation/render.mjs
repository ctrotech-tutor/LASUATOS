// Renders the LASUATOS presentation deck from src/deck.html.
//   node render.mjs            -> out/slide-01.png … slide-NN.png and out/lasuatos-presentation.pdf
//   ONLY=3 node render.mjs     -> just slide 3 (for reviewing one edit)
// Needs the dependencies in package.json (npm install once). No system browser is used.
/* global document, window */
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { launch } from './browser.mjs';

const require = createRequire(import.meta.url);
const QRCode = require('qrcode');

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'out');
mkdirSync(out, { recursive: true });

const APP_URL = 'https://lasuatos.vercel.app';
const qr = await QRCode.toDataURL(APP_URL, { margin: 0, width: 600, errorCorrectionLevel: 'M', color: { dark: '#153B5BFF', light: '#FFFFFFFF' } });

const browser = await launch();
try {
  const probe = await browser.newPage();
  const deckUrl = pathToFileURL(join(here, 'src', 'deck.html'));
  deckUrl.searchParams.set('qr', qr);
  await probe.goto(deckUrl.href, { waitUntil: 'networkidle0' });
  await probe.evaluate(() => document.fonts.ready);
  const count = await probe.evaluate(() => window.__SLIDE_COUNT);

  // The whole deck as one PDF (print CSS: one slide per page, 1920x1080).
  await probe.pdf({
    path: join(out, 'lasuatos-presentation.pdf'),
    width: '1920px',
    height: '1080px',
    printBackground: true,
    pageRanges: `1-${count}`,
  });
  console.log('wrote', join(out, 'lasuatos-presentation.pdf'));
  await probe.close();

  // Each slide as a PNG, for slides apps and sharing.
  const only = process.env.ONLY === undefined ? null : Number(process.env.ONLY);
  for (let i = 0; i < count; i += 1) {
    if (only !== null && i !== only) continue;
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    const url = pathToFileURL(join(here, 'src', 'deck.html'));
    url.searchParams.set('qr', qr);
    url.searchParams.set('s', String(i));
    await page.goto(url.href, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => {
      const slide = document.querySelector('.slide.on');
      if (!slide) return false;
      const foot = slide.querySelector('.foot');
      if (foot && foot.getBoundingClientRect().bottom > slide.getBoundingClientRect().bottom - 40) return true;
      return slide.scrollHeight > slide.clientHeight + 1;
    });
    if (overflow) console.warn(`! slide ${i + 1}: content overflows the frame`);
    const file = join(out, `slide-${String(i + 1).padStart(2, '0')}.png`);
    await page.screenshot({ path: file, type: 'png' });
    console.log('wrote', file);
    await page.close();
  }
} finally {
  await browser.close();
}
