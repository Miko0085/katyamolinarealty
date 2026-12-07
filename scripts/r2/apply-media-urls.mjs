// Deterministic migration: local media paths -> R2 public URLs, driven only by data/media-url-map.json + registry.
// Only objects whose public verification passed (uploadStatus VERIFIED) are applied.
//   node scripts/r2/apply-media-urls.mjs                       plan for task scope (no writes)
//   node scripts/r2/apply-media-urls.mjs --assume-verified     plan as if every object were verified (never writes)
//   node scripts/r2/apply-media-urls.mjs --write               apply to task scope (non-protected files)
//   node scripts/r2/apply-media-urls.mjs --write --scope integration   apply to all files, on the merged repository
//     after L10N-001 integration (includes ES/RU pages, shared header/footer and shared runtime).
// Idempotent: rewritten URLs no longer match any rule, so a second run changes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SKIP_DIRS = new Set(['node_modules', '.git', 'artifacts', 'tests', 'docs', '.github']);
const SOURCE_EXT = /\.(html|css|js|mjs|json)$/;
const PIPELINE_OWN = new Set(['data/media-rights.json', 'data/media-registry.json', 'data/media-url-map.json']);
// Protected in this worktree (L10N-001 / shared layout / design system). Applied only with --scope integration.
export const PROTECTED = [
  /^es\//, /^ru\//, /^assets\/i18n\.js$/, /^assets\/content-locales\.json$/, /^LOCALIZATION\.md$/,
  /^scripts\/build-localized-pilots\.mjs$/, /^scripts\/sync-global-layout\.mjs$/, /^assets\/site\.js$/,
  /^assets\/(site|typography|global-navigation)\.css$/,
];
const SELF = '(?:https?://(?:miko0085\\.github\\.io/katyamolinarealty|(?:www\\.)?molinagroup\\.co)/)?';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(full, out); } else out.push(path.relative(ROOT, full).split(path.sep).join('/'));
  }
  return out;
}

export function buildRules(entries) {
  const rules = [];
  for (const e of entries) {
    const name = path.posix.basename(e.localPath);
    const dir = path.posix.dirname(e.localPath); // assets
    // 1. Full path forms: assets/x, ../assets/x, ./assets/x, and absolute self-host URLs.
    rules.push({ id: 'path', name, re: new RegExp(`(?<=["'(\\s=,]|^)${SELF}(?:\\.{1,2}/)*${esc(dir)}/${esc(name)}(?![\\w.-])`, 'g'), to: e.publicUrl });
    // 2. Stylesheets inside assets/ referencing siblings: url(x) / url('x').
    rules.push({ id: 'css-sibling', name, cssOnly: true, re: new RegExp(`url\\(\\s*(["']?)${esc(name)}\\1\\s*\\)`, 'g'), to: `url($1${e.publicUrl}$1)` });
    // 3. Runtime artwork map in site.js ('assets/'+artwork): bare quoted names.
    rules.push({ id: 'artwork-map', name, artworkOnly: true, re: new RegExp(`(?<=:)'${esc(name)}'`, 'g'), to: `'${e.publicUrl}'` });
    // 4. Runtime URL builders (L10N-001): assetUrl('x') / new URL('x', document.currentScript.src). Both return an
    //    absolute URL unchanged, so a quoted bare name can become the R2 URL in scripts that resolve names this way.
    rules.push({ id: 'runtime-url', name, runtimeOnly: true, re: new RegExp(`(?<=['"])${esc(name)}(?=['"])`, 'g'), to: e.publicUrl });
  }
  return rules;
}

export function rewrite(file, text, rules) {
  let out = text; const hits = [];
  const isAssetCss = /^assets\/[^/]+\.css$/.test(file);
  const hasArtwork = out.includes("'assets/'+artwork");
  const resolvesRuntimeNames = /^assets\/[^/]+\.js$/.test(file) && (out.includes('assetUrl(') || out.includes('document.currentScript.src'));
  for (const r of rules) {
    if (r.cssOnly && !isAssetCss) continue;
    if (r.artworkOnly && !hasArtwork) continue;
    if (r.runtimeOnly && !resolvesRuntimeNames) continue;
    let n = 0;
    out = out.replace(r.re, (...m) => { n += 1; return r.to.split('$1').join(typeof m[1] === 'string' ? m[1] : ''); });
    if (n) hits.push({ rule: r.id, name: r.name, count: n });
  }
  if (hasArtwork && hits.some((h) => h.rule === 'artwork-map')) {
    out = out.replace("'assets/'+artwork", "(artwork.indexOf('://')>0?'':'assets/')+artwork");
    hits.push({ rule: 'artwork-prefix', name: 'site.js', count: 1 });
  }
  return { out, hits };
}

export function run({ write = false, scope = 'task', assumeVerified = false } = {}) {
  if (write && assumeVerified) throw new Error('--assume-verified is plan-only.');
  const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/media-url-map.json'), 'utf8'));
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/media-registry.json'), 'utf8'));
  const verified = new Set(registry.objects.filter((o) => o.uploadStatus === 'VERIFIED').map((o) => o.mediaId));
  const usable = map.entries.filter((e) => assumeVerified || verified.has(e.mediaId));
  const rules = buildRules(usable);
  const files = walk(ROOT).filter((f) => SOURCE_EXT.test(f) && !PIPELINE_OWN.has(f) && !f.startsWith('scripts/r2/'));
  const report = { scope, write, assumeVerified, usableObjects: new Set(usable.map((e) => e.mediaId)).size, files: [], protectedPending: [] };
  for (const f of files) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const { out, hits } = rewrite(f, text, rules);
    if (!hits.length) continue;
    const isProtected = PROTECTED.some((re) => re.test(f));
    const row = { file: f, replacements: hits.reduce((n, h) => n + h.count, 0), hits };
    if (isProtected && scope !== 'integration') { report.protectedPending.push(row); continue; }
    report.files.push(row);
    if (write && out !== text) fs.writeFileSync(path.join(ROOT, f), out);
  }
  report.totals = { files: report.files.length, replacements: report.files.reduce((n, r) => n + r.replacements, 0),
    protectedFiles: report.protectedPending.length, protectedReplacements: report.protectedPending.reduce((n, r) => n + r.replacements, 0) };
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const scope = a.includes('--scope') ? a[a.indexOf('--scope') + 1] : 'task';
  const report = run({ write: a.includes('--write'), scope, assumeVerified: a.includes('--assume-verified') });
  const out = path.join(ROOT, 'artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/media-pipeline', `url-migration-${report.write ? 'applied' : 'plan'}-${scope}${report.assumeVerified ? '-assume-verified' : ''}.json`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ ...report.totals, usableObjects: report.usableObjects, report: path.relative(ROOT, out) }, null, 2));
}
