#!/usr/bin/env node
/* INTEGRATION-001 targeted QA (local Node.js + playwright-core; no CI). Complements scripts/qa-l10n-final.mjs and
 * scripts/qa-l10n-browser.mjs with integration-specific checks:
 *   static/HTTP: project consistency across EN/ES/RU, R2 media availability + integrity, anchors, Aviation markup, vCard
 *   browser: legal footer links, legal pages, Aviation links, legacy ?lang= URLs, property/yacht/catalog filters,
 *            demo forms + consent (no POST), agent portrait/QR/vCard, blog/articles/videos catalogs in EN/ES/RU.
 *   node scripts/qa/integration-001-qa.mjs [out.json]
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = process.argv[2] || path.join(root, 'artifacts/qa/INTEGRATION-001/integration-qa.json');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const results = {}; const failures = [];
const record = (section, name, pass, detail = '') => { (results[section] ??= []).push({ name, pass, detail }); if (!pass) failures.push(`${section} / ${name}: ${detail}`); };
const LOCALES = ['', 'es/', 'ru/'];

// ---------- static: project consistency across languages ----------
const projects = JSON.parse(read('data/new-development-projects.json')).records.map((r) => r.route).concat(['development-viceroy-residences.html']);
const facts = (html) => {
  const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? '';
  return {
    imgs: [...main.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1].replace(/^\.\.\//, '')).join(' '),
    map: main.match(/<iframe class="project-map"[^>]*src="([^"]+)"/)?.[1] ?? '',
    status: main.match(/data-project-status="([^"]*)"/)?.[1] ?? '',
    // digits only: locale decimal/thousands separators (4.7 vs 4,7) are presentation, not facts
    numbers: [...(main.match(/data-template-component="project-facts"[\s\S]*?<\/section>|id="project-facts"[\s\S]*?<\/section>/)?.[0] ?? '').replace(/<[^>]+>/g, ' ').matchAll(/\d[\d,.]*\d|\d/g)].map((m) => m[0].replace(/[,.]/g, '')).join(' '),
  };
};
const verifiedAddress = new Map(JSON.parse(read('data/new-development-projects.json')).records.map((r) => [r.route, r.verifiedAddress]));
for (const route of projects) {
  const address = verifiedAddress.get(route);
  if (address) for (const loc of LOCALES) record('project-consistency', `${loc}${route} verified address`, read(`${loc}${route}`).includes(address.replace(/&/g, '&amp;')), address);
  const en = facts(read(route));
  for (const loc of ['es', 'ru']) {
    const x = facts(read(`${loc}/${route}`));
    for (const k of Object.keys(en)) record('project-consistency', `${loc}/${route} ${k}`, en[k] === x[k], en[k] === x[k] ? '' : `EN=${en[k].slice(0, 90)} ${loc}=${x[k].slice(0, 90)}`);
  }
}

// ---------- static: Aviation markup on public pages ----------
const NOTE = /<p\b[^>]*class="[^"]*\bhp-note\b[^"]*"[^>]*>(?:(?!<\/p>).)*?(?:Aviation|Aviaci[oó]n|Авиация)(?:(?!<\/p>).)*?<\/p>/is;
const OPTION = /<option\b[^>]*>\s*(?:Aviation|Aviaci[oó]n|Авиация)\s*<\/option>/;
let aviationHits = [];
for (const loc of LOCALES) for (const f of fs.readdirSync(path.join(root, loc || '.')).filter((n) => n.endsWith('.html') && !n.startsWith('preview-') && !['aviation.html', 'private-jet-charter.html', 'terms-of-service.html'].includes(n))) {
  const h = read(`${loc}${f}`);
  if (NOTE.test(h) || OPTION.test(h)) aviationHits.push(`${loc}${f}`);
}
record('aviation', 'no Aviation home note or form option on public pages', aviationHits.length === 0, aviationHits.slice(0, 5).join(' '));

// ---------- static: anchors ----------
const anchorFails = [];
const ids = new Map();
const idsOf = (rel) => { if (!ids.has(rel)) ids.set(rel, new Set([...read(rel).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))); return ids.get(rel); };
for (const loc of LOCALES) for (const f of fs.readdirSync(path.join(root, loc || '.')).filter((n) => n.endsWith('.html'))) {
  const rel = `${loc}${f}`; const body = read(rel).replace(/<script[\s\S]*?<\/script>/gi, '');
  for (const m of body.matchAll(/\shref="([^"]*#[^"]+)"/g)) {
    const [target, frag] = m[1].replace(/&amp;/g, '&').split('#');
    if (/^[a-z]+:/i.test(target) || !frag || frag.startsWith('!')) continue;
    const page = target ? path.posix.normalize(path.posix.join(loc, target.split('?')[0])) : rel;
    if (!fs.existsSync(path.join(root, page))) continue; // missing pages are reported by the link checker
    if (!idsOf(page).has(decodeURIComponent(frag))) anchorFails.push(`${rel} -> ${m[1]}`);
  }
}
// Fragments added at runtime by site.js / lead-forms.js are allowed.
const runtimeIds = new Set(['final-enquiry', 'contact-inquiry', 'enquiry', 'top', 'person', 'organization', 'collection', 'video']);
const realAnchorFails = anchorFails.filter((a) => !runtimeIds.has(a.split('#').pop()));
record('anchors', 'in-page and cross-page fragments resolve to an id', realAnchorFails.length === 0, `${realAnchorFails.length} unresolved; e.g. ${realAnchorFails.slice(0, 4).join(' ; ')}`);

// ---------- static: vCard ----------
record('agent-assets', 'katya-molina.vcf present', fs.existsSync(path.join(root, 'katya-molina.vcf')));
for (const loc of LOCALES) for (const f of ['agent-digital.html', 'agent-hybrid.html', 'agent-luxury.html']) {
  const h = read(`${loc}${f}`); const v = h.match(/href="([^"]*katya-molina\.vcf)"/)?.[1];
  record('agent-assets', `${loc}${f} vCard link resolves`, Boolean(v) && fs.existsSync(path.join(root, loc, v)), v || 'missing');
}

// ---------- HTTP: R2 media ----------
const registry = JSON.parse(read('data/media-registry.json'));
const byUrl = new Map(registry.objects.map((o) => [o.publicUrl, o]));
const used = new Set();
const walk = (dir) => { for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) { if (['node_modules', '.git', 'artifacts', 'tests', 'docs', 'translation-drafts'].includes(e.name)) continue; const rel = path.posix.join(dir, e.name); if (e.isDirectory()) walk(rel); else if (/\.(html|css|js|mjs|json)$/.test(e.name) && !rel.startsWith('data/media-') && !rel.startsWith('scripts/r2/')) for (const m of fs.readFileSync(path.join(root, rel), 'utf8').matchAll(/https:\/\/media\.molinagroup\.co\/[A-Za-z0-9_./%-]+/g)) used.add(m[0]); } };
walk('.');
record('r2', 'every R2 URL used by the site is a registered object', [...used].every((u) => byUrl.has(u)), [...used].filter((u) => !byUrl.has(u)).join(' '));
for (const url of [...used].sort()) {
  const o = byUrl.get(url); if (!o) continue;
  try {
    const r = await fetch(url, { cache: 'no-store' }); const body = Buffer.from(await r.arrayBuffer());
    const ok = r.status === 200 && (r.headers.get('content-type') || '').startsWith(o.mimeType) && body.length === o.bytes && crypto.createHash('sha256').update(body).digest('hex') === o.sha256;
    record('r2', url.replace('https://media.molinagroup.co/', ''), ok, `${r.status} ${r.headers.get('content-type')} ${body.length}`);
  } catch (e) { record('r2', url, false, e.message); }
}
record('r2', 'registry objects verified', registry.objects.length === 13 && registry.objects.every((o) => o.uploadStatus === 'VERIFIED'), `${registry.objects.length} objects`);

// ---------- browser ----------
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.vcf': 'text/vcard' };
const server = http.createServer((req, res) => {
  const t = path.resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`);
  if (!t.startsWith(root)) { res.writeHead(403).end(); return; }
  fs.readFile(t, (e, b) => { if (e) { res.writeHead(404).end(); return; } res.writeHead(200, { 'content-type': mime[path.extname(t)] ?? 'application/octet-stream' }).end(b); });
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
async function withPage(url, fn, width = 1440) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
  const posts = []; const errors = [];
  await ctx.route('**/*', (r) => { const u = r.request().url(); if (r.request().method() === 'POST') posts.push(u); if (u.startsWith(origin) || u.startsWith('https://media.molinagroup.co/')) return r.continue(); return r.abort(); });
  const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
  try { await page.goto(`${origin}/${url}`, { waitUntil: 'load' }); await page.waitForTimeout(250); return await fn(page, { posts, errors }); }
  finally { await ctx.close(); }
}

// legal footer links on every language
for (const p of ['index.html', 'contact.html', 'developments.html', 'development-the-rider.html', 'videos.html', 'video-619-brickell-the-ultimate-nobu-lifestyle-in-miami.html', 'agent-hybrid.html']) for (const loc of LOCALES) {
  const r = await withPage(`${loc}${p}`, async (page) => page.evaluate(async () => {
    const nav = document.querySelector('[data-legal-links]');
    const links = nav ? [...nav.querySelectorAll('a')].map((a) => a.href) : [];
    const statuses = await Promise.all(links.map((h) => fetch(h).then((x) => x.status).catch(() => 0)));
    return { count: links.length, paths: links.map((h) => new URL(h).pathname), statuses };
  }));
  record('legal', `${loc}${p} footer legal links`, r.count === 2 && r.statuses.every((s) => s === 200) && r.paths.every((x) => /^\/(privacy-policy|terms-of-service)\.html$/.test(x)), JSON.stringify(r));
}
for (const p of ['privacy-policy.html', 'terms-of-service.html']) {
  const r = await withPage(p, async (page, ctx) => ({ h1: await page.locator('main h1').count(), errors: ctx.errors.length, legal: await page.locator('[data-legal-links] a').count() }));
  record('legal', `${p} renders`, r.h1 >= 1 && r.errors === 0 && r.legal === 2, JSON.stringify(r));
}

// Aviation: no visible links on public pages
for (const p of ['index.html', 'real-estate.html', 'private-client.html', 'partnerships.html', 'yachting.html', 'contact.html']) for (const loc of LOCALES) {
  const n = await withPage(`${loc}${p}`, async (page) => page.evaluate(() => [...document.querySelectorAll('a[href*="aviation"], a[href*="private-jet"]')].filter((a) => a.getClientRects().length && !a.closest('[hidden]')).length));
  record('aviation', `${loc}${p} has no visible Aviation link`, n === 0, `${n} visible`);
}

// legacy URLs: ?lang= on static-localized routes redirects to the static page; retired pages
for (const [url, want] of [['real-estate.html?lang=es', '/es/real-estate.html'], ['contact.html?lang=ru', '/ru/contact.html'], ['videos.html?lang=es', '/es/videos.html'], ['development-the-rider.html?lang=ru', '/ru/development-the-rider.html'], ['shorts.html', '/videos.html']]) {
  const r = await withPage(url, async (page) => { await page.waitForLoadState('load'); await page.waitForTimeout(600); return page.evaluate(() => ({ path: location.pathname, search: location.search })); });
  record('legacy-urls', url, r.path === want && !r.search.includes('lang='), JSON.stringify(r));
}

// property filters (EN/ES/RU) and yacht search/reset
for (const loc of LOCALES) {
  const n = await withPage(`${loc}real-estate.html`, async (page) => { await page.locator('[name=kind]').selectOption('Rent'); await page.locator('[name=propertyType]').selectOption('Commercial'); await page.waitForTimeout(200); return page.locator('[data-property-type]:visible').count(); });
  record('filters', `${loc}real-estate.html Rent + Commercial`, n === 1, `${n} visible`);
  for (const y of ['yachts-for-sale.html', 'yacht-charter.html']) {
    const r = await withPage(`${loc}${y}`, async (page) => { await page.locator('[data-yacht-search]').fill('no-match-qa'); await page.waitForTimeout(150); const none = await page.locator('.idx-card:visible').count(); await page.locator('[data-yacht-reset]').click(); await page.waitForTimeout(150); return { none, after: await page.locator('.idx-card:visible').count() }; });
    record('filters', `${loc}${y} search/reset`, r.none === 0 && r.after >= 1, JSON.stringify(r));
  }
}

// blog/articles/videos catalogs (EN/ES/RU)
for (const loc of LOCALES) for (const [hub, total] of [['blog.html', 147], ['articles.html', 4], ['videos.html', 143]]) {
  const r = await withPage(`${loc}${hub}`, async (page, ctx) => {
    const cards = await page.locator('#journal-grid [data-jkind]').count();
    await page.locator('#journal-search').fill('zzzz-no-match'); await page.waitForTimeout(150);
    const empty = await page.locator('#journal-grid [data-jkind]:visible').count();
    await page.locator('#journal-search').fill(''); await page.waitForTimeout(100);
    const topic = page.locator('#journal-topic');
    let filtered = null;
    if (await topic.count()) { await topic.selectOption('New Developments'); await page.waitForTimeout(150); filtered = await page.locator('#journal-grid [data-jkind]:visible').count(); }
    return { cards, empty, filtered, errors: ctx.errors.length };
  });
  record('catalogs', `${loc}${hub}`, r.cards === total && r.empty === 0 && (r.filtered === null || (r.filtered > 0 && r.filtered < total)) && r.errors === 0, JSON.stringify(r));
}

// demo forms + consent: no POST, preview-only message, approved consent wording
const consent = { '': 'I agree to the Privacy Policy (preview only).', 'es/': 'Acepto la Política de privacidad (solo vista previa).', 'ru/': 'Я согласен(-на) с Политикой конфиденциальности (предварительный просмотр).' };
const done = { '': 'No information was collected or sent', 'es/': 'No se recopiló ni se envió información', 'ru/': 'Данные не собирались и не отправлялись' };
for (const loc of LOCALES) for (const p of ['yacht-details.html', 'contact.html', 'development-the-rider.html']) {
  const r = await withPage(`${loc}${p}`, async (page, ctx) => {
    const f = page.locator('[data-mol-lead-form]').first();
    await f.scrollIntoViewIfNeeded();
    const label = (await f.locator('label:has(input[type=checkbox])').first().textContent())?.replace(/\s+/g, ' ').trim();
    await f.locator('[data-lead-field=fullName]').fill('QA Test'); await f.locator('[data-lead-field=email]').fill('qa@example.invalid');
    // fill every remaining required control so native validation lets the preview submit run
    await f.evaluate((form) => {
      for (const el of form.querySelectorAll('[required]')) {
        if (el.type === 'checkbox') el.checked = true;
        else if (el.tagName === 'SELECT') { const o = [...el.options].find((x) => x.value); if (o) el.value = o.value; }
        else if (!el.value) el.value = el.type === 'tel' ? '3055550100' : el.type === 'email' ? 'qa@example.invalid' : 'QA';
        el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    await f.locator('input[type=checkbox]').first().check(); await f.locator('button[type=submit]').click(); await page.waitForTimeout(400);
    return { label, status: (await f.locator('.mol-lead-status').textContent())?.trim(), posts: ctx.posts.length };
  });
  record('forms', `${loc}${p}`, r.label?.includes(consent[loc]) && !/pending approval|pendiente de aprobación|требуется утверждение/.test(r.label) && r.status?.includes(done[loc]) && r.posts === 0, JSON.stringify(r));
}

// agent profile: portrait (R2), QR, vCard download link
for (const loc of LOCALES) for (const p of ['agent-hybrid.html', 'agent-digital.html', 'agent-luxury.html']) {
  const r = await withPage(`${loc}${p}`, async (page) => page.evaluate(async () => {
    const portrait = [...document.images].find((i) => /katya-molina-portrait/.test(i.currentSrc || i.src));
    const qr = document.getElementById('qr');
    const vcf = document.querySelector('a[href$="katya-molina.vcf"]');
    const vcfStatus = vcf ? await fetch(vcf.href).then((x) => x.status) : 0;
    return { portrait: portrait ? portrait.naturalWidth > 0 : null, qr: Boolean(qr && qr.naturalWidth > 0), vcfStatus };
  }));
  record('agent-assets', `${loc}${p} portrait/QR/vCard`, r.portrait !== false && r.qr && r.vcfStatus === 200, JSON.stringify(r));
}
await browser.close(); server.close();

const summary = Object.fromEntries(Object.entries(results).map(([k, v]) => [k, { checks: v.length, passed: v.filter((x) => x.pass).length }]));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify({ task: 'INTEGRATION-001 targeted QA', checkedAt: new Date().toISOString(), summary, failures, results, result: failures.length ? 'FAIL' : 'PASS' }, null, 2)}\n`);
for (const [k, v] of Object.entries(summary)) console.log(`${k.padEnd(20)} ${v.passed}/${v.checks}`);
console.log(failures.length ? `FAIL (${failures.length})` : 'PASS');
for (const f of failures.slice(0, 30)) console.log(`FAIL ${f.slice(0, 260)}`);
process.exitCode = failures.length ? 1 : 0;
