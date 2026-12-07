#!/usr/bin/env node
/* Lists visible text (and alt/aria-label/placeholder/title attributes) in generated ES/RU pages that is still identical
 * to the English source page. Proper names, brands, numbers, URLs and other intentionally preserved values are reported
 * separately from likely-untranslated interface copy.
 *   node scripts/qa-l10n-residual-english.mjs <route>...        (default: blog.html articles.html videos.html)
 *   node scripts/qa-l10n-residual-english.mjs --all-d           (all D routes + hubs)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function tokens(html) {
  const body = html.replace(/<head>[\s\S]*?<\/head>/i, '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/gi, '');
  const out = [];
  for (const m of body.matchAll(/>([^<>]+)</g)) { const t = decode(m[1]).replace(/\s+/g, ' ').trim(); if (t) out.push(t); }
  for (const m of body.matchAll(/\s(?:alt|aria-label|placeholder|title)="([^"]*)"/g)) { const t = decode(m[1]).trim(); if (t) out.push(t); }
  return out;
}
// Values that legitimately stay identical across languages.
const preservedPattern = /^(?:[\d\s·:–—.,/|()+$€%#-]+|https?:\/\/\S+|[\w.+-]+@[\w.-]+|\+?\d[\d\s().-]{6,}|[A-Z0-9][A-Z0-9 &'’.\-–·]+|MOLINA.*|Molina.*|Katya Molina|YouTube|Instagram|Facebook|LinkedIn|WhatsApp|Blog|Email|Video|Miami.*|Brickell.*|[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+)$/u;
let routes = args.filter((a) => !a.startsWith('--'));
if (args.includes('--all-d')) {
  const cat = JSON.parse(fs.readFileSync(path.join(root, 'assets/content-locales.json'), 'utf8'));
  routes = ['blog.html', 'articles.html', 'videos.html', ...Object.keys(cat).filter((r) => !['blog.html', 'articles.html'].includes(r))];
}
if (!routes.length) routes = ['blog.html', 'articles.html', 'videos.html'];
const report = { routes: routes.length, untranslated: {}, preservedCount: 0 };
for (const route of routes) {
  const english = new Set(tokens(fs.readFileSync(path.join(root, route), 'utf8')));
  for (const loc of ['es', 'ru']) {
    const file = path.join(root, loc, route);
    if (!fs.existsSync(file)) { (report.untranslated[`MISSING ${loc}/${route}`] ??= 0); report.untranslated[`MISSING ${loc}/${route}`]++; continue; }
    for (const t of tokens(fs.readFileSync(file, 'utf8'))) {
      if (!english.has(t) || !/[A-Za-z]{3}/.test(t)) continue;
      if (preservedPattern.test(t)) { report.preservedCount++; continue; }
      report.untranslated[t] = (report.untranslated[t] || 0) + 1;
    }
  }
}
const sorted = Object.entries(report.untranslated).sort((a, b) => b[1] - a[1]);
console.log(`routes=${routes.length} preserved=${report.preservedCount} untranslated_unique=${sorted.length} untranslated_total=${sorted.reduce((n, [, c]) => n + c, 0)}`);
for (const [t, c] of sorted.slice(0, Number(process.env.LIMIT || 60))) console.log(`${String(c).padStart(5)}  ${t.slice(0, 140)}`);
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ ...report, untranslated: Object.fromEntries(sorted) }, null, 2) + '\n');
