import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import server from './static-server.mjs';

const base = 'http://127.0.0.1:4175/';
const routes = fs.readdirSync('.').filter((name) => name.endsWith('.html')).sort();
const breakpointRoutes = ['index.html', 'preview-home-h.html', 'buy.html', 'rent.html', 'investments.html', 'partnerships.html', 'private-client.html', 'yachts-for-sale.html', 'yacht-charter.html', 'yacht-details.html', 'development-viceroy-residences.html', 'contact.html', 'blog.html'];
const outDir = 'artifacts/qa/MOLINA-GLOBAL-AUDIT-001';
const results = [];

async function auditRoute(route, width, worker) {
  const html = fs.readFileSync(route, 'utf8');
  if (/http-equiv=["']?refresh/i.test(html)) return { route, width, status: 'REDIRECT_SOURCE' };
  const page = worker;
  const errors = [];
  const failedLocal = [];
  const badLocalResponses = [];
  const onError = (err) => errors.push(err.message);
  const onFailed = (req) => {
    const error = req.failure()?.errorText || 'unknown';
    if (req.url().startsWith(base) && error !== 'net::ERR_ABORTED') failedLocal.push({ url: req.url(), error });
  };
  const onResponse = (response) => { if (response.url().startsWith(base) && response.status() >= 400) badLocalResponses.push({ url: response.url(), status: response.status() }); };
  page.on('pageerror', onError);
  page.on('requestfailed', onFailed);
  page.on('response', onResponse);
  await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
  let response;
  try {
    response = await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(40);
    const result = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelectorAll('main h1').length,
      overflow: document.documentElement.scrollWidth - innerWidth,
      links: document.querySelectorAll('a[href]').length,
      externalImages: [...document.images].filter((img) => new URL(img.currentSrc || img.src, location.href).origin !== location.origin).length,
      lang: document.documentElement.lang,
      robots: document.querySelector('meta[name="robots"]')?.content || '',
    }));
    return { route, width, http: response?.status(), ...result, errors, failedLocal, badLocalResponses };
  } catch (error) {
    return { route, width, http: response?.status(), fatal: error.message, errors, failedLocal, badLocalResponses };
  } finally {
    page.off('pageerror', onError);
    page.off('requestfailed', onFailed);
    page.off('response', onResponse);
  }
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.setDefaultNavigationTimeout(15000);
await page.route('https://**', (route) => route.abort());
const widths = [1920, 1440, 390, 375];
const jobs = [...routes.flatMap((r) => widths.map((width) => [r, width])), ...breakpointRoutes.flatMap((r) => [759, 761].map((width) => [r, width]))];
for (const [index, [route, width]] of jobs.entries()) {
  results.push(await auditRoute(route, width, page));
  if ((index + 1) % 100 === 0) console.log(`route viewport progress ${index + 1}/${jobs.length}`);
}
await browser.close();
await new Promise((resolve) => server.close(resolve));
results.sort((a, b) => a.route.localeCompare(b.route) || a.width - b.width);
const report = {
  sourceSnapshot: 'c76bbc3ef478d138940217459b6cb916dc6d4451',
  browser: 'Chromium / Playwright 1.51.1; external requests blocked for deterministic local QA',
  desktopRoutes: routes.length,
  viewportWidths: widths,
  breakpointRoutes: breakpointRoutes.length,
  breakpointWidths: [759, 761],
  checked: results.length,
  failures: results.filter((r) => r.status !== 'REDIRECT_SOURCE' && (r.http !== 200 || r.h1 !== 1 || r.overflow > 2 || r.errors?.length || r.failedLocal?.length || r.badLocalResponses?.length || r.fatal)),
  results,
};
fs.writeFileSync(path.join(outDir, 'browser-results.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ sourceSnapshot: report.sourceSnapshot, checked: report.checked, routes: routes.length, viewportWidths: widths, breakpointRoutes: breakpointRoutes.length, breakpointWidths: [759, 761], failures: report.failures.length, failureSamples: report.failures.slice(0, 10) }, null, 2));
