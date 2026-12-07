// Unified media pipeline for the public site (one pipeline for every R2 media upload).
//   node scripts/r2/media-pipeline.mjs inventory   -> artifacts/.../media-pipeline/media-inventory.json
//   node scripts/r2/media-pipeline.mjs plan        -> data/media-registry.json + data/media-url-map.json
//   node scripts/r2/media-pipeline.mjs upload [--dry-run]   sequential, quota-guarded, resumable, no overwrite
//   node scripts/r2/media-pipeline.mjs verify      -> public HTTP status / Content-Type / size / SHA-256 per object
// Credentials come only from the shared file via r2-env.mjs; nothing secret is written or printed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CLASSIFICATIONS, MIME_BY_EXT, NEVER_UPLOAD_EXT, REGISTRY_SCHEMA, UPLOADABLE_EXT, externalIdFor, extOf, imageDimensions,
  isAllowedPrefix, mediaIdFor, objectKeyFor, publicUrlFor, sha256, validateMime, validateRegistry,
} from './media-lib.mjs';
import { loadCredentials, loadR2Config } from './r2-env.mjs';
import { clientFromCredentials } from './r2-s3.mjs';
import { applyBucketFloor, evaluateSessionUpload, fetchCloudflareAccountUsage, formatGb } from './storage-quota-guard.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT_DIR = path.join(ROOT, 'artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/media-pipeline');
const RELEASE_DIR = 'D:/Katya Molina/PRODUCTION-DEPLOYMENT/releases/65b9b92c1e28711163cd976a4067d3e0416c8692/site';
const ALLOWLIST = 'D:/Katya Molina/PRODUCTION-DEPLOYMENT/release-allowlist.txt';
const LOFTY_BASE = 'https://cdn.lofty.com/image/fs/844749470647585/website/93101/sitebuild/mls-listing/';
const SKIP_DIRS = new Set(['node_modules', '.git', 'artifacts', 'tests', 'docs', '.github']);
const SOURCE_EXT = new Set(['html', 'css', 'js', 'mjs', 'json']);
const PIPELINE_OWN = new Set(['data/media-rights.json', 'data/media-registry.json', 'data/media-url-map.json']);
const MEDIA_EXT_RE = '(?:jpe?g|png|webp|avif|gif|svg|pdf|mp4|webm)';

const outDir = (config) => (config.upload.outDir ? path.resolve(ROOT, config.upload.outDir) : OUT_DIR);
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJson = (p, data) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n'); };

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (!SKIP_DIRS.has(entry.name)) walk(full, out); } else out.push(full);
  }
  return out;
}

function publicPages() {
  if (!fs.existsSync(ALLOWLIST)) return null;
  return new Set(fs.readFileSync(ALLOWLIST, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#') && l.endsWith('.html')));
}

// Where a reference lives decides whether it is public, review-only, or a generator/data input.
function sourceContext(file, pages) {
  if (file.startsWith('assets/')) return 'runtime-asset';
  if (file.startsWith('scripts/')) return 'generator';
  if (file.startsWith('data/')) return 'source-data';
  if (file.startsWith('templates/')) return 'template';
  if (file.endsWith('.html')) return pages && !pages.has(file) ? 'review-page' : 'public-page';
  return file.endsWith('.css') ? 'stylesheet' : 'other';
}

function refKind(text, index, file) {
  const before = text.slice(Math.max(0, index - 60), index).toLowerCase();
  if (/srcset=["'][^"']*$/.test(before)) return 'srcset';
  if (/url\(\s*["']?$/.test(before)) return /style=["'][^"']*$/.test(before) ? 'inline-style' : 'css-url';
  if (/(?:content)=["']$/.test(before)) return 'meta';
  if (/(?:src|poster|data-[a-z-]+)=["']$/.test(before)) return 'html-attribute';
  if (/href=["']$/.test(before)) return 'link';
  if (file.endsWith('.json')) return 'json';
  if (/\.(m?js)$/.test(file)) return 'js-string';
  if (file.endsWith('.html')) return /<script[\s\S]*$/i.test(text.slice(Math.max(0, index - 4000), index)) && !/<\/script>[\s\S]*$/i.test(text.slice(Math.max(0, index - 4000), index)) ? 'inline-script' : 'html-text';
  return 'text';
}

export function inventory({ write = true, rights = readJson(path.join(ROOT, 'data/media-rights.json')) } = {}) {
  const pages = publicPages();
  const files = walk(ROOT).map(rel);
  const localMedia = files.filter((f) => UPLOADABLE_EXT.has(extOf(f)) || ['ttf', 'otf', 'woff', 'woff2'].includes(extOf(f)));
  const basenames = new Map();
  for (const f of localMedia) {
    const b = path.posix.basename(f);
    if (!basenames.has(b)) basenames.set(b, []);
    basenames.get(b).push(f);
  }
  const usage = new Map(); // target -> { target, type, refs: Map(file -> {kinds:Set,count,context}) }
  const addRef = (target, type, file, kind, context) => {
    if (!usage.has(target)) usage.set(target, { target, type, refs: new Map() });
    const refs = usage.get(target).refs;
    if (!refs.has(file)) refs.set(file, { file, context, kinds: new Set(), count: 0 });
    const r = refs.get(file); r.kinds.add(kind); r.count += 1;
  };
  const nameRe = new RegExp(`(?:[A-Za-z0-9_./:-]*/)?(${[...basenames.keys()].map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![A-Za-z0-9_-])`, 'g');
  const remoteRe = new RegExp(`https?://[^\\s"'()<>\\\\\`]+?\\.${MEDIA_EXT_RE}(?:\\?[^\\s"'()<>\\\\\`]*)?(?=[\\s"'()<>\\\\\`]|$)`, 'gi');
  const loftyFragRe = /(?<![/\w])(\d{8}\/w\d+_[0-9a-f-]{36}\.jpg)/g;
  const selfHosts = rights.selfHosts;
  // References already migrated to R2 public URLs still count as uses of their local source file,
  // so re-running inventory/plan after the URL migration keeps every object (no silent registry loss).
  const migrated = new Map();
  try {
    const reg = readJson(path.join(ROOT, 'data/media-registry.json'));
    for (const o of reg.objects || []) migrated.set(o.publicUrl, o.localPaths[0]);
  } catch { /* first run: no registry yet */ }

  for (const file of files.filter((f) => SOURCE_EXT.has(extOf(f)) && !PIPELINE_OWN.has(f) && !f.startsWith('scripts/r2/'))) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const context = sourceContext(file, pages);
    for (const m of text.matchAll(nameRe)) {
      const full = m[0];
      if (/^https?:\/\//.test(full) && !selfHosts.some((h) => full.includes(h))) continue; // remote file with same basename
      const candidates = basenames.get(m[1]);
      const target = candidates.find((c) => full.endsWith(c)) || candidates[0];
      addRef(target, 'local', file, refKind(text, m.index, file), context);
    }
    for (const m of text.matchAll(remoteRe)) {
      const url = m[0].replace(/&amp;/g, '&');
      if (selfHosts.some((h) => url.includes(h))) continue; // resolved through the local basename pass
      addRef(url, 'remote', file, refKind(text, m.index, file), context);
    }
    if (text.includes(LOFTY_BASE)) for (const m of text.matchAll(loftyFragRe)) addRef(LOFTY_BASE + m[1], 'remote', file, 'js-generated', context);
    for (const [url, local] of migrated) {
      let at = text.indexOf(url);
      while (at >= 0) { addRef(local, 'local', file, refKind(text, at, file), context); at = text.indexOf(url, at + url.length); }
    }
  }

  const items = [];
  const byHash = new Map();
  for (const f of localMedia.sort()) {
    const buf = fs.readFileSync(path.join(ROOT, f));
    const hash = sha256(buf);
    const rule = rights.local[f];
    const u = usage.get(f);
    const refs = u ? [...u.refs.values()].map((r) => ({ ...r, kinds: [...r.kinds].sort() })) : [];
    const publicRefs = refs.filter((r) => ['public-page', 'runtime-asset', 'stylesheet'].includes(r.context));
    const mime = validateMime(f, buf);
    const dims = mime.actual ? imageDimensions(buf, mime.actual) : { width: null, height: null };
    let classification; let reason;
    if (!UPLOADABLE_EXT.has(extOf(f)) || NEVER_UPLOAD_EXT.has(extOf(f)) || rule?.notMedia) { classification = 'NOT_MEDIA'; reason = rule?.notMedia || 'Not an uploadable media type.'; }
    else if (!rule || !rights.evidence[rule.rights]) { classification = 'RIGHTS_CONFIRMATION_REQUIRED'; reason = 'No rights evidence recorded for this file.'; }
    else if (!mime.ok) { classification = 'INTERNAL_OR_REVIEW_ONLY'; reason = `MIME validation failed (extension ${mime.expected}, content ${mime.actual}).`; }
    else if (byHash.has(hash)) { classification = 'DUPLICATE'; reason = `Same SHA-256 as ${byHash.get(hash)}.`; }
    else if (rule.reviewOnly) { classification = 'INTERNAL_OR_REVIEW_ONLY'; reason = rule.reviewOnly; }
    else if (!publicRefs.length) { classification = 'INTERNAL_OR_REVIEW_ONLY'; reason = refs.length ? 'Referenced only by review pages, generators or data, not by a published route.' : 'Not referenced by any page, stylesheet, script or data file.'; }
    else { classification = 'APPROVED_FOR_PUBLIC_UPLOAD'; reason = 'Owner-approved rights and referenced by published routes.'; }
    if (!byHash.has(hash) && UPLOADABLE_EXT.has(extOf(f))) byHash.set(hash, f);
    let release = null;
    const rp = path.join(RELEASE_DIR, f);
    if (fs.existsSync(rp)) release = sha256(fs.readFileSync(rp)) === hash ? 'identical' : 'different';
    else if (fs.existsSync(RELEASE_DIR)) release = 'absent';
    items.push({ path: f, type: 'local', classification, reason, sha256: hash, bytes: buf.length, mimeType: mime.actual, ...dims,
      duplicateOf: classification === 'DUPLICATE' ? byHash.get(hash) : null, releaseArtifact: release,
      references: refs.reduce((n, r) => n + r.count, 0), referencingFiles: refs.length, publicReferences: publicRefs.reduce((n, r) => n + r.count, 0), usedBy: refs });
  }
  // A duplicate's references belong to its canonical object; a canonical file with only duplicate-side public use is still public.
  for (const it of items.filter((i) => i.classification === 'DUPLICATE')) {
    const canon = items.find((i) => i.path === it.duplicateOf);
    if (canon.classification === 'INTERNAL_OR_REVIEW_ONLY' && it.publicReferences > 0 && !rights.local[canon.path]?.reviewOnly) {
      canon.classification = 'APPROVED_FOR_PUBLIC_UPLOAD';
      canon.reason = `Owner-approved rights; published routes reference its identical copy ${it.path}.`;
    }
  }
  for (const [target, u] of usage) {
    if (u.type !== 'remote') continue;
    const host = new URL(target).host;
    const rule = rights.remoteHosts[host];
    const refs = [...u.refs.values()].map((r) => ({ ...r, kinds: [...r.kinds].sort() }));
    items.push({ path: target, type: 'remote', host, classification: rule?.classification || 'RIGHTS_CONFIRMATION_REQUIRED',
      reason: rule ? rights.evidence[rule.rights] : 'Unknown remote host; no reuse authorization documented.', rightsKey: rule?.rights || null,
      youtubeId: /\/vi(?:_webp)?\/([A-Za-z0-9_-]{11})\//.exec(target)?.[1] || null,
      references: refs.reduce((n, r) => n + r.count, 0), publicReferences: refs.filter((r) => ['public-page', 'runtime-asset'].includes(r.context)).reduce((n, r) => n + r.count, 0),
      usedBy: refs });
  }
  // Approved files from project-level media manifests (project packages stored outside the repository).
  // Entry: { path (relative to the manifest), role (hero|gallery|floorplans|brochures|videos|thumbnails), name?,
  //          rights_status: "APPROVED_FOR_PUBLIC_UPLOAD", rights_evidence: "<document or approval reference>" }.
  for (const m of rights.projectManifests || []) {
    let mf; try { mf = readJson(m.path); } catch { continue; }
    for (const f of mf.files || []) {
      const abs = path.resolve(path.dirname(m.path), f.path);
      const item = { path: abs.split(path.sep).join('/'), type: 'manifest', projectSlug: m.projectSlug, role: f.role, usedBy: [], references: 0, publicReferences: 0, duplicateOf: null, releaseArtifact: null };
      if (!fs.existsSync(abs)) { items.push({ ...item, classification: 'INTERNAL_OR_REVIEW_ONLY', reason: 'Manifest file missing on disk.' }); continue; }
      const buf = fs.readFileSync(abs); const hash = sha256(buf); const mime = validateMime(abs, buf);
      Object.assign(item, { sha256: hash, bytes: buf.length, mimeType: mime.actual, ...(mime.actual ? imageDimensions(buf, mime.actual) : { width: null, height: null }),
        rule: { prefix: `developments/${m.projectSlug}/${f.role}/`, name: f.name || path.basename(abs).replace(/\.[^.]+$/, ''), entityType: 'development', entityId: m.projectSlug, role: f.role, rights: f.rights_evidence } });
      if (f.rights_status !== 'APPROVED_FOR_PUBLIC_UPLOAD' || !f.rights_evidence) Object.assign(item, { classification: 'RIGHTS_CONFIRMATION_REQUIRED', reason: 'Manifest entry lacks approved rights status and evidence.' });
      else if (!mime.ok) Object.assign(item, { classification: 'INTERNAL_OR_REVIEW_ONLY', reason: `MIME validation failed (extension ${mime.expected}, content ${mime.actual}).` });
      else if (!isAllowedPrefix(item.rule.prefix)) Object.assign(item, { classification: 'INTERNAL_OR_REVIEW_ONLY', reason: `Role "${f.role}" is not in the agreed hierarchy.` });
      else if (byHash.has(hash)) Object.assign(item, { classification: 'DUPLICATE', duplicateOf: byHash.get(hash), reason: `Same SHA-256 as ${byHash.get(hash)}.` });
      else { Object.assign(item, { classification: 'APPROVED_FOR_PUBLIC_UPLOAD', reason: 'Approved in the project media manifest.' }); byHash.set(hash, item.path); }
      items.push(item);
    }
  }
  const summary = { localFiles: items.filter((i) => i.type === 'local').length, manifestFiles: items.filter((i) => i.type === 'manifest').length, remoteUrls: items.filter((i) => i.type === 'remote').length, byClassification: {} };
  for (const c of CLASSIFICATIONS) summary.byClassification[c] = items.filter((i) => i.classification === c).length;
  summary.releaseArtifactCheck = { identical: items.filter((i) => i.releaseArtifact === 'identical').length,
    different: items.filter((i) => i.releaseArtifact === 'different').map((i) => i.path), absent: items.filter((i) => i.releaseArtifact === 'absent').map((i) => i.path) };
  summary.referenceKinds = [...new Set(items.flatMap((i) => i.usedBy.flatMap((r) => r.kinds)))].sort();
  const result = { schemaVersion: 'molina-media-inventory/1', scannedSourceFiles: files.filter((f) => SOURCE_EXT.has(extOf(f))).length,
    publicRouteSource: pages ? `${pages.size} pages from DEPLOY-001 release allowlist` : 'allowlist unavailable', summary, items };
  if (write) writeJson(path.join(OUT_DIR, 'media-inventory.json'), result);
  return result;
}

export function plan({ inv = inventory(), config = loadR2Config(), previous = null, write = true } = {}) {
  const rights = readJson(path.join(ROOT, 'data/media-rights.json'));
  const prior = new Map((previous?.objects || []).map((o) => [o.sha256, o]));
  const objects = [];
  for (const it of inv.items.filter((i) => i.classification === 'APPROVED_FOR_PUBLIC_UPLOAD')) {
    const rule = rights.local[it.path] || it.rule;
    const dupPaths = inv.items.filter((d) => d.duplicateOf === it.path).map((d) => d.path);
    const key = objectKeyFor({ prefix: rule.prefix, name: rule.name, hash: it.sha256, ext: extOf(it.path) });
    const old = prior.get(it.sha256);
    const usages = [it, ...inv.items.filter((d) => d.duplicateOf === it.path)]
      .flatMap((x) => x.usedBy.map((u) => ({ source: u.file, context: u.context, kinds: u.kinds, count: u.count, viaPath: x.path })));
    objects.push({
      mediaId: mediaIdFor(it.sha256), entityType: rule.entityType, entityId: rule.entityId, mediaRole: rule.role,
      localPaths: [it.path, ...dupPaths], sourceUrl: null, objectKey: key, publicUrl: publicUrlFor(config.publicBaseUrl, key),
      mimeType: it.mimeType, bytes: it.bytes, width: it.width, height: it.height, sha256: it.sha256,
      rightsStatus: 'APPROVED_FOR_PUBLIC_UPLOAD', rightsEvidence: rule.rights,
      uploadStatus: old?.uploadStatus || 'PENDING', uploadedAt: old?.uploadedAt || null, verifiedAt: old?.verifiedAt || null,
      usages,
    });
  }
  // Never drop an object that is already in R2: published URLs must stay resolvable and registered.
  for (const old of previous?.objects || []) {
    if (objects.some((o) => o.sha256 === old.sha256)) continue;
    if (old.uploadStatus === 'UPLOADED' || old.uploadStatus === 'VERIFIED') objects.push({ ...old, usages: [], retainedWithoutCurrentUse: true });
  }
  objects.sort((a, b) => a.objectKey.localeCompare(b.objectKey));
  const external = inv.items.filter((i) => i.type === 'remote').map((i) => ({
    id: externalIdFor(i.path), url: i.path, host: i.host, classification: i.classification, rightsEvidence: i.rightsKey,
    youtubeId: i.youtubeId, references: i.references, sources: [...new Set(i.usedBy.map((u) => u.file))].sort(),
  })).sort((a, b) => a.url.localeCompare(b.url));
  const registry = {
    schemaVersion: REGISTRY_SCHEMA,
    bucket: config.bucket, storageClass: config.storageClass, publicBaseUrl: config.publicBaseUrl,
    keyScheme: '<hierarchy prefix><slug>.<sha256[0:16]>.<ext>; immutable, never overwritten; one object per unique SHA-256 (global dedupe)',
    cacheControl: config.upload.cacheControlImmutable,
    rightsEvidence: rights.evidence,
    objects,
    items: inv.items.filter((i) => i.type === 'local').map((i) => ({ path: i.path, classification: i.classification, reason: i.reason, sha256: i.sha256, duplicateOf: i.duplicateOf })),
    external,
    projectManifests: rights.projectManifests.map((m) => {
      let status = 'MISSING';
      try { const mf = readJson(m.path); status = mf.download?.status || mf.publication?.status || 'PRESENT'; } catch { /* keep MISSING */ }
      return { ...m, status, registryObjects: objects.filter((o) => o.entityType === 'development' && o.entityId === m.projectSlug).map((o) => o.mediaId) };
    }),
    wordpressImport: { status: 'PREPARED_NOT_IMPLEMENTED', mapping: 'objects[] -> WP attachment (guid=publicUrl, post_mime_type=mimeType, _molina_media_id=mediaId, _molina_sha256=sha256, width/height, rights meta)' },
  };
  const errors = validateRegistry(registry);
  if (errors.length) throw new Error('Registry integrity failed:\n' + errors.join('\n'));
  const urlMap = { schemaVersion: 'molina-media-url-map/1', publicBaseUrl: config.publicBaseUrl,
    note: 'Deterministic mapping existing local path -> R2 object key -> public URL. Apply only after the object is VERIFIED.',
    entries: objects.flatMap((o) => o.localPaths.map((p) => ({ localPath: p, objectKey: o.objectKey, publicUrl: o.publicUrl, mediaId: o.mediaId, uploadStatus: o.uploadStatus }))).sort((a, b) => a.localPath.localeCompare(b.localPath)) };
  if (write) {
    writeJson(path.resolve(ROOT, config.upload.registry), registry);
    writeJson(path.join(ROOT, 'data/media-url-map.json'), urlMap);
  }
  return { registry, urlMap };
}

// Reservations persist across crashes: an unfinished upload keeps its bytes reserved until resolved by HEAD.
function loadReservations(file) { try { return readJson(file); } catch { return { reservations: [] }; } }

export async function upload({ dryRun = false, config = loadR2Config(), log = console.log, client, usageFn, publicFetch = globalThis.fetch } = {}) {
  const registryPath = path.resolve(ROOT, config.upload.registry);
  const registry = readJson(registryPath);
  const errors = validateRegistry(registry);
  if (errors.length) throw new Error('Registry integrity failed; refusing to upload.');
  const resFile = path.resolve(ROOT, config.upload.reservationsFile);
  const checkpointFile = path.resolve(ROOT, config.upload.checkpoint);
  const pending = registry.objects.filter((o) => o.uploadStatus !== 'VERIFIED');
  const session = { startedAt: new Date().toISOString(), dryRun, uploadedBytes: 0, reservedBytes: 0, results: [] };
  if (!dryRun && config.realUploadsEnabled !== true) throw new Error('realUploadsEnabled is false in config/r2-storage.json; refusing real uploads.');
  let s3 = client; let usage;
  {
    const { values, s3Ready, metricsReady } = usageFn && client ? { values: {} } : loadCredentials({ config });
    if (!dryRun && !client) { if (!s3Ready) throw new Error('S3 credentials incomplete.'); s3 = clientFromCredentials(values, config); }
    if (usageFn) usage = await usageFn();
    else if (metricsReady) usage = await fetchCloudflareAccountUsage({ accountId: values.CLOUDFLARE_ACCOUNT_ID, apiToken: values.CLOUDFLARE_API_TOKEN, jurisdictions: config.quota.metricsJurisdictions });
    else if (!dryRun) throw new Error('Metrics credentials incomplete.');
  }
  // Real-time floor from S3 listing of the target bucket (metrics lag behind writes).
  if (usage && s3 && config.quota.bucketListingFloor && typeof s3.listObjects === 'function') {
    let token; let bytes = 0; let ok = true;
    do { const l = await s3.listObjects({ maxKeys: 1000, continuationToken: token }); if (!l.ok) { ok = false; break; } bytes += l.keys.reduce((n, k) => n + k.size, 0); token = l.next; } while (token);
    if (!ok) throw new Error('Bucket listing failed; refusing to upload without a usage floor.');
    usage = applyBucketFloor(usage, bytes);
  }
  // Resolve stale reservations from an interrupted session before counting anything.
  const stale = loadReservations(resFile).reservations;
  const keep = [];
  for (const r of stale) {
    if (dryRun) { session.reservedBytes += r.bytes; continue; }
    const h = await s3.headObject(r.objectKey);
    if (h.status === 200) session.uploadedBytes += r.bytes; // finished but unrecorded: count as uploaded
    else if (h.status !== 404) { session.reservedBytes += r.bytes; keep.push(r); } // unknown: keep reserved (fail-safe)
  }
  if (!dryRun && stale.length) writeJson(resFile, { reservations: keep });
  for (const o of pending) {
    const local = path.resolve(ROOT, o.localPaths[0]);
    const buf = fs.readFileSync(local);
    if (sha256(buf) !== o.sha256 || buf.length !== o.bytes) { session.results.push({ mediaId: o.mediaId, result: 'BLOCKED_LOCAL_CHANGED' }); continue; }
    if (dryRun && !usage) { session.results.push({ mediaId: o.mediaId, objectKey: o.objectKey, bytes: o.bytes, result: 'DRY_RUN_PLANNED' }); continue; }
    const decision = evaluateSessionUpload({ usage, session, uploadBytes: o.bytes });
    if (!decision.allowed) { session.results.push({ mediaId: o.mediaId, result: 'BLOCKED_QUOTA', reason: decision.reason }); log(`BLOCKED ${o.objectKey} ${decision.reason}`); break; }
    if (dryRun) { session.results.push({ mediaId: o.mediaId, objectKey: o.objectKey, bytes: o.bytes, quotaLevel: decision.level, result: 'DRY_RUN_ALLOWED' }); session.reservedBytes += o.bytes; continue; }
    const existing = await s3.headObject(o.objectKey);
    if (existing.status === 200) {
      const len = Number(existing.headers.get('content-length'));
      if (len === o.bytes) { o.uploadStatus = 'UPLOADED'; o.uploadedAt ||= new Date().toISOString(); session.results.push({ mediaId: o.mediaId, result: 'ALREADY_PRESENT' }); }
      else session.results.push({ mediaId: o.mediaId, result: 'BLOCKED_KEY_CONFLICT' });
      continue;
    }
    const reservations = loadReservations(resFile);
    reservations.reservations.push({ objectKey: o.objectKey, bytes: o.bytes, at: new Date().toISOString() });
    writeJson(resFile, reservations);
    session.reservedBytes += o.bytes;
    const put = await s3.putObject(o.objectKey, buf, { contentType: o.mimeType, cacheControl: config.upload.cacheControlImmutable, sha256: o.sha256 });
    session.reservedBytes -= o.bytes;
    if (put.ok) {
      session.uploadedBytes += o.bytes;
      o.uploadStatus = 'UPLOADED'; o.uploadedAt = new Date().toISOString();
      session.results.push({ mediaId: o.mediaId, objectKey: o.objectKey, bytes: o.bytes, quotaLevel: decision.level, result: 'UPLOADED' });
      log(`UPLOADED ${o.objectKey} ${o.bytes} ${decision.level}`);
    } else {
      session.results.push({ mediaId: o.mediaId, objectKey: o.objectKey, result: 'FAILED', status: put.status, code: put.code });
      log(`FAILED ${o.objectKey} ${put.status} ${put.code}`);
    }
    reservations.reservations = reservations.reservations.filter((r) => r.objectKey !== o.objectKey);
    writeJson(resFile, reservations);
    writeJson(registryPath, registry); // checkpoint after every object: a rerun resumes and skips identical files
    writeJson(checkpointFile, { ...session, usageAtStart: usage ? { bytes: usage.bytes, measuredAt: usage.measuredAt } : null });
  }
  if (!dryRun) {
    await verify({ config, registry, publicFetch, log });
    writeJson(registryPath, registry);
  }
  const summary = { ...session, usageAtStart: usage ? { bytes: usage.bytes, human: formatGb(usage.bytes), measuredAt: usage.measuredAt } : null,
    projectedBytes: usage ? usage.bytes + session.uploadedBytes : null };
  writeJson(dryRun ? path.join(outDir(config), 'upload-dry-run.json') : checkpointFile, summary);
  return summary;
}

export async function verify({ config = loadR2Config(), registry = readJson(path.resolve(ROOT, config.upload.registry)), publicFetch = globalThis.fetch, log = console.log } = {}) {
  const rows = [];
  for (const o of registry.objects.filter((x) => x.uploadStatus === 'UPLOADED' || x.uploadStatus === 'VERIFIED')) {
    let row;
    try {
      const r = await publicFetch(o.publicUrl, { redirect: 'manual' });
      const body = Buffer.from(await r.arrayBuffer());
      const ct = (r.headers.get('content-type') || '').split(';')[0].trim();
      row = { mediaId: o.mediaId, url: o.publicUrl, status: r.status, contentType: ct, bytes: body.length, cacheControl: r.headers.get('cache-control'),
        pass: r.status === 200 && ct === o.mimeType && body.length === o.bytes && sha256(body) === o.sha256 };
    } catch (e) { row = { mediaId: o.mediaId, url: o.publicUrl, pass: false, error: e.cause?.code || e.name }; }
    if (row.pass) { o.uploadStatus = 'VERIFIED'; o.verifiedAt = new Date().toISOString(); }
    rows.push(row);
    log(`${row.pass ? 'PASS' : 'FAIL'} ${o.publicUrl} ${row.status ?? row.error}`);
  }
  writeJson(path.join(outDir(config), 'public-verification.json'), { checkedAt: new Date().toISOString(), pass: rows.every((r) => r.pass), rows });
  return rows;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...rest] = process.argv.slice(2);
  try {
    if (cmd === 'inventory') { const r = inventory(); console.log(JSON.stringify(r.summary, null, 2)); }
    else if (cmd === 'plan') {
      const prevPath = path.resolve(ROOT, loadR2Config().upload.registry);
      const previous = fs.existsSync(prevPath) ? readJson(prevPath) : null;
      const { registry, urlMap } = plan({ previous });
      console.log(JSON.stringify({ objects: registry.objects.length, bytes: registry.objects.reduce((n, o) => n + o.bytes, 0), mappedPaths: urlMap.entries.length, external: registry.external.length }, null, 2));
    } else if (cmd === 'upload') { const s = await upload({ dryRun: rest.includes('--dry-run') }); console.log(JSON.stringify({ ...s, results: s.results.length }, null, 2)); }
    else if (cmd === 'verify') { const rows = await verify(); console.log(rows.every((r) => r.pass) ? 'PASS' : 'FAIL'); }
    else { console.error('usage: media-pipeline.mjs inventory|plan|upload [--dry-run]|verify'); process.exitCode = 1; }
  } catch (e) { console.error(e.message); process.exitCode = 2; }
}
