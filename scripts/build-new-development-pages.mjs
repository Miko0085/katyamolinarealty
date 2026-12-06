import fs from 'node:fs';
import { annotateReferenceMain, developmentTemplate, renderDevelopmentMain } from './templates/development-viceroy-information.mjs';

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
  if (!safeRoute(record.route) || routes.has(record.route)) throw new Error(`Invalid or duplicate TPL-05 route: ${record.route}`);
  routes.add(record.route);
  if (!record.title || !record.summary || !Array.isArray(record.panels) || !record.panels.length) {
    throw new Error(`Incomplete preserved source data for ${record.route}`);
  }
  const original = fs.readFileSync(record.route, 'utf8');
  const structuredFacts = factsByRoute.get(record.route);
  if (!structuredFacts?.facts?.length) throw new Error(`Structured Project Facts are missing for ${record.route}`);
  const rendered = renderDevelopmentMain(original, { ...record, structuredFacts: structuredFacts.facts });
  fs.writeFileSync(record.route, rendered.html);
  results.push({
    route: record.route,
    title: record.title,
    templateId: developmentTemplate.id,
    templateVersion: Number(developmentTemplate.version),
    components: rendered.components,
    sourcePanels: record.panels.map((panel) => panel.heading),
    facts: structuredFacts.facts,
    preservedAddress: Boolean(record.verifiedAddress),
    locationDisplay: rendered.location || null,
    heroMedia: 'neutral-placeholder-no-project-photo-substituted',
  });
}

const referenceHtml = fs.readFileSync(referenceRoute, 'utf8');
fs.writeFileSync(referenceRoute, annotateReferenceMain(referenceHtml));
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
