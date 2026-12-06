import fs from 'node:fs';
import { chromium } from 'playwright';
import server from './static-server.mjs';
const base = 'http://127.0.0.1:4175/';
const scan = JSON.parse(fs.readFileSync('artifacts/qa/MOLINA-GLOBAL-AUDIT-001/browser-results.json', 'utf8'));
const cases = scan.failures;
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.route('https://**', (route) => route.abort());
const results = [];
for (const item of cases) {
  const requests = [];
  const onFailed = (request) => { if (request.url().startsWith(base)) requests.push({ url: request.url(), type: request.resourceType(), failure: request.failure()?.errorText }); };
  page.on('requestfailed', onFailed);
  await page.setViewportSize({ width: item.width, height: 900 });
  await page.goto(new URL(item.route, base).href, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(80);
  results.push({ route: item.route, width: item.width, failedRequests: requests });
  page.off('requestfailed', onFailed);
}
const out = { cases: results.length, failures: results.flatMap((x) => x.failedRequests), results };
fs.writeFileSync('artifacts/qa/MOLINA-GLOBAL-AUDIT-001/failed-request-diagnostic.json', `${JSON.stringify(out, null, 2)}\n`);
console.log(JSON.stringify({ cases: out.cases, failures: out.failures.length, failuresByError: out.failures.reduce((a, x) => { a[x.failure] = (a[x.failure] || 0) + 1; return a; }, {}), sample: out.failures.slice(0, 12) }, null, 2));
await browser.close();
await new Promise((resolve) => server.close(resolve));
