import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright';
import server from './static-server.mjs';

const base = 'http://127.0.0.1:4175/';
const routes = fs.readdirSync('.').filter((name) => /^video-.*\.html$/.test(name) && !/http-equiv=["']?refresh/i.test(fs.readFileSync(name, 'utf8'))).sort();
const outDir = 'artifacts/qa/MOLINA-GLOBAL-AUDIT-001/video-screenshots';
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.setDefaultNavigationTimeout(20000);
const captures = [];
const groups = new Map();
let processed = 0;

function sourceMeta(route) {
  const html = fs.readFileSync(route, 'utf8');
  const main = html.match(/<main\b([^>]*)>/i)?.[1] || '';
  const mainClass = main.match(/\bclass=["']([^"']*)["']/i)?.[1] || '';
  const sectionClasses = [...html.matchAll(/<section\b[^>]*\bclass=["']([^"']*)["']/gi)].slice(0, 5).map((m) => m[1]);
  return { mainClass, sectionClasses, h1: html.match(/<main\b[\s\S]*?<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || null, imageCount: [...html.matchAll(/<img\b/gi)].length };
}

for (const route of routes) for (const width of [390, 1440]) {
  const imageResponses = [];
  const failedImages = [];
  const onResponse = (response) => { if (response.request().resourceType() === 'image') imageResponses.push({ url: response.url(), status: response.status() }); };
  const onFailed = (request) => { if (request.resourceType() === 'image') failedImages.push({ url: request.url(), error: request.failure()?.errorText }); };
  page.on('response', onResponse);
  page.on('requestfailed', onFailed);
  await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
  const slug = route.replace(/\.html$/, '');
  const file = path.join(outDir, `${slug}-${width}.jpg`);
  let render = { title: '', h1: null, overflow: 0, headings: [], ...sourceMeta(route) };
  let screenshotStatus = 'EXISTING';
  if (!fs.existsSync(file)) {
    try {
      await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(150);
      render = await page.evaluate(() => ({
        title: document.title,
        h1: document.querySelector('main h1')?.textContent.trim() || null,
        overflow: document.documentElement.scrollWidth - innerWidth,
        mainClass: document.querySelector('main')?.className || '',
        headings: [...document.querySelectorAll('main h1,main h2,main h3')].slice(0, 12).map((h) => `${h.tagName}:${h.textContent.trim()}`),
        imageCount: document.images.length,
      }));
      await page.screenshot({ path: file, type: 'jpeg', quality: 55, fullPage: true });
      screenshotStatus = 'CAPTURED';
    } catch (error) {
      screenshotStatus = `FAILED: ${error.message}`;
    }
  }
  if (fs.existsSync(file)) {
    const bytes = fs.readFileSync(file);
    const signature = `${render.mainClass}|${render.sectionClasses?.join('>') || ''}|${render.imageCount}`;
    groups.set(signature, [...(groups.get(signature) || []), route]);
    captures.push({ route, width, file, status: screenshotStatus, bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase(), ...render, imageResponses, failedImages });
  } else captures.push({ route, width, file, status: screenshotStatus });
  page.off('response', onResponse);
  page.off('requestfailed', onFailed);
  processed++;
  if (processed % 50 === 0) console.log(`video screenshot progress ${processed}/${routes.length * 2}`);
}
await browser.close();
await new Promise((resolve) => server.close(resolve));
const report = { sourceSnapshot: 'c76bbc3ef478d138940217459b6cb916dc6d4451', routes: routes.length, viewports: [390, 1440], captures: captures.length, groups: [...groups].map(([signature, pages]) => ({ signature, routeCount: pages.length, routes: pages })), failures: captures.filter((c) => c.status.startsWith('FAILED') || (c.status === 'CAPTURED' && (c.overflow > 2 || !c.h1))), capturesMeta: captures };
fs.writeFileSync('artifacts/qa/MOLINA-GLOBAL-AUDIT-001/video-screenshot-manifest.json', `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ routes: report.routes, captures: report.captures, groups: report.groups.map((g) => ({ routeCount: g.routeCount, firstRoutes: g.routes.slice(0, 3) })), failures: report.failures.length, totalBytes: captures.reduce((n, x) => n + x.bytes, 0) }, null, 2));
if (report.failures.length) process.exitCode = 1;
