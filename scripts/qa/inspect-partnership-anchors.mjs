import { chromium } from 'playwright';
import server from './static-server.mjs';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4175/partnerships.html');
const content = await page.locator('main').evaluate((main) => [...main.querySelectorAll('h1,h2,h3,section,article,[data-service-interest]')].map((el) => ({ tag: el.tagName, id: el.id, cls: el.className, text: el.innerText.trim().replace(/\s+/g, ' ').slice(0, 180) })));
console.log(JSON.stringify(content, null, 2));
for (const route of ['developer-representation.html', 'development-marketing.html', 'luxury-brand-partnerships.html']) {
  await page.goto(new URL(route, 'http://127.0.0.1:4175/').href, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(100);
  console.log(JSON.stringify({ source: route, finalUrl: page.url(), fragmentTargetExists: await page.evaluate(() => !!document.getElementById(location.hash.slice(1))) }));
}
await browser.close();
await new Promise((resolve) => server.close(resolve));
