#!/usr/bin/env node
/* L10N-001 final browser QA (local, Playwright API, no GitHub Actions).
 * All generated ES/RU pages at 1440 and 390 px: HTTP 200, runtime lang, noindex, <main><h1>, stylesheets loaded,
 * no horizontal overflow, no JavaScript errors, no "content still in English" notice.
 * Language switcher round trips EN -> ES -> RU -> EN on one route per group.
 *   node scripts/qa-l10n-browser.mjs [out.json]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || path.join(root, 'artifacts/qa/L10N-001-D/final-browser-qa.json');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.vcf': 'text/vcard' };
const pages = ['es', 'ru'].flatMap((loc) => fs.readdirSync(path.join(root, loc)).filter((f) => f.endsWith('.html')).sort().map((f) => `${loc}/${f}`));
const LANG = { es: 'es-419', ru: 'ru-RU', en: 'en-US' };
const server = http.createServer((req, res) => {
  const target = path.resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`);
  if (!target.startsWith(root)) { res.writeHead(403).end(); return; }
  fs.readFile(target, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.writeHead(200, { 'content-type': mime[path.extname(target)] ?? 'application/octet-stream' }).end(b); });
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const failures = []; const rows = [];

async function check(rel, width) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort()));
  const page = await ctx.newPage(); const errors = []; const local404 = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  page.on('response', (r) => { if (r.url().startsWith(origin) && r.status() === 404) local404.push(r.url().slice(origin.length)); });
  let status = 0; let d = {};
  try {
    const resp = await page.goto(`${origin}/${rel}`, { waitUntil: 'load', timeout: 20000 });
    status = resp.status();
    await page.waitForTimeout(150);
    d = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      robots: document.querySelector('meta[name="robots"]')?.content ?? '',
      h1: Boolean(document.querySelector('main h1')),
      overflow: document.documentElement.scrollWidth - innerWidth,
      styles: [...document.querySelectorAll('link[rel="stylesheet"]')].every((l) => Boolean(l.sheet)),
      englishNotice: Boolean(document.querySelector('.mol-language-notice')),
      title: document.title,
    }));
  } catch (e) { errors.push(`navigation: ${e.message.slice(0, 120)}`); }
  await ctx.close();
  const loc = rel.slice(0, 2);
  const problems = [];
  if (status !== 200) problems.push(`HTTP ${status}`);
  if (d.lang !== LANG[loc]) problems.push(`lang ${d.lang}`);
  if (!d.robots?.includes('noindex')) problems.push('noindex missing');
  if (!d.h1) problems.push('no main h1');
  if (d.overflow > 1) problems.push(`overflow ${d.overflow}px`);
  if (!d.styles) problems.push('stylesheet not loaded');
  if (d.englishNotice) problems.push('"content still in English" notice shown');
  if (errors.length) problems.push(`JS errors: ${errors.join(' | ')}`);
  if (local404.length) problems.push(`local 404: ${[...new Set(local404)].slice(0, 3).join(' ')}`);
  rows.push({ page: rel, width, status, ...d, errors: errors.length, local404: local404.length, pass: !problems.length });
  if (problems.length) failures.push(`${rel} ${width}px: ${problems.join('; ')}`);
}

const queue = pages.flatMap((p) => [1440, 390].map((w) => [p, w]));
const workers = Array.from({ length: 6 }, async () => { while (queue.length) { const [p, w] = queue.shift(); await check(p, w); } });
await Promise.all(workers);

// Language switcher round trips: one route per group (B, C, D1, D2, D3, D4).
const switchRoutes = ['index.html', 'developments.html', 'journal-miami-buyers-guide.html', 'agents.html',
  'video-619-brickell-the-ultimate-nobu-lifestyle-in-miami.html', 'videos.html'];
const switchRows = [];
for (const route of switchRoutes) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(origin) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  const steps = [];
  try {
    await page.goto(`${origin}/${route}`, { waitUntil: 'load' });
    for (const [code, expectPath] of [['es', `/es/${route}`], ['ru', `/ru/${route}`], ['en', `/${route}`]]) {
      await page.click('details.mol-language > summary');
      await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click(`details.mol-language button[lang^="${code}"]`)]);
      const now = await page.evaluate(() => ({ path: location.pathname, search: location.search, lang: document.documentElement.lang }));
      const ok = now.path === expectPath && !now.search.includes('lang=') && now.lang === LANG[code];
      steps.push({ to: code, ...now, pass: ok });
      if (!ok) failures.push(`switcher ${route} -> ${code}: ${JSON.stringify(now)}`);
    }
  } catch (e) { failures.push(`switcher ${route}: ${e.message.slice(0, 160)}`); }
  switchRows.push({ route, steps });
  await ctx.close();
}
await browser.close(); server.close();
const result = { task: 'L10N-001 final browser QA', checkedAt: new Date().toISOString(), localePages: pages.length, viewportChecks: rows.length,
  passed: rows.filter((r) => r.pass).length, switcher: switchRows, failures, result: failures.length ? 'FAIL' : 'PASS' };
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
console.log(`localePages=${pages.length} viewportChecks=${rows.length} passed=${result.passed} switcherRoutes=${switchRows.length} failures=${failures.length} ${result.result}`);
for (const f of failures.slice(0, 30)) console.log(`FAIL ${f}`);
process.exitCode = failures.length ? 1 : 0;
