// Targeted browser QA for the existing development catalogue (20 project routes + catalogue) at 1440 and 390.
// Usage: node scripts/qa/test-existing-catalogue.mjs <out.json>
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve('.');
const OUT = process.argv[2] || 'artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/existing-catalogue/browser-qa.json';
const projects = JSON.parse(fs.readFileSync('data/new-development-projects.json', 'utf8')).records;
const routes = ['developments.html', 'development-viceroy-residences.html', ...projects.map((r) => r.route)];
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', jpg: 'image/jpeg', webp: 'image/webp', ttf: 'font/ttf' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream' }); res.end(fs.readFileSync(file));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const rows = []; let pass = true;
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  for (const route of routes) {
    const ctx = await browser.newContext({ viewport: vp, serviceWorkers: 'block' });
    await ctx.route(/^https:\/\/(i\.ytimg|.*youtube|.*google|.*gstatic|cdnjs|ipwho)\./, (r) => r.abort());
    const page = await ctx.newPage();
    const errors = []; const lofty = []; const r2 = { ok: 0, bad: [] };
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    page.on('request', (rq) => { if (rq.url().includes('cdn.lofty.com')) lofty.push(rq.url().slice(-48)); });
    page.on('response', (rs) => { if (rs.url().startsWith('https://media.molinagroup.co/')) { if (rs.status() === 200) r2.ok += 1; else r2.bad.push(`${rs.status()} ${rs.url()}`); } });
    const resp = await page.goto(base + route, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const d = await page.evaluate(() => ({
      status: document.querySelector('main')?.dataset.projectStatus || null,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      facts: document.querySelectorAll('[data-template-component="project-facts"] dt, [data-template-component="project-facts"] li, #project-facts dt, #project-facts li').length,
      map: !!document.querySelector('iframe.project-map'),
      h1: document.querySelector('h1')?.textContent.trim() || '',
      cards: document.querySelectorAll('article.card').length,
      leadForm: document.querySelectorAll('form').length,
    }));
    await ctx.close();
    const rec = projects.find((r) => r.route === route);
    const checks = { http200: resp.status() === 200, noErrors: errors.length === 0, noOverflow: d.overflow <= 1, r2Ok: r2.bad.length === 0 };
    if (rec) Object.assign(checks, { verifiedStatus: d.status === rec.contentStatus, factsRendered: d.facts > 0, mapMatchesAddress: d.map === !!rec.verifiedAddress, noLofty: lofty.length === 0 });
    if (route === 'developments.html') checks.allCards = d.cards >= 20;
    const ok = Object.values(checks).every(Boolean);
    pass &&= ok;
    rows.push({ route, viewport: vp.width, pass: ok, checks, ...d, errors, loftyRequests: lofty.length, r2Responses: r2.ok, r2Bad: r2.bad });
    console.log(`${ok ? 'PASS' : 'FAIL'} ${vp.width} ${route.padEnd(56)} status=${d.status} facts=${d.facts} map=${d.map} lofty=${lofty.length} r2=${r2.ok}${ok ? '' : ' ' + JSON.stringify(checks)}`);
  }
}
await browser.close(); server.close();
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ classification: 'LOCAL_REAL_BROWSER_E2E (pages local, media from real R2 host)', pass, rows }, null, 2) + '\n');
console.log(pass ? 'PASS' : 'FAIL'); process.exitCode = pass ? 0 : 1;
