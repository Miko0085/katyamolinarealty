// Applies verified project source files (data/new-developments/<slug>.json, schema_version 1) to the existing
// TPL-05 data: the project record in data/new-development-projects.json and its row in data/new-development-project-facts.json.
// Then run: node scripts/build-new-development-pages.mjs  (renders pages, SEO description and catalogue cards).
//   node scripts/apply-project-source-updates.mjs            apply every file with content_status "sources-verified"
//   node scripts/apply-project-source-updates.mjs <slug>...  apply only the named projects
// Deterministic and idempotent: the same input produces byte-identical data files.
// Files with content_status "official-sources-verified" (St. Regis Brickell) were applied by hand earlier and are skipped.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECTS = 'data/new-development-projects.json';
const FACTS = 'data/new-development-project-facts.json';
const SOURCES = 'data/new-developments';
const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
const joinNames = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);

export function validateSource(src) {
  const errors = [];
  if (src.schema_version !== 1) errors.push('schema_version must be 1');
  for (const k of ['project_id', 'slug', 'route', 'content_status', 'verified_at', 'source_facts', 'source_urls', 'translatable_fields']) if (src[k] == null) errors.push(`missing ${k}`);
  if (src.route !== `development-${src.slug}.html`) errors.push('route must be development-<slug>.html');
  const f = src.source_facts || {};
  if (!f.location) errors.push('source_facts.location required');
  if (!Array.isArray(f.developers) || !f.developers.length) errors.push('source_facts.developers required');
  for (const n of ['stories', 'residences']) if (f[n] != null && !(Number.isInteger(f[n]) && f[n] > 0)) errors.push(`source_facts.${n} must be a positive integer`);
  if (!src.translatable_fields?.summary) errors.push('translatable_fields.summary required');
  if (!Array.isArray(src.source_urls) || !src.source_urls.length || src.source_urls.some((u) => !/^https:\/\//.test(u))) errors.push('source_urls must be https URLs');
  return errors;
}

export function factRows(f) {
  const rows = [['Location', f.location], ['Address', f.address], ['Status', f.status], ['Configuration', f.configuration],
    ['Stories', f.stories], ['Residences', f.residences], ['Residence types', Array.isArray(f.residence_types) ? f.residence_types.join(', ') : f.residence_types]];
  return rows.filter(([, v]) => v != null && v !== '').map(([label, v]) => ({ label, value: String(v), sourceText: `${label}: ${v}` }));
}

export function teamLines(f) {
  return [f.developers?.length && `Developers: ${joinNames(f.developers)}`, f.architect && `Architecture: ${f.architect}`,
    f.interior_architect && `Interiors: ${f.interior_architect}`, f.landscape_architect && `Landscape: ${f.landscape_architect}`].filter(Boolean);
}

export function applySource(record, src, catalogKind) {
  const f = src.source_facts; const t = src.translatable_fields;
  const panels = record.panels.map((p) => ({ ...p }));
  const find = (re) => panels.findIndex((p) => re.test(p.heading));
  const overview = { heading: record.title, html: `<span class="sample">Project overview · Sources verified</span><h3>${esc(record.title)}</h3><p>${esc(t.summary)}</p><p>Location: ${esc(f.location)}</p><p class="demo-label">${esc(t.source_notice)}</p>` };
  panels[0] = overview;
  const factsPanel = { heading: 'Project facts', html: `<h3>Project facts</h3>${list(factRows(f).filter((r) => r.label !== 'Location').map((r) => `${r.label}: ${r.value}`))}` };
  const fi = find(/^project facts$/i); if (fi >= 0) panels[fi] = factsPanel; else panels.splice(1, 0, factsPanel);
  if (t.amenities?.length) {
    const ai = find(/amenities/i);
    const existing = ai >= 0 ? [...panels[ai].html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].replace(/&amp;/g, '&')) : [];
    const items = [...t.amenities, ...existing.filter((e) => !t.amenities.includes(e))];
    const panel = { heading: 'Selected amenities & features', html: `<h3>Selected amenities &amp; features</h3>${list(items)}` };
    if (ai >= 0) panels[ai] = panel; else panels.splice(2, 0, panel);
  }
  const team = { heading: 'Developer & design', html: `<h3>Developer &amp; design</h3>${list(teamLines(f))}` };
  const ti = find(/developer|design|architect/i);
  if (ti >= 0) panels[ti] = team; else { const pi = find(/photography|documents/i); panels.splice(pi >= 0 ? pi : panels.length, 0, team); }
  const pi = find(/photography|documents/i);
  const mediaNote = src.media_rights?.note || 'Project imagery is pending documented reuse authorization.';
  if (pi >= 0) panels[pi] = { heading: panels[pi].heading, html: `<h3>Project photography &amp; documents</h3><p>${esc(mediaNote)}</p>` };
  return {
    ...record,
    eyebrow: `MOLINA GROUP · ${f.location}`,
    projectId: src.project_id, slug: src.slug, catalogLocation: catalogKind || record.catalogLocation || f.location,
    contentStatus: src.content_status, summary: t.summary, panels,
    sourceNotice: t.source_notice,
    sourceSnapshot: `Updated from developer, architect and trade-press sources on ${src.verified_at}. Figures on which sources disagree are omitted.`,
    ...(f.address ? { verifiedAddress: f.address } : {}),
    sourceUrls: src.source_urls, contentHash: src.content_hash,
    translatableFields: ['title', 'summary', 'sourceNotice', 'panels'],
    mediaUrls: (src.media_urls || []).map((m) => m.url || m),
    mediaRights: src.media_rights?.status || 'BLOCKED_PENDING_DOCUMENTED_REUSE_AUTHORIZATION',
    translationStatus: src.translation_status,
  };
}

function catalogKinds() {
  const html = fs.readFileSync('developments.html', 'utf8');
  return new Map([...html.matchAll(/<article class="card" data-kind="([^"]*)"><a href="(development-[^"]+)">/g)].map((m) => [m[2], m[1]]));
}

export function run(only = []) {
  const projects = JSON.parse(fs.readFileSync(PROJECTS, 'utf8'));
  const facts = JSON.parse(fs.readFileSync(FACTS, 'utf8'));
  const kinds = catalogKinds();
  const applied = [];
  for (const file of fs.readdirSync(SOURCES).filter((n) => n.endsWith('.json')).sort()) {
    const src = JSON.parse(fs.readFileSync(path.join(SOURCES, file), 'utf8'));
    if (only.length && !only.includes(src.slug)) continue;
    if (src.content_status !== 'sources-verified') continue;
    const errors = validateSource(src);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    const i = projects.records.findIndex((r) => r.route === src.route);
    if (i < 0) throw new Error(`${file}: no existing record for ${src.route}. New projects need a base page and record first (docs/NEW_PROJECT_INPUT_FORMAT.md).`);
    projects.records[i] = applySource(projects.records[i], src, kinds.get(src.route));
    const fi = facts.records.findIndex((r) => r.route === src.route);
    const row = { route: src.route, sourcePanel: 'Project facts', facts: factRows(src.source_facts) };
    if (fi >= 0) facts.records[fi] = row; else facts.records.push(row);
    applied.push(src.slug);
  }
  fs.writeFileSync(PROJECTS, JSON.stringify(projects, null, 2) + '\n');
  fs.writeFileSync(FACTS, JSON.stringify(facts, null, 2) + '\n');
  return applied;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const applied = run(process.argv.slice(2));
  console.log(`applied ${applied.length}: ${applied.join(', ')}`);
}
