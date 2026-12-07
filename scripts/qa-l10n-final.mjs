#!/usr/bin/env node
/* L10N-001 final static QA over every generated locale page:
 * route completeness (EN/ES/RU), lang, noindex, hreflang alternates, internal links, and for video routes the
 * YouTube ID, player URL, chapter seek points/timecodes, dates, duration and description links versus English.
 *   node scripts/qa-l10n-final.mjs [out.json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || path.join(root, 'artifacts/qa/L10N-001-D/final-static-qa.json');
const gen = fs.readFileSync(path.join(root, 'scripts/build-localized-pilots.mjs'), 'utf8');
const pilots = [...gen.slice(gen.indexOf('const pilots = ['), gen.indexOf('];', gen.indexOf('const pilots = ['))).matchAll(/'([^']+\.html)'/g)].map((m) => m[1]);
const checkpoint = JSON.parse(fs.readFileSync(path.join(root, 'artifacts/qa/L10N-001-D/native-translation-checkpoint.json'), 'utf8'));
const dRoutes = Object.values(checkpoint.groups).flatMap((g) => g.routes.map((r) => r.routeId));
const routes = [...new Set([...pilots, ...dRoutes])];
const videoRoutes = new Set(checkpoint.groups.D3.routes.map((r) => r.routeId));
const LANG = { es: 'es-419', ru: 'ru-RU' };
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const stats = { sourceRoutes: routes.length, localePages: 0, linksChecked: 0, videoPagesChecked: 0 };

// 1. completeness
for (const r of routes) {
  if (!fs.existsSync(path.join(root, r))) fail(r, 'English source missing');
  for (const loc of Object.keys(LANG)) if (!fs.existsSync(path.join(root, loc, r))) fail(`${loc}/${r}`, 'locale page missing');
}
for (const loc of Object.keys(LANG)) for (const f of fs.readdirSync(path.join(root, loc))) if (f.endsWith('.html') && !routes.includes(f)) fail(`${loc}/${f}`, 'locale page outside the route set');

const resolveLocal = (fromDir, href) => {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean) return null;
  return path.normalize(path.join(fromDir, decodeURIComponent(clean)));
};
const youtubeFacts = (html) => {
  const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? '';
  return {
    mediaId: main.match(/data-media-id="([^"]+)"/)?.[1],
    player: main.match(/<iframe id="ytframe" src="([^"]+)"/)?.[1],
    youtubeAttr: main.match(/data-youtube="([^"]+)"/)?.[1],
    durationAttr: main.match(/data-duration="([^"]+)"/)?.[1],
    seeks: [...main.matchAll(/data-seek="(\d+)"/g)].map((m) => m[1]).join(','),
    times: [...main.matchAll(/<b>([\d:]+)<\/b>/g)].map((m) => m[1]).join(','),
    datetimes: [...main.matchAll(/datetime="([^"]+)"/g)].map((m) => m[1]).join(','),
    duration: main.match(/<\/time> · ([\d:]+)<\/p>/)?.[1],
    descLinks: [...(main.match(/<div class="video-description">[\s\S]*?<\/div>/)?.[0] ?? '').matchAll(/href="([^"]+)"/g)].map((m) => m[1]).join(' '),
    thumbs: [...main.matchAll(/i\.ytimg\.com\/vi\/([^/]+)\//g)].map((m) => m[1]).join(','),
  };
};

for (const r of routes) {
  if (!fs.existsSync(path.join(root, r))) continue;
  const en = read(r);
  if (!/hreflang="es-419"/.test(en) || !/hreflang="ru-RU"/.test(en)) fail(r, 'English source lacks es/ru hreflang alternates');
  for (const loc of Object.keys(LANG)) {
    const rel = `${loc}/${r}`;
    if (!fs.existsSync(path.join(root, rel))) continue;
    stats.localePages++;
    const html = read(rel);
    if (html.match(/<html\b[^>]*\blang="([^"]+)"/)?.[1] !== LANG[loc]) fail(rel, 'wrong html lang');
    if (!/<meta name="robots" content="[^"]*noindex/.test(html)) fail(rel, 'noindex missing');
    for (const [hl, expect] of [['en-US', `../${r}`], ['es-419', loc === 'es' ? r : `../es/${r}`], ['ru-RU', loc === 'ru' ? r : `../ru/${r}`]]) {
      const m = html.match(new RegExp(`<link rel="alternate" hreflang="${hl}" href="([^"]+)"`));
      if (!m) fail(rel, `hreflang ${hl} missing`); else if (m[1] !== expect) fail(rel, `hreflang ${hl} -> ${m[1]} (expected ${expect})`);
    }
    // internal links (scripts excluded)
    const body = html.replace(/<script[\s\S]*?<\/script>/gi, '');
    for (const m of body.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const v = m[1].replace(/&amp;/g, '&');
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#|\?)/i.test(v)) continue;
      const target = resolveLocal(path.join(root, loc), v);
      if (!target) continue;
      stats.linksChecked++;
      if (!target.startsWith(root)) { fail(rel, `link escapes site root: ${v}`); continue; }
      if (!fs.existsSync(target)) fail(rel, `broken link ${v}`);
      // a link to a localized route must stay inside the locale folder
      const base = path.basename(v.split('#')[0].split('?')[0]);
      if (routes.includes(base) && !v.startsWith('../') && !fs.existsSync(path.join(root, loc, base))) fail(rel, `localized sibling missing for ${v}`);
    }
    if (videoRoutes.has(r)) {
      stats.videoPagesChecked++;
      const a = youtubeFacts(en); const b = youtubeFacts(html);
      for (const k of Object.keys(a)) if (a[k] !== b[k]) fail(rel, `video ${k} differs: EN=${String(a[k]).slice(0, 80)} ${loc}=${String(b[k]).slice(0, 80)}`);
      if (!a.mediaId) fail(r, 'no data-media-id');
    }
  }
}
const result = { task: 'L10N-001 final static QA', checkedAt: new Date().toISOString(), ...stats, expected: { sourceRoutes: 209, localePages: 418, variants: 627 },
  variants: stats.sourceRoutes + stats.localePages, failures, result: failures.length ? 'FAIL' : 'PASS' };
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
console.log(`sourceRoutes=${stats.sourceRoutes} localePages=${stats.localePages} variants=${result.variants} links=${stats.linksChecked} videoPages=${stats.videoPagesChecked} failures=${failures.length} ${result.result}`);
for (const f of failures.slice(0, 25)) console.log(`FAIL ${f}`);
process.exitCode = failures.length ? 1 : 0;
