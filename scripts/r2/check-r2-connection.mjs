// Live read-only R2 checks: credential presence, S3 auth, bucket access, account metrics, custom domain.
// Output contains statuses, error codes and byte counts only — never credential values.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';
import { loadCredentials, loadR2Config } from './r2-env.mjs';
import { clientFromCredentials } from './r2-s3.mjs';
import { applyBucketFloor, evaluateUploadQuota, fetchCloudflareAccountUsage, formatGb } from './storage-quota-guard.mjs';

const OUT = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/media-pipeline/r2-connection.json';
const config = loadR2Config();
const creds = loadCredentials({ config });
const v = creds.values;
const report = { checkedAt: new Date().toISOString(), credentialsFile: creds.file, presence: creds.presence, checks: {} };
const put = (name, data) => { report.checks[name] = data; console.log(name.padEnd(28), JSON.stringify(data)); };

const endpointHost = (() => { try { return new URL(v.R2_ENDPOINT).host; } catch { return null; } })();
put('endpoint-shape', {
  pass: !!endpointHost && endpointHost === `${v.CLOUDFLARE_ACCOUNT_ID}${config.jurisdiction && config.jurisdiction !== 'default' ? '.' + config.jurisdiction : ''}.r2.cloudflarestorage.com`,
  jurisdiction: config.jurisdiction || 'default', source: creds.endpoint.source,
  note: 'endpoint host equals <R2_ACCOUNT_ID>[.<jurisdiction>].r2.cloudflarestorage.com',
});
put('bucket-name', { pass: v.R2_BUCKET === config.bucket, expected: config.bucket });
put('public-base-url', { pass: v.R2_PUBLIC_BASE_URL?.replace(/\/+$/, '') === config.publicBaseUrl, expected: config.publicBaseUrl });

if (creds.s3Ready) {
  const s3 = clientFromCredentials(v, config);
  try {
    const h = await s3.headBucket();
    put('s3-head-bucket', { pass: h.ok, status: h.status });
    let token; let objects = 0; let bytes = 0; let l;
    do { l = await s3.listObjects({ maxKeys: 1000, continuationToken: token }); if (!l.ok) break; objects += l.keys.length; bytes += l.keys.reduce((n, k) => n + k.size, 0); token = l.next; } while (token);
    put('s3-list-objects', { pass: l.ok, status: l.status, code: l.code, objects: l.ok ? objects : null, bytes: l.ok ? bytes : null });
    if (l.ok) report.bucketListedBytes = bytes;
  } catch (e) {
    put('s3-request', { pass: false, error: e.name });
  }
} else put('s3', { pass: false, reason: 'S3 credentials incomplete' });

let usage = null;
if (creds.metricsReady) {
  try {
    usage = await fetchCloudflareAccountUsage({ accountId: v.CLOUDFLARE_ACCOUNT_ID, apiToken: v.CLOUDFLARE_API_TOKEN, jurisdictions: config.quota.metricsJurisdictions });
    if (config.quota.bucketListingFloor) usage = applyBucketFloor(usage, report.bucketListedBytes);
    put('account-metrics', { pass: true, scope: usage.scope, bytes: usage.bytes, byJurisdiction: usage.byJurisdiction, bucketListedBytes: usage.bucketListedBytes ?? null, source: usage.source, human: formatGb(usage.bytes), measuredAt: usage.measuredAt });
  } catch (e) {
    put('account-metrics', { pass: false, message: String(e.message).replace(/[A-Za-z0-9_-]{30,}/g, '[redacted]') });
  }
} else put('account-metrics', { pass: false, reason: 'account ID or metrics token missing' });

const q = evaluateUploadQuota({ usage, uploadBytes: 0 });
put('quota-guard-live', { level: q.level, allowed: q.allowed, reason: q.reason, currentBytes: q.currentBytes ?? null,
  remainingBeforeBlockBytes: q.remainingBeforeBlockBytes ?? null });

const host = new URL(config.publicBaseUrl).host;
try {
  const resolver = new dns.Resolver(); resolver.setServers(['1.1.1.1', '8.8.8.8']);
  const a = await resolver.resolve4(host).catch(() => []);
  const cname = await resolver.resolveCname(host).catch(() => []);
  put('custom-domain-dns', { pass: a.length > 0 || cname.length > 0, aRecords: a.length, cname: cname.length });
} catch (e) { put('custom-domain-dns', { pass: false, error: e.code }); }
try {
  const r = await fetch(`${config.publicBaseUrl}/__molina-connection-probe-${Date.now()}`, { method: 'GET', redirect: 'manual' });
  put('custom-domain-http', { pass: r.status === 404, status: r.status, server: r.headers.get('server'), note: '404 for a missing key means the domain serves the bucket' });
} catch (e) { put('custom-domain-http', { pass: false, error: e.cause?.code || e.name }); }

// --test-upload: one unique self-created object, quota-checked, verified publicly, then only that object is deleted.
if (process.argv.includes('--test-upload')) {
  const allChecks = ['endpoint-shape', 'bucket-name', 's3-head-bucket', 's3-list-objects', 'account-metrics'].every((k) => report.checks[k]?.pass);
  if (!allChecks || !q.allowed) put('test-upload', { pass: false, reason: 'preconditions failed (S3, bucket, metrics or quota)' });
  else {
    const body = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><!-- molina pipeline selftest ${new Date().toISOString()} ${crypto.randomUUID()} --></svg>`);
    const hash = crypto.createHash('sha256').update(body).digest('hex');
    const decision = evaluateUploadQuota({ usage, uploadBytes: body.length });
    const key = `shared/pipeline-selftest.${hash.slice(0, 16)}.svg`;
    const s3 = clientFromCredentials(v, config);
    const r = { key, bytes: body.length, quota: decision.level };
    if (!decision.allowed) r.result = 'BLOCKED_QUOTA';
    else {
      const up = await s3.putObject(key, body, { contentType: 'image/svg+xml', cacheControl: config.upload.cacheControlImmutable, sha256: hash });
      r.put = up.status;
      if (up.ok) {
        await new Promise((ok) => setTimeout(ok, 1500));
        try {
          const pub = await fetch(`${config.publicBaseUrl}/${key}`, { cache: 'no-store' });
          const got = Buffer.from(await pub.arrayBuffer());
          Object.assign(r, { publicStatus: pub.status, contentType: pub.headers.get('content-type'), cacheControl: pub.headers.get('cache-control'),
            sizeOk: got.length === body.length, sha256Ok: crypto.createHash('sha256').update(got).digest('hex') === hash });
        } catch (e) { r.publicError = e.cause?.code || e.name; }
        const del = await s3.deleteObject(key); // only the object created above
        r.deleted = del.status;
        r.goneAfterDelete = (await s3.headObject(key)).status === 404;
      }
      r.result = r.publicStatus === 200 && r.sizeOk && r.sha256Ok && /image\/svg\+xml/.test(r.contentType || '') ? 'PASS' : 'FAIL';
    }
    put('test-upload', { pass: r.result === 'PASS', ...r });
  }
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n');
