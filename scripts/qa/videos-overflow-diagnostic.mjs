import { chromium } from 'playwright';
import server from './static-server.mjs';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://127.0.0.1:4175/videos.html', { waitUntil: 'domcontentloaded' });
await page.evaluate(() => { for (const img of document.images) img.loading = 'eager'; });
await page.waitForTimeout(1200);
const details = await page.evaluate(() => ({
  viewport: innerWidth,
  scrollWidth: document.documentElement.scrollWidth,
  mainWidth: document.querySelector('main').getBoundingClientRect().width,
  offenders: [...document.querySelectorAll('body *')].map((el) => ({ tag: el.tagName, id: el.id, cls: typeof el.className === 'string' ? el.className : '', text: el.innerText?.trim().slice(0, 70), right: el.getBoundingClientRect().right, width: el.getBoundingClientRect().width, left: el.getBoundingClientRect().left, scrollWidth: el.scrollWidth }))
    .filter((el) => el.right > innerWidth + 2 || el.left < -2 || el.scrollWidth > el.width + 4)
    .sort((a, b) => b.right - a.right).slice(0, 25),
  imageFailures: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.currentSrc || i.src),
}));
console.log(JSON.stringify(details, null, 2));
await browser.close();
await new Promise((resolve) => server.close(resolve));
