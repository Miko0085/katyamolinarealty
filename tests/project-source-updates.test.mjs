import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import { applySource, factRows, teamLines, validateSource } from '../scripts/apply-project-source-updates.mjs';

const projects = JSON.parse(fs.readFileSync('data/new-development-projects.json', 'utf8'));
const facts = JSON.parse(fs.readFileSync('data/new-development-project-facts.json', 'utf8'));
const sources = fs.readdirSync('data/new-developments').filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(`data/new-developments/${f}`, 'utf8')));
const catalog = fs.readFileSync('developments.html', 'utf8');

test('every existing generated project has a verified source file and verified record', () => {
  assert.equal(projects.records.length, 19);
  for (const r of projects.records) {
    const src = sources.find((s) => s.route === r.route);
    assert.ok(src, `source file for ${r.route}`);
    assert.ok(['official-sources-verified', 'sources-verified'].includes(r.contentStatus), r.route);
    assert.equal(r.contentHash, src.content_hash, r.route);
  }
});

test('source files validate and their content hash is reproducible', () => {
  for (const s of sources.filter((x) => x.content_status === 'sources-verified')) {
    assert.deepEqual(validateSource(s), [], s.slug);
    const h = crypto.createHash('sha256').update(JSON.stringify({ source_facts: s.source_facts, translatable_fields: s.translatable_fields })).digest('hex');
    assert.equal(h, s.content_hash, s.slug);
  }
});

test('structured facts model matches the source facts exactly', () => {
  for (const s of sources.filter((x) => x.content_status === 'sources-verified')) {
    assert.deepEqual(facts.records.find((f) => f.route === s.route).facts, factRows(s.source_facts), s.slug);
  }
});

test('figures removed for source disagreement do not reappear', () => {
  const page = (slug) => fs.readFileSync(`development-${slug}.html`, 'utf8');
  assert.doesNotMatch(page('icon-beach-hollywood'), /40,000 sq ft/);
  assert.doesNotMatch(page('ora-by-casa-tua'), /Stories<\/dt>|540 units/);
  assert.match(page('villa-miami'), /710 NE 29th Street/);
  assert.doesNotMatch(page('villa-miami'), /700 NE 29th/);
  assert.match(page('mercedes-benz-places'), /Interiors: Woods Bagot/);
});

test('verified catalogue cards use the licensed illustrative R2 image, never an MLS hotlink', () => {
  for (const r of projects.records) {
    const card = catalog.match(new RegExp(`<article class="card"[^>]*><a href="${r.route}">[\\s\\S]*?<\\/article>`))[0];
    assert.match(card, /src="https:\/\/media\.molinagroup\.co\/shared\/editorial-image-4\.1a3e1fac84fa8557\.jpg"/, r.route);
    assert.doesNotMatch(card, /cdn\.lofty\.com|data-project-reference-image/, r.route);
    assert.ok(card.includes(r.summary.replaceAll('&', '&amp;').replaceAll("'", '&#39;')), `${r.route} summary`);
  }
});

test('catalogue filter values are preserved', () => {
  for (const r of projects.records) assert.ok(catalog.includes(`<article class="card" data-kind="${r.catalogLocation}"><a href="${r.route}">`), r.route);
});

test('validator rejects incomplete input', () => {
  assert.ok(validateSource({ schema_version: 1, slug: 'x', route: 'x.html', source_facts: {}, source_urls: ['http://x'], translatable_fields: {} }).length >= 4);
  assert.ok(validateSource({ schema_version: 1, project_id: 'nd-x', slug: 'x', route: 'development-x.html', content_status: 'sources-verified', verified_at: 'd',
    source_facts: { location: 'L', developers: ['D'], stories: 'many' }, source_urls: ['https://x'], translatable_fields: { summary: 's' } }).some((e) => /stories/.test(e)));
});

test('applySource is pure and keeps title, route and lead-form panels', () => {
  const r = projects.records.find((x) => x.slug === 'the-rider');
  const s = sources.find((x) => x.slug === 'the-rider');
  const once = applySource(r, s, r.catalogLocation);
  assert.deepEqual(applySource(once, s, r.catalogLocation), once);
  assert.equal(once.title, r.title);
  assert.equal(once.route, r.route);
  assert.deepEqual(teamLines(s.source_facts), ['Developers: Rilea Group and Ciprés', 'Architecture: Deforma Studio', 'Interiors: RADYCA']);
});
