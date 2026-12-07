#!/usr/bin/env node
/* Targeted local route smoke/viewport QA for a generated localization group. */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const group = process.argv.find(arg => arg.startsWith('--group='))?.split('=')[1];
const checkpoint = JSON.parse(fs.readFileSync(path.join(root, 'artifacts/qa/L10N-001-D/native-translation-checkpoint.json'), 'utf8'));
if (!checkpoint.groups[group]) throw new Error(`Unknown group ${group}`);
const routes = checkpoint.groups[group].routes.map(record => record.routeId);
if (!routes.length || checkpoint.groups[group].routes.some(record => record.es !== 'COMPLETE' || record.ru !== 'COMPLETE')) throw new Error(`${group} contains untranslated routes`);
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.woff2':'font/woff2' };
const server = http.createServer((request, response) => {
  const target = path.resolve(root, `.${decodeURIComponent(new URL(request.url, 'http://localhost').pathname)}`);
  if (!target.startsWith(root)) { response.writeHead(403).end(); return; }
  fs.readFile(target, (error, bytes) => {
    if (error) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'content-type': mime[path.extname(target)] ?? 'application/octet-stream' }).end(bytes);
  });
});
const errors = [];
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true });
  for (const width of [1440, 390]) for (const locale of ['es', 'ru']) for (const route of routes) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const localOrigin = `http://127.0.0.1:${server.address().port}`;
    await page.route('**/*', routeRequest => routeRequest.request().url().startsWith(localOrigin) ? routeRequest.continue() : routeRequest.abort());
    page.on('pageerror', error => errors.push(`${locale}/${route} ${width}px JS ${error.message}`));
    const response = await page.goto(`${localOrigin}/${locale}/${route}`, { waitUntil: 'domcontentloaded', timeout: 10000 });
    const result = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      robots: document.querySelector('meta[name="robots"]')?.content ?? '',
      hasMain: Boolean(document.querySelector('main h1')),
      overflow: document.documentElement.scrollWidth > innerWidth,
      stylesLoaded: [...document.querySelectorAll('link[rel="stylesheet"]')].every(link => Boolean(link.sheet)),
    }));
    const expectedLang = locale === 'es' ? 'es-419' : 'ru-RU';
    if (response.status() !== 200 || result.lang !== expectedLang || !result.robots.includes('noindex') || !result.hasMain || result.overflow || !result.stylesLoaded) {
      errors.push(`${locale}/${route} ${width}px HTTP=${response.status()} ${JSON.stringify(result)}`);
    }
    await page.close();
  }
  await browser.close();
} finally { server.close(); }
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`GROUP_PLAYWRIGHT_API_PASS group=${group} routes=${routes.length} locales=2 viewports=1440,390`);
