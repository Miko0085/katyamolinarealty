import fs from 'node:fs';
import path from 'node:path';
import { once } from 'node:events';
import { chromium } from 'playwright';
import server from './static-server.mjs';

const outDir = 'artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/st-regis-brickell';
fs.mkdirSync(outDir, { recursive: true });
if (!server.listening) await once(server, 'listening');
const address = server.address();
if (!address || typeof address === 'string') throw new Error('Static server did not bind to loopback.');
const origin = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ headless: true });
const results = [];

try {
  for (const viewport of [{ name: 'desktop', width: 1920, height: 1080 }, { name: 'mobile', width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
    const response = await page.goto(`${origin}/development-st-regis-brickell.html`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts?.ready);
    const audit = await page.evaluate(() => {
      const main = document.querySelector('main.project-information');
      const text = main?.textContent || '';
      return {
        projectStatus: main?.dataset.projectStatus,
        templateId: main?.dataset.templateId,
        h1: main?.querySelector('h1')?.textContent.trim(),
        currentFacts: ['1809 Brickell Avenue', '154', '48'].every((value) => text.includes(value)),
        legacyFactsAbsent: !['William:', 'Astor:', 'William and Astor'].some((value) => text.includes(value)),
        mediaState: main?.querySelector('#gallery')?.dataset.componentState,
        emptyGallery: Boolean(main?.querySelector('#gallery .pg-empty-state')),
        header: Boolean(document.querySelector('.site-header')),
        footer: Boolean(document.querySelector('.mol-footer')),
        overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
      };
    });
    const screenshot = path.join(outDir, `st-regis-brickell-${viewport.name}.png`);
    await page.screenshot({ path: screenshot, fullPage: true });
    results.push({ viewport, httpStatus: response?.status() ?? null, pageErrors, screenshot, ...audit });
    await page.close();
  }

  const catalog = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await catalog.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  await catalog.goto(`${origin}/developments.html`, { waitUntil: 'domcontentloaded' });
  const card = await catalog.locator('article.card:has(a[href="development-st-regis-brickell.html"])').evaluate((element) => ({
    location: element.dataset.kind,
    summary: element.querySelector('.listing-meta')?.textContent.trim(),
    image: element.querySelector('img')?.getAttribute('src'),
    remoteReference: element.querySelector('img')?.hasAttribute('data-project-reference-image'),
  }));
  await catalog.close();

  const failures = [];
  for (const result of results) {
    if (result.httpStatus !== 200) failures.push(`${result.viewport.name}: HTTP ${result.httpStatus}`);
    if (result.pageErrors.length) failures.push(`${result.viewport.name}: page errors`);
    if (result.projectStatus !== 'official-sources-verified') failures.push(`${result.viewport.name}: status`);
    if (!result.currentFacts || !result.legacyFactsAbsent) failures.push(`${result.viewport.name}: facts`);
    if (result.mediaState !== 'media-rights-review' || !result.emptyGallery) failures.push(`${result.viewport.name}: media state`);
    if (!result.header || !result.footer || result.overflow !== 0) failures.push(`${result.viewport.name}: layout`);
  }
  if (card.location !== 'Brickell' || card.image !== 'https://media.molinagroup.co/shared/editorial-image-4.1a3e1fac84fa8557.jpg' || card.remoteReference) failures.push('catalog card');

  const evidence = {
    task: 'NEW-DEVELOPMENTS-BULK-UPDATE-001',
    project: 'st-regis-brickell',
    status: failures.length ? 'FAIL' : 'READY_FOR_INTEGRATION',
    classification: failures.length ? 'FAIL' : 'LOCAL_REAL_BROWSER_E2E_PASS',
    results,
    catalogCard: card,
    failures,
  };
  fs.writeFileSync(path.join(outDir, 'browser-qa.json'), `${JSON.stringify(evidence, null, 2)}\n`);
  console.log(JSON.stringify({ status: evidence.status, classification: evidence.classification, failures }));
  if (failures.length) process.exitCode = 1;
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
