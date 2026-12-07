#!/usr/bin/env node
/* Emit a deterministic root-route classification and locale coverage registry. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const generator = read('scripts/build-localized-pilots.mjs');
const baseMatch = generator.match(/const pilots = \[([\s\S]*?)\n\];/);
if (!baseMatch) throw new Error('Cannot read the existing A-C route manifest');
const bc = [...baseMatch[1].matchAll(/'([^']+\.html)'/g)].map(match => match[1]);
const videos = JSON.parse(read('assets/videos-data.json'));
const videoIds = new Set(videos.map(video => video.youtube));
const videoRoutes = fs.readdirSync(root).filter(route => /^video-.*\.html$/.test(route)).filter(route => {
  const id = read(route).match(/data-media-id="([^"]+)"/)?.[1];
  return id && videoIds.has(id);
});
const articles = JSON.parse(read('assets/journal-data.json')).map(article => `journal-${article.slug}.html`);
const dRoutes = [...new Set([
  'blog.html', 'articles.html', 'videos.html', 'agents.html', 'agent-digital.html', 'agent-hybrid.html', 'agent-luxury.html',
  'landing-viceroy-conversion.html', 'landing-viceroy-editorial.html', 'landing-viceroy-information.html',
  ...articles, ...videoRoutes,
])];
if (bc.length !== 52 || videoRoutes.length !== 143 || articles.length !== 4 || dRoutes.length !== 157) {
  throw new Error(`Inventory changed: A-C=${bc.length}; D=${dRoutes.length}; videos=${videoRoutes.length}; articles=${articles.length}`);
}
const bcSet = new Set(bc);
const dSet = new Set(dRoutes);
if (bc.some(route => dSet.has(route))) throw new Error('A-C and D route sets overlap');
const hidden = new Set(['development-details.html', 'development-urban.html', 'private-jet-charter.html']);
const review = route => /^preview-/.test(route);
const rootHtml = fs.readdirSync(root).filter(route => route.endsWith('.html')).sort();
const isRedirect = route => {
  if (review(route)) return false;
  return /http-equiv=["']refresh|location\.(?:replace|href)\s*=|window\.location/i.test(read(route));
};
const rows = [['route','classification','en','es','ru','notes']];
for (const route of rootHtml) {
  let classification;
  let en = 'yes';
  let es = 'no';
  let ru = 'no';
  let notes = '';
  if (bcSet.has(route)) {
    classification = 'FULLY_TRANSLATED'; es = fs.existsSync(path.join(root, 'es', route)) ? 'yes' : 'no'; ru = fs.existsSync(path.join(root, 'ru', route)) ? 'yes' : 'no';
    if (es !== 'yes' || ru !== 'yes') throw new Error(`Expected existing A-C locale output is missing: ${route}`);
    notes = 'A-C static locale output exists; prior targeted QA retained.';
  } else if (dSet.has(route)) {
    classification = 'DEFERRED'; notes = 'L10N-001-D is incomplete; locale routes not generated.';
  } else if (review(route)) {
    classification = 'REVIEW_ONLY'; en = 'yes'; notes = 'Preview/template route excluded from content localization.';
  } else if (isRedirect(route)) {
    classification = 'REDIRECT'; notes = 'Legacy redirect; not duplicated as localized content.';
  } else if (hidden.has(route)) {
    classification = 'HIDDEN'; notes = 'Unlinked legacy/internal content; excluded pending owner classification.';
  } else if (/^demo[-_]/i.test(route)) {
    classification = 'DEMO'; notes = 'Standalone demo route.';
  } else {
    throw new Error(`Unclassified root route: ${route}`);
  }
  rows.push([route, classification, en, es, ru, notes]);
}
if (rows.length - 1 !== 247) throw new Error(`Expected 247 root HTML routes, got ${rows.length - 1}`);
const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"','""')}"`).join(',')).join('\r\n') + '\r\n';
const outDir = path.join(root, 'artifacts/qa/L10N-001-D');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'ROUTE-REGISTRY.csv'), csv, 'utf8');
const counts = Object.fromEntries([...new Set(rows.slice(1).map(row => row[1]))].map(key => [key, rows.slice(1).filter(row => row[1] === key).length]));
console.log(JSON.stringify({ routes: rows.length - 1, counts }, null, 2));
