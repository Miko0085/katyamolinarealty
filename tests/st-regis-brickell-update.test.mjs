import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';

const page = fs.readFileSync('development-st-regis-brickell.html', 'utf8');
const catalog = fs.readFileSync('developments.html', 'utf8');
const model = JSON.parse(fs.readFileSync('data/new-developments/st-regis-brickell.json', 'utf8'));

test('removes legacy two-tower facts from current rendered content', () => {
  for (const legacy of ['William:', 'Astor:', 'Astor towers', 'William and Astor']) {
    assert.equal(page.includes(legacy), false, legacy);
    assert.equal(catalog.includes(legacy), false, legacy);
  }
});

test('renders current verified project facts and media state', () => {
  for (const expected of [
    'data-project-status="official-sources-verified"',
    '1809 Brickell Avenue',
    '<dd>154</dd>',
    '<dd>48</dd>',
    'media-rights-review',
    'South Brickell',
  ]) assert.match(page, new RegExp(expected));
});

test('updates the catalogue without an unlicensed project hotlink', () => {
  const card = catalog.match(/<article class="card"[^>]*><a href="development-st-regis-brickell\.html">[\s\S]*?<\/article>/)?.[0];
  assert.ok(card);
  assert.match(card, /data-kind="Brickell"/);
  assert.match(card, /<span class="sample">South Brickell<\/span>/);
  // Owner-licensed illustrative image: local path before the R2 migration, its content-hashed R2 object after it.
  assert.match(card, /src="(assets\/image-4\.jpg|https:\/\/media\.molinagroup\.co\/shared\/editorial-image-4\.1a3e1fac84fa8557\.jpg)"/);
  assert.doesNotMatch(card, /data-project-reference-image/);
});

test('preserves localization handoff metadata and deterministic content hash', () => {
  assert.equal(model.project_id, 'nd-st-regis-brickell');
  assert.equal(model.slug, 'st-regis-brickell');
  const canonical = JSON.stringify({
    source_facts: model.source_facts,
    translatable_fields: model.translatable_fields,
    media_urls: model.media_urls,
  });
  assert.equal(model.content_hash, createHash('sha256').update(canonical).digest('hex'));
  assert.equal(model.translation_status.en, 'source_updated');
  assert.equal(model.translation_status.es, 'pending_l10n_integration');
  assert.equal(model.translation_status.ru, 'pending_l10n_integration');
});
