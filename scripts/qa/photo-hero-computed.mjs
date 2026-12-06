import fs from 'node:fs';
import { chromium } from 'playwright';
import server from './static-server.mjs';
const base = 'http://127.0.0.1:4175/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const routes = fs.readdirSync('.').filter((name) => name.endsWith('.html') && (fs.readFileSync(name, 'utf8').includes('photo-hero') || fs.readFileSync(name, 'utf8').includes('hero-message')));
const results = [];
for (const route of routes) {
  if (/http-equiv=["']?refresh/i.test(fs.readFileSync(route, 'utf8'))) continue;
  await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
  const buttons = [];
  const ctas = page.locator('.photo-hero .btn,.hero-message .btn');
  for (let index = 0; index < await ctas.count(); index++) {
    const cta = ctas.nth(index);
    const style = async () => cta.evaluate((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { text: el.textContent.trim(), background: s.backgroundColor, color: s.color, borderColor: s.borderColor, borderStyle: s.borderStyle, radius: s.borderRadius, width: r.width, height: r.height };
    });
    const normal = await style();
    await cta.hover();
    const hover = await style();
    await page.keyboard.press('Tab');
    await cta.focus();
    const focusVisible = await cta.evaluate((el) => el.matches(':focus-visible'));
    const focus = await style();
    buttons.push({ normal, hover, focus, focusVisible });
  }
  results.push({ route, buttons });
}
await browser.close();
await new Promise((resolve) => server.close(resolve));
const invalid = results.flatMap((r) => r.buttons.filter(({ normal, hover, focus, focusVisible }) => !focusVisible || [normal, hover, focus].some((b) => b.background === 'rgba(0, 0, 0, 0)' || b.color !== 'rgb(65, 5, 242)' || parseFloat(b.radius) < 100) || [hover, focus].some((b) => normal.width !== b.width || normal.height !== b.height || normal.radius !== b.radius)).map((b) => ({ route: r.route, ...b })));
fs.writeFileSync('artifacts/qa/MOLINA-GLOBAL-AUDIT-001/photo-hero-computed.json', `${JSON.stringify({ checkedRoutes: results.length, invalid, results }, null, 2)}\n`);
console.log(JSON.stringify({ checkedRoutes: results.length, buttons: results.reduce((n, r) => n + r.buttons.length, 0), invalid }, null, 2));
