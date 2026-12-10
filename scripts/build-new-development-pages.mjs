import fs from 'node:fs';
import { applyProjectMedia, applyCatalogueMedia } from './templates/development-media.mjs';
import { loadDevelopmentMedia } from './templates/load-development-media.mjs';
import { VERIFIED_STATUSES, annotateReferenceMain, developmentTemplate, renderDevelopmentMain, syncCatalogueLocationOptions, sanitizeHistoricalCatalogueCard, sanitizeHistoricalReference } from './templates/development-viceroy-information.mjs';

const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

function updateManagedSeo(html, record) {
  if (!VERIFIED_STATUSES.has(record.contentStatus)) return html;
  const description = escapeHtml(`${record.title}. ${record.summary}`);
  return html
    .replace(/<meta name="description" content="[^"]*" data-seo="managed">/i, `<meta name="description" content="${description}" data-seo="managed">`)
    .replace(/<meta property="og:description" content="[^"]*" data-seo="managed">/i, `<meta property="og:description" content="${description}" data-seo="managed">`);
}

function syncVerifiedCatalogCard(html, record) {
  if (!VERIFIED_STATUSES.has(record.contentStatus)) return html;
  const route = record.route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cardPattern = new RegExp(`<article class="card"[^>]*><a href="${route}">[\\s\\S]*?<\\/article>`, 'i');
  const card = html.match(cardPattern)?.[0];
  if (!card) throw new Error(`Catalogue card missing for ${record.route}`);
  const displayLocation = record.eyebrow.split('·').at(-1).trim();
  const catalogLocation = record.catalogLocation || displayLocation;
  const nextCard = card
    .replace(/data-kind="[^"]*"/, `data-kind="${escapeHtml(catalogLocation)}"`)
    .replace(/<img\b[^>]*>/i, '<img src="https://media.molinagroup.co/shared/editorial-image-4.1a3e1fac84fa8557.jpg" alt="Illustrative architecture image" loading="lazy" decoding="async"/>')
    .replace(/<span class="sample">[^<]*<\/span>/i, `<span class="sample">${escapeHtml(displayLocation)}</span>`)
    .replace(/<div class="listing-meta">[\s\S]*?<\/div>/i, `<div class="listing-meta">${escapeHtml(record.summary)}</div>`)
    // The licensed editorial image stands in for unavailable project photography; label it visibly (same
    // "Illustrative image" pattern as assets/development-card-images.js) so it is never read as a project photo.
    .replace(/(?:<span class="sample">Illustrative image<\/span>)?(<span class="arrow">)/i, '<span class="sample">Illustrative image</span>$1');
  return html.replace(cardPattern, nextCard);
}

const { bySlug: mediaBySlug } = loadDevelopmentMedia();
const manifestPath = 'data/new-development-projects.json';
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const factsModel = JSON.parse(fs.readFileSync('data/new-development-project-facts.json', 'utf8'));
const referenceRoute = 'development-viceroy-residences.html';
if (manifest.status !== 'source-snapshot-review-only' || manifest.records.length !== 19 || factsModel.status !== 'source-snapshot-review-only' || factsModel.records.length !== 19) {
  throw new Error('TPL-05 requires the preserved source snapshot of exactly 19 named non-reference project routes.');
}

const routes = new Set();
const factsByRoute = new Map(factsModel.records.map((record) => [record.route, record]));
const safeRoute = (route) => /^development-[a-z0-9-]+\.html$/.test(route) && route !== referenceRoute;
const results = [];

for (const record of manifest.records) {
  if (!mediaBySlug[record.slug]) continue;
  if (!safeRoute(record.route) || routes.has(record.route)) throw new Error(`Invalid or duplicate TPL-05 route: ${record.route}`);
  routes.add(record.route);
  if (!record.title || !record.summary || !Array.isArray(record.panels) || !record.panels.length) {
    throw new Error(`Incomplete preserved source data for ${record.route}`);
  }
  const original = fs.readFileSync(record.route, 'utf8');
  const structuredFacts = factsByRoute.get(record.route);
  if (!structuredFacts?.facts?.length) throw new Error(`Structured Project Facts are missing for ${record.route}`);
  const rendered = renderDevelopmentMain(original, { ...record, structuredFacts: structuredFacts.facts });
  fs.writeFileSync(record.route, applyProjectMedia(updateManagedSeo(rendered.html, record), mediaBySlug[record.slug], record.slug, record.title));
  results.push({
    route: record.route,
    title: record.title,
    templateId: developmentTemplate.id,
    templateVersion: Number(developmentTemplate.version),
    components: [...new Set([...rendered.components.filter(x=>x!=='gallery'), ...(mediaBySlug[record.slug].some(x=>(x.displayRole||x.role)==='gallery')?['gallery']:[]), ...(mediaBySlug[record.slug].some(x=>(x.displayRole||x.role)==='floorplans')?['floorplans']:[]), ...(mediaBySlug[record.slug].some(x=>x.role==='brochures')?['brochures']:[])])],
    sourcePanels: record.panels.map((panel) => panel.heading),
    facts: structuredFacts.facts,
    preservedAddress: Boolean(record.verifiedAddress),
    locationDisplay: rendered.location || null,
    heroMedia: 'r2-verified-desktop-and-mobile',
  });
}

const catalogPath = 'developments.html';
let catalogHtml = fs.readFileSync(catalogPath, 'utf8');
for (const record of manifest.records.filter(r=>mediaBySlug[r.slug])) catalogHtml = syncVerifiedCatalogCard(catalogHtml, record);
fs.writeFileSync(catalogPath, applyCatalogueMedia(syncCatalogueLocationOptions(sanitizeHistoricalCatalogueCard(catalogHtml)), mediaBySlug).html);

const referenceHtml = fs.readFileSync(referenceRoute, 'utf8');
fs.writeFileSync(referenceRoute, sanitizeHistoricalReference(annotateReferenceMain(referenceHtml)));
const referenceMain = fs.readFileSync(referenceRoute, 'utf8').match(/<main\b[^>]*>/i)?.[0];
if (!referenceMain?.includes(`data-template-id="${developmentTemplate.id}"`)) {
  throw new Error('Viceroy reference could not be associated with the common template contract.');
}

const report = {
  task: 'TPL-05-IMPLEMENTATION',
  status: 'AWAITING_TARGETED_BROWSER_QA',
  template: developmentTemplate,
  reference: { route: referenceRoute, role: 'approved source template; visible design and content unchanged' },
  adaptedRoutes: results.length,
  allRoutes: results.length + 1,
  results,
};
fs.mkdirSync('artifacts/qa/IMPLEMENTATION-COMPLETION', { recursive: true });
fs.writeFileSync('artifacts/qa/IMPLEMENTATION-COMPLETION/TPL-05-IMPLEMENTATION-RESULTS.json', `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ status: report.status, adaptedRoutes: report.adaptedRoutes, allRoutes: report.allRoutes, template: report.template.id, version: report.template.version }));

await import('./retire-development-routes.mjs');
