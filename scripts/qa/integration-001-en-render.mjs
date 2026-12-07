#!/usr/bin/env node
/* INTEGRATION-001: English source routes (the 209 localized routes + legal pages) at 1440 and 390 px:
 * HTTP 200, lang en-US, one language switcher, one main h1, no overflow, no JS errors, no local 404, no English notice.
 *   node scripts/qa/integration-001-en-render.mjs [out.json]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = process.argv[2] || path.join(root, 'artifacts/qa/INTEGRATION-001/en-render-qa.json');
const routes = [...fs.readdirSync(path.join(root, 'es')).filter((f) => f.endsWith('.html')), 'privacy-policy.html', 'terms-of-service.html'].sort();
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.vcf': 'text/vcard' };
const server = http.createServer((req, res) => {
  const t = path.resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`);
  fs.readFile(t, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.writeHead(200, { 'content-type': mime[path.extname(t)] ?? 'application/octet-stream' }).end(b); });
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const failures = []; let checks = 0;
const queue = routes.flatMap((r) => [1440, 390].map((w) => [r, w]));
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    const [route, width] = queue.shift();
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', (r) => (r.request().url().startsWith(origin) || r.request().url().startsWith('https://media.molinagroup.co/') ? r.continue() : r.abort()));
    const page = await ctx.newPage(); const errors = []; const missing = [];
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)));
    page.on('response', (r) => { if (r.url().startsWith(origin) && r.status() === 404) missing.push(r.url().slice(origin.length)); });
    let d = {}; let status = 0;
    try {
      status = (await page.goto(`${origin}/${route}`, { waitUntil: 'load', timeout: 20000 })).status();
      await page.waitForTimeout(150);
      d = await page.evaluate(() => ({ lang: document.documentElement.lang, switcher: document.querySelectorAll('.mol-language').length, h1: document.querySelectorAll('main h1').length,
        overflow: document.documentElement.scrollWidth - innerWidth, notice: Boolean(document.querySelector('.mol-language-notice')) }));
    } catch (e) { errors.push(e.message.slice(0, 120)); }
    await ctx.close(); checks++;
    const p = [];
    if (status !== 200) p.push(`HTTP ${status}`); if (d.lang !== 'en-US') p.push(`lang ${d.lang}`); if (d.switcher !== 1) p.push(`switchers ${d.switcher}`);
    if (d.h1 < 1) p.push('no main h1'); if (d.overflow > 1) p.push(`overflow ${d.overflow}`); if (d.notice) p.push('English notice');
    if (errors.length) p.push(`JS ${errors[0]}`); if (missing.length) p.push(`404 ${[...new Set(missing)].slice(0, 2).join(' ')}`);
    if (p.length) failures.push(`${route} ${width}: ${p.join('; ')}`);
  }
}));
await browser.close(); server.close();
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify({ routes: routes.length, checks, failures, result: failures.length ? 'FAIL' : 'PASS' }, null, 2)}\n`);
console.log(`EN routes=${routes.length} checks=${checks} failures=${failures.length} ${failures.length ? 'FAIL' : 'PASS'}`);
for (const f of failures.slice(0, 20)) console.log(`FAIL ${f}`);
process.exitCode = failures.length ? 1 : 0;
