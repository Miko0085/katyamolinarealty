import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { imageDimensions, mediaIdFor, objectKeyFor, sha256, sniffMime, validateMime, validateRegistry } from '../scripts/r2/media-lib.mjs';
import { inventory, plan, upload, verify } from '../scripts/r2/media-pipeline.mjs';
import { evaluateSessionUpload, BYTES_PER_GB } from '../scripts/r2/storage-quota-guard.mjs';
import { loadR2Config } from '../scripts/r2/r2-env.mjs';

const GB = BYTES_PER_GB;
const usage = (bytes) => ({ bytes, scope: 'account', complete: true, measuredAt: 'now' });
const inv = inventory({ write: false });
const baseConfig = loadR2Config();

function tempConfig() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'molina-media-'));
  const config = structuredClone(baseConfig);
  config.realUploadsEnabled = true; // test-only copy; the checked-in config stays false
  Object.assign(config.upload, { registry: path.join(dir, 'registry.json'), checkpoint: path.join(dir, 'checkpoint.json'),
    reservationsFile: path.join(dir, 'reservations.json'), outDir: dir });
  fs.writeFileSync(config.upload.registry, JSON.stringify(plan({ inv, config, write: false }).registry));
  return { dir, config };
}

function memoryR2() {
  const store = new Map();
  const puts = [];
  return {
    store, puts,
    headObject: async (key) => store.has(key) ? { status: 200, ok: true, headers: new Headers({ 'content-length': String(store.get(key).body.length) }) } : { status: 404, ok: false, headers: new Headers() },
    putObject: async (key, body, opts) => {
      puts.push({ key, ...opts });
      if (store.has(key)) return { status: 412, ok: false, code: 'PreconditionFailed' }; // If-None-Match: *
      store.set(key, { body, ...opts });
      return { status: 200, ok: true };
    },
  };
}

const publicFrom = (r2) => async (url) => {
  const key = decodeURIComponent(new URL(url).pathname.slice(1));
  const o = r2.store.get(key);
  if (!o) return new Response('missing', { status: 404 });
  return new Response(o.body, { status: 200, headers: { 'content-type': o.contentType, 'cache-control': o.cacheControl } });
};

test('session accounting adds session uploads and reservations to lagging metrics', () => {
  const r = evaluateSessionUpload({ usage: usage(9 * GB), session: { uploadedBytes: 0.3 * GB, reservedBytes: 0.1 * GB }, uploadBytes: 0.1 * GB });
  assert.equal(r.allowed, false); // 9 + 0.3 + 0.1 + 0.1 = 9.5 GB exactly -> blocked
  assert.equal(r.reason, 'QUOTA_BLOCK_THRESHOLD_REACHED');
  const ok = evaluateSessionUpload({ usage: usage(9 * GB), session: { uploadedBytes: 0.3 * GB, reservedBytes: 0.1 * GB }, uploadBytes: 0.1 * GB - 1 });
  assert.equal(ok.allowed, true);
  assert.equal(ok.level, 'CRITICAL');
});

test('session accounting fails closed on unknown usage or invalid session numbers', () => {
  assert.equal(evaluateSessionUpload({ usage: null, session: {}, uploadBytes: 1 }).allowed, false);
  assert.equal(evaluateSessionUpload({ usage: usage(1), session: { uploadedBytes: -1 }, uploadBytes: 1 }).reason, 'SESSION_ACCOUNTING_INVALID');
  assert.equal(evaluateSessionUpload({ usage: usage(1), session: {}, uploadBytes: Number.NaN }).reason, 'UPLOAD_SIZE_UNKNOWN');
});

test('immutable keys are content-hashed, stable and confined to the hierarchy', () => {
  const h = 'a'.repeat(64);
  assert.equal(objectKeyFor({ prefix: 'shared/', name: 'Editorial Image', hash: h, ext: 'JPEG' }), 'shared/editorial-image.aaaaaaaaaaaaaaaa.jpg');
  assert.throws(() => objectKeyFor({ prefix: 'uploads/', name: 'x', hash: h, ext: 'jpg' }));
  assert.throws(() => objectKeyFor({ prefix: 'shared/', name: 'x', hash: h, ext: 'css' }));
  assert.throws(() => objectKeyFor({ prefix: 'developments/st-regis/renders/', name: 'x', hash: h, ext: 'jpg' }));
  assert.ok(objectKeyFor({ prefix: 'developments/st-regis-brickell/gallery/', name: 'x', hash: h, ext: 'webp' }));
  assert.ok(objectKeyFor({ prefix: 'videos/dQw4w9WgXcQ/', name: 'thumb', hash: h, ext: 'jpg' }));
});

test('MIME is validated by content, not by extension; dimensions are read from headers', () => {
  const png = Buffer.from('89504e470d0a1a0a0000000d4948445200000010000000200806000000', 'hex');
  assert.equal(sniffMime(png), 'image/png');
  assert.deepEqual(imageDimensions(png, 'image/png'), { width: 16, height: 32 });
  assert.equal(validateMime('fake.jpg', png).ok, false);
  assert.equal(validateMime('logo.svg', Buffer.from('<?xml version="1.0"?><svg xmlns="x"/>')).ok, true);
});

test('inventory classifies every local file and deduplicates globally by SHA-256', () => {
  const local = inv.items.filter((i) => i.type === 'local');
  const approved = local.filter((i) => i.classification === 'APPROVED_FOR_PUBLIC_UPLOAD');
  assert.equal(new Set(approved.map((i) => i.sha256)).size, approved.length);
  for (const d of local.filter((i) => i.classification === 'DUPLICATE')) {
    assert.equal(d.sha256, local.find((i) => i.path === d.duplicateOf).sha256);
  }
  assert.equal(local.find((i) => i.path.endsWith('.ttf')).classification, 'NOT_MEDIA');
  assert.equal(local.find((i) => i.path === 'assets/hero-aviation.webp').classification, 'INTERNAL_OR_REVIEW_ONLY');
  assert.ok(inv.items.filter((i) => i.host === 'i.ytimg.com').every((i) => i.classification === 'EXTERNAL_EMBED'));
  assert.ok(inv.items.filter((i) => i.host === 'cdn.lofty.com').every((i) => i.classification === 'RIGHTS_CONFIRMATION_REQUIRED'));
});

test('registry is valid, one object per hash, duplicates become extra local paths', () => {
  const { registry, urlMap } = plan({ inv, write: false });
  assert.deepEqual(validateRegistry(registry), []);
  const logo = registry.objects.find((o) => o.localPaths.includes('assets/image-0.svg'));
  assert.ok(logo.localPaths.includes('assets/image-11.svg'));
  assert.equal(logo.mediaId, mediaIdFor(logo.sha256));
  assert.equal(new Set(urlMap.entries.filter((e) => e.localPath.match(/image-(0|11)\.svg/)).map((e) => e.objectKey)).size, 1);
  assert.ok(!registry.objects.some((o) => /\.(css|js|html|json|ttf)$/.test(o.objectKey)));
});

test('registry validation rejects tampering', () => {
  const { registry } = plan({ inv, write: false });
  const bad = structuredClone(registry);
  bad.objects[1].sha256 = bad.objects[0].sha256;
  bad.objects[2].objectKey = 'shared/renamed.jpg';
  bad.objects[3].rightsStatus = 'RIGHTS_CONFIRMATION_REQUIRED';
  bad.external.push({ id: 'x', url: 'https://x/y.jpg?X-Amz-Signature=abc', classification: 'EXTERNAL_EMBED' });
  const errors = validateRegistry(bad).join('\n');
  for (const e of ['duplicate sha', 'not content-hashed', 'non-approved', 'signed or tokenised']) assert.match(errors, new RegExp(e));
});

test('upload is sequential, verified, resumable and never re-uploads identical files', async () => {
  const { config } = tempConfig();
  const r2 = memoryR2();
  const opts = { config, client: r2, usageFn: async () => usage(0), publicFetch: publicFrom(r2), log: () => {} };
  const first = await upload(opts);
  const n = JSON.parse(fs.readFileSync(config.upload.registry)).objects.length;
  assert.equal(first.results.filter((r) => r.result === 'UPLOADED').length, n);
  const reg = JSON.parse(fs.readFileSync(config.upload.registry));
  assert.ok(reg.objects.every((o) => o.uploadStatus === 'VERIFIED' && o.uploadedAt && o.verifiedAt));
  assert.ok(r2.puts.every((p) => p.cacheControl === 'public, max-age=31536000, immutable' && p.sha256));
  const second = await upload(opts);
  assert.equal(second.results.length, 0); // nothing pending
  assert.equal(r2.puts.length, n);
});

test('existing object at a key is adopted, not overwritten', async () => {
  const { config } = tempConfig();
  const r2 = memoryR2();
  const reg = JSON.parse(fs.readFileSync(config.upload.registry));
  const o = reg.objects[0];
  r2.store.set(o.objectKey, { body: fs.readFileSync(o.localPaths[0]), contentType: o.mimeType, cacheControl: 'x' });
  const res = await upload({ config, client: r2, usageFn: async () => usage(0), publicFetch: publicFrom(r2), log: () => {} });
  assert.equal(res.results.find((r) => r.mediaId === o.mediaId).result, 'ALREADY_PRESENT');
  assert.ok(!r2.puts.some((p) => p.key === o.objectKey));
});

test('quota block stops the session before any byte is sent', async () => {
  const { config } = tempConfig();
  const r2 = memoryR2();
  const res = await upload({ config, client: r2, usageFn: async () => usage(9.5 * GB - 10), publicFetch: publicFrom(r2), log: () => {} });
  assert.equal(res.results[0].result, 'BLOCKED_QUOTA');
  assert.equal(r2.puts.length, 0);
});

test('unknown account usage blocks uploads', async () => {
  const { config } = tempConfig();
  const r2 = memoryR2();
  const res = await upload({ config, client: r2, usageFn: async () => ({ bytes: 5, scope: 'bucket', complete: true }), publicFetch: publicFrom(r2), log: () => {} });
  assert.equal(res.results[0].reason, 'ACCOUNT_USAGE_UNVERIFIED');
  assert.equal(r2.puts.length, 0);
});

test('stale reservation from an interrupted session stays counted until resolved', async () => {
  const { config } = tempConfig();
  const r2 = memoryR2();
  fs.writeFileSync(config.upload.reservationsFile, JSON.stringify({ reservations: [{ objectKey: 'shared/ghost.0000000000000000.jpg', bytes: 1 * GB }] }));
  r2.headObject = async () => ({ status: 500, ok: false, headers: new Headers() }); // unknown state
  const res = await upload({ config, client: r2, usageFn: async () => usage(8.5 * GB), publicFetch: publicFrom(r2), log: () => {} });
  assert.equal(res.results[0].result, 'BLOCKED_QUOTA'); // 8.5 + 1 reserved >= 9.5
});

test('real uploads are refused while realUploadsEnabled is false', async () => {
  const off = { ...structuredClone(baseConfig), realUploadsEnabled: false };
  await assert.rejects(() => upload({ config: off, client: memoryR2(), usageFn: async () => usage(0), log: () => {} }), /realUploadsEnabled is false/);
});

test('verification fails on wrong content-type, size or hash', async () => {
  const { config } = tempConfig();
  const reg = JSON.parse(fs.readFileSync(config.upload.registry));
  reg.objects[0].uploadStatus = 'UPLOADED'; reg.objects[0].uploadedAt = 'x';
  const rows = await verify({ config, registry: reg, log: () => {}, publicFetch: async () => new Response('tampered', { status: 200, headers: { 'content-type': reg.objects[0].mimeType } }) });
  assert.equal(rows[0].pass, false);
  assert.equal(reg.objects[0].uploadStatus, 'UPLOADED');
});

test('checked-in registry matches current local bytes', () => {
  const reg = JSON.parse(fs.readFileSync('data/media-registry.json', 'utf8'));
  assert.deepEqual(validateRegistry(reg), []);
  for (const o of reg.objects) for (const p of o.localPaths) assert.equal(sha256(fs.readFileSync(p)), o.sha256, p);
});

test('plan never drops an object that is already uploaded, even without current references', () => {
  const { registry } = plan({ inv, write: false });
  const ghost = { ...registry.objects[0], sha256: 'f'.repeat(64), mediaId: mediaIdFor('f'.repeat(64)),
    objectKey: `shared/ghost.${'f'.repeat(16)}.jpg`, uploadStatus: 'VERIFIED', uploadedAt: 'x', verifiedAt: 'x' };
  ghost.publicUrl = `${registry.publicBaseUrl}/${ghost.objectKey}`; ghost.mimeType = 'image/jpeg';
  const next = plan({ inv, write: false, previous: { objects: [...registry.objects, ghost] } }).registry;
  const kept = next.objects.find((o) => o.sha256 === ghost.sha256);
  assert.ok(kept && kept.retainedWithoutCurrentUse && kept.uploadStatus === 'VERIFIED');
});

test('approved files from a project media manifest join the same pipeline under developments/<slug>/<role>/', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'molina-manifest-'));
  const svg = Buffer.concat([fs.readFileSync('assets/map-demo.svg'), Buffer.from('<!-- test package -->')]);
  fs.writeFileSync(path.join(dir, 'facade.svg'), svg);
  fs.writeFileSync(path.join(dir, 'blocked.svg'), Buffer.concat([svg, Buffer.from('<!-- b -->')]));
  fs.writeFileSync(path.join(dir, 'media-manifest.json'), JSON.stringify({ files: [
    { path: 'facade.svg', role: 'gallery', name: 'Facade', rights_status: 'APPROVED_FOR_PUBLIC_UPLOAD', rights_evidence: 'TEST-LICENCE-1' },
    { path: 'blocked.svg', role: 'gallery', rights_status: 'BLOCKED_PENDING_DOCUMENTED_REUSE_AUTHORIZATION' },
    { path: 'facade.svg', role: 'renders', rights_status: 'APPROVED_FOR_PUBLIC_UPLOAD', rights_evidence: 'TEST-LICENCE-1' },
    { path: 'facade.svg', role: 'hero', rights_status: 'APPROVED_FOR_PUBLIC_UPLOAD', rights_evidence: 'TEST-LICENCE-1' },
  ] }));
  const rights = JSON.parse(fs.readFileSync('data/media-rights.json', 'utf8'));
  rights.projectManifests = [{ projectSlug: 'test-project', path: path.join(dir, 'media-manifest.json') }];
  const inv2 = inventory({ write: false, rights });
  const m = inv2.items.filter((i) => i.type === 'manifest');
  assert.deepEqual(m.map((i) => i.classification), ['APPROVED_FOR_PUBLIC_UPLOAD', 'RIGHTS_CONFIRMATION_REQUIRED', 'INTERNAL_OR_REVIEW_ONLY', 'DUPLICATE']);
  const { registry } = plan({ inv: inv2, write: false });
  const o = registry.objects.find((x) => x.entityId === 'test-project');
  assert.match(o.objectKey, /^developments\/test-project\/gallery\/facade\.[0-9a-f]{16}\.svg$/);
  assert.equal(o.rightsEvidence, 'TEST-LICENCE-1');
  assert.deepEqual(validateRegistry(registry), []);
});
