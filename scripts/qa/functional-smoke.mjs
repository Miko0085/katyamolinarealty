import { chromium } from 'playwright';
import server from './static-server.mjs';
import fs from 'node:fs';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const base = 'http://127.0.0.1:4175/';
const checks = [];
const check = (name, ok, detail = '') => checks.push({ name, status: ok ? 'PASS' : 'FAIL', detail });

await page.goto(new URL('real-estate.html', base).href);
await page.locator('[name=kind]').selectOption('Rent');
await page.locator('[name=propertyType]').selectOption('Commercial');
check('Real-estate combined filters', await page.locator('[data-property-type]:visible').count() === 1 && (await page.locator('[data-property-type]:visible').innerText()).includes('Executive office concept'));

await page.goto(new URL('yachts-for-sale.html', base).href);
await page.locator('[data-yacht-search]').fill('no-match-qa');
const noResults = await page.locator('.idx-card:visible').count() === 0;
await page.locator('[data-yacht-reset]').click();
check('Yacht catalogue search/reset', noResults && await page.locator('.idx-card:visible').count() === 1);

await page.goto(new URL('index.html', base).href);
const outbound = [];
page.on('request', (request) => { if (request.method() === 'POST' || request.method() === 'PUT') outbound.push(request.url()); });
const form = page.locator('[data-home-preview-form]');
await form.locator('input[autocomplete=name]').fill('Synthetic QA');
await form.locator('input[type=email]').fill('qa@example.invalid');
await form.locator('select').selectOption({ label: 'Real Estate' });
await form.locator('input[type=checkbox]').check();
await form.locator('button[type=submit]').click();
const formStatus = await form.locator('[role=status]').innerText();
check('Home demo form is non-persistent', formStatus.includes('No information was collected or sent') && outbound.length === 0, formStatus);

await page.locator('.menu').click();
const group = page.locator('.nav-group').filter({ has: page.locator('#drop-2') });
await group.locator('button.drop-toggle').click();
check('Mobile yacht navigation opens', await group.locator('#drop-2').isVisible() && await group.locator('#drop-2 a[href="yachts-for-sale.html"]').count() === 1);
check('Deferred Aviation is not in global nav', await page.locator('#nav a[href="aviation.html"]').count() === 0);

let inquiryRoutesPass = true;
for (const route of ['academy.html', 'buy.html', 'development-888-brickell.html', 'sell.html']) {
  await page.goto(new URL(route, base).href);
  const section = page.locator('main .mol-lead-section');
  inquiryRoutesPass &&= await section.count() === 1 && await section.locator('[data-mol-lead-form]').isVisible();
  inquiryRoutesPass &&= (await section.locator('.mol-lead-status').innerText()).includes('No information is collected or sent');
  inquiryRoutesPass &&= !(await section.getAttribute('style') || '').match(/background/i);
}
check('Shared inquiry component regression (4 routes)', inquiryRoutesPass);

await browser.close();
await new Promise((resolve) => server.close(resolve));
const failed = checks.filter((item) => item.status !== 'PASS');
const result = { checks, failed: failed.length };
fs.writeFileSync('artifacts/qa/MOLINA-GLOBAL-AUDIT-001/functional-smoke.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 2));
if (failed.length) process.exitCode = 1;
