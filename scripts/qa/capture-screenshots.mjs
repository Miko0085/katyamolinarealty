import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import server from './static-server.mjs';
const base = 'http://127.0.0.1:4175/';
const routes = ['index.html', 'buy.html', 'yachts-for-sale.html', 'development-viceroy-residences.html', 'contact.html'];
const out = 'artifacts/qa/MOLINA-GLOBAL-AUDIT-001/screenshots';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const captured = [];
for (const route of routes) for (const width of [390, 1440]) {
  const imageResponses = [];
  const failedImages = [];
  const onResponse = (response) => { if (response.request().resourceType() === 'image') imageResponses.push({ url: response.url(), status: response.status() }); };
  const onFailed = (request) => { if (request.resourceType() === 'image') failedImages.push({ url: request.url(), error: request.failure()?.errorText }); };
  page.on('response', onResponse);
  page.on('requestfailed', onFailed);
  await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
  await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);
  const imageDecode = await page.evaluate(async () => {
    const images = [...document.images];
    for (const image of images) image.loading = 'eager';
    return Promise.all(images.map(async (image) => {
      try { await image.decode(); return { src: image.currentSrc || image.src, ok: true }; }
      catch { return { src: image.currentSrc || image.src, ok: false }; }
    }));
  });
  const file = path.join(out, `${route.replace(/\.html$/, '')}-${width}.png`);
  await page.screenshot({ path: file, fullPage: true });
  captured.push({ route, width, file, title: await page.title(), imageDecode, imageResponses, failedImages });
  page.off('response', onResponse);
  page.off('requestfailed', onFailed);
}
await browser.close();
await new Promise((resolve) => server.close(resolve));
fs.writeFileSync('artifacts/qa/MOLINA-GLOBAL-AUDIT-001/screenshots.json', `${JSON.stringify(captured, null, 2)}\n`);
console.log(JSON.stringify({ captured: captured.length, files: captured.map((x) => x.file) }, null, 2));
