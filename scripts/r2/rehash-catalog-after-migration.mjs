#!/usr/bin/env node
/* INTEGRATION-001: after the R2 media URL migration, English <main> sources of catalog routes change only by media URL
 * replacement, which makes their stored sourceHash stale. For each stale entry this script proves the change is exactly
 * the migration (the migration rules applied to the committed <main> reproduce the current <main> byte for byte) and
 * only then updates sourceHash. Any other source change is reported and left for review.
 *   node scripts/r2/rehash-catalog-after-migration.mjs <git-ref-before-migration> [--check]
 */
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRules, rewrite } from './apply-media-urls.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ref = process.argv[2];
const check = process.argv.includes('--check');
if (!ref) throw new Error('usage: rehash-catalog-after-migration.mjs <git-ref> [--check]');
const catalogPath = path.join(root, 'assets/content-locales.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const registry = JSON.parse(fs.readFileSync(path.join(root, 'data/media-registry.json'), 'utf8'));
const verified = new Set(registry.objects.filter((o) => o.uploadStatus === 'VERIFIED').map((o) => o.mediaId));
const rules = buildRules(JSON.parse(fs.readFileSync(path.join(root, 'data/media-url-map.json'), 'utf8')).entries.filter((e) => verified.has(e.mediaId)));
const mainOf = (html) => html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? null;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const updated = []; const review = [];
for (const [route, entry] of Object.entries(catalog)) {
  const current = mainOf(fs.readFileSync(path.join(root, route), 'utf8'));
  if (sha(current) === entry.sourceHash) continue;
  let before;
  try { before = mainOf(execFileSync('git', ['show', `${ref}:${route}`], { cwd: root, maxBuffer: 1 << 26 }).toString()); } catch { review.push(`${route}: not in ${ref}`); continue; }
  if (sha(before) !== entry.sourceHash) { review.push(`${route}: ${ref} main does not match stored hash`); continue; }
  if (rewrite(route, before, rules).out !== current) { review.push(`${route}: change is not limited to the media migration`); continue; }
  updated.push(route);
  if (!check) entry.sourceHash = sha(current);
}
if (!check && updated.length) fs.writeFileSync(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');
console.log(`${check ? 'WOULD_UPDATE' : 'UPDATED'} ${updated.length}: ${updated.join(', ')}`);
for (const r of review) console.error(`REVIEW ${r}`);
process.exitCode = review.length ? 1 : 0;
