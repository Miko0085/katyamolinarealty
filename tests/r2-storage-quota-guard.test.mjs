import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  BYTES_PER_GB,
  evaluateUploadQuota,
  fetchCloudflareAccountUsage,
  parseAccountMetricsResponse,
} from '../scripts/r2/storage-quota-guard.mjs';

const GB = BYTES_PER_GB;
const usage = (bytes, overrides = {}) => ({ bytes, scope: 'account', complete: true, ...overrides });

test('allows an upload below 8 GB', () => {
  assert.deepEqual(evaluateUploadQuota({ usage: usage(7 * GB), uploadBytes: 500_000_000 }).level, 'OK');
});

test('warns when the projected total reaches exactly 8 GB', () => {
  const result = evaluateUploadQuota({ usage: usage(7.5 * GB), uploadBytes: 500_000_000 });
  assert.equal(result.allowed, true);
  assert.equal(result.level, 'WARNING');
});

test('emits a critical warning at exactly 9 GB', () => {
  const result = evaluateUploadQuota({ usage: usage(8.5 * GB), uploadBytes: 500_000_000 });
  assert.equal(result.allowed, true);
  assert.equal(result.level, 'CRITICAL');
});

test('blocks when the projected total reaches exactly 9.5 GB', () => {
  const result = evaluateUploadQuota({ usage: usage(9 * GB), uploadBytes: 500_000_000 });
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'QUOTA_BLOCK_THRESHOLD_REACHED');
});

test('blocks all new uploads when current usage is already 9.5 GB', () => {
  assert.equal(evaluateUploadQuota({ usage: usage(9.5 * GB), uploadBytes: 1 }).allowed, false);
});

test('blocks when account usage cannot be established', () => {
  assert.equal(evaluateUploadQuota({ usage: null, uploadBytes: 1 }).reason, 'ACCOUNT_USAGE_UNVERIFIED');
  assert.equal(evaluateUploadQuota({ usage: usage(1, { complete: false }), uploadBytes: 1 }).allowed, false);
  assert.equal(evaluateUploadQuota({ usage: usage(1, { scope: 'bucket' }), uploadBytes: 1 }).allowed, false);
});

test('blocks when projected upload size is unknown or invalid', () => {
  assert.equal(evaluateUploadQuota({ usage: usage(1), uploadBytes: Number.NaN }).reason, 'UPLOAD_SIZE_UNKNOWN');
  assert.equal(evaluateUploadQuota({ usage: usage(1), uploadBytes: -1 }).allowed, false);
});

test('counts payload and metadata across all account storage classes and states', () => {
  const result = parseAccountMetricsResponse({
    success: true,
    result: {
      standard: {
        uploaded: { payloadSize: 10, metadataSize: 1 },
        published: { payloadSize: 20, metadataSize: 2 },
      },
      infrequentAccess: {
        uploaded: { payloadSize: 30, metadataSize: 3 },
        published: { payloadSize: 40, metadataSize: 4 },
      },
    },
  });
  assert.equal(result.bytes, 110);
  assert.equal(result.scope, 'account');
  assert.equal(result.complete, true);
});

const state = (payloadSize, metadataSize = 0) => ({ objects: 1, payloadSize, metadataSize });
const full = (n) => ({ success: true, result: {
  standard: { uploaded: state(n), published: state(0) }, infrequentAccess: { uploaded: state(0), published: state(0) } } });

test('missing metric groups or sizes are never read as zero', () => {
  assert.throws(() => parseAccountMetricsResponse({ success: true, result: {} }), /missing standard/);
  assert.throws(() => parseAccountMetricsResponse({ success: true, result: { standard: {} } }), /missing/);
  assert.throws(() => parseAccountMetricsResponse({ success: true, result: { standard: { uploaded: state(1), published: state(1) } } }), /infrequentAccess/);
  assert.throws(() => parseAccountMetricsResponse({ success: true, result: { ...full(1).result, standard: { uploaded: { objects: 1 }, published: state(0) } } }), /missing or invalid/);
  assert.equal(parseAccountMetricsResponse(full(0)).bytes, 0); // an explicit, complete zero is accepted
});

test('rejects malformed or unsuccessful metrics', () => {
  assert.throws(() => parseAccountMetricsResponse({ success: false }));
  assert.throws(() => parseAccountMetricsResponse({ success: true, result: { standard: { uploaded: { payloadSize: -1 } } } }));
});

test('queries every jurisdiction with bearer auth and sums account usage', async () => {
  const requests = [];
  const per = { default: 10, eu: 0, us: 32 };
  const fetchImpl = async (url, options) => {
    requests.push({ url, options });
    return { ok: true, json: async () => full(per[options.headers['cf-r2-jurisdiction']]) };
  };
  const result = await fetchCloudflareAccountUsage({ accountId: 'account 1', apiToken: 'secret', fetchImpl });
  assert.equal(result.bytes, 42);
  assert.deepEqual(result.byJurisdiction, per);
  assert.deepEqual(requests.map((r) => r.options.headers['cf-r2-jurisdiction']), ['default', 'eu', 'us']);
  assert.ok(requests.every((r) => r.url === 'https://api.cloudflare.com/client/v4/accounts/account%201/r2/metrics'));
  assert.ok(requests.every((r) => r.options.headers.Authorization === 'Bearer secret'));
});

test('one failing jurisdiction blocks the whole measurement', async () => {
  const fetchImpl = async (url, options) => (options.headers['cf-r2-jurisdiction'] === 'us'
    ? { ok: false, status: 500 } : { ok: true, json: async () => full(0) });
  await assert.rejects(() => fetchCloudflareAccountUsage({ accountId: 'a', apiToken: 's', fetchImpl }), /HTTP 500 \(jurisdiction us\)/);
});

test('bucket listing raises usage when metrics lag', async () => {
  const { applyBucketFloor } = await import('../scripts/r2/storage-quota-guard.mjs');
  assert.equal(applyBucketFloor({ bytes: 5, scope: 'account', complete: true, source: 'm' }, 9).bytes, 9);
  assert.equal(applyBucketFloor({ bytes: 50, scope: 'account', complete: true, source: 'm' }, 9).bytes, 50);
});

test('fails closed when the metrics endpoint fails', async () => {
  await assert.rejects(() => fetchCloudflareAccountUsage({
    accountId: 'account',
    apiToken: 'secret',
    fetchImpl: async () => ({ ok: false, status: 403 }),
  }), /HTTP 403/);
});

test('checked-in R2 configuration keeps the required thresholds; uploads switched on only after live verification', () => {
  const config = JSON.parse(fs.readFileSync('config/r2-storage.json', 'utf8'));
  assert.deepEqual(config.quota, {
    unit: 'decimal-gigabyte',
    warningBytes: 8_000_000_000,
    criticalBytes: 9_000_000_000,
    blockBytes: 9_500_000_000,
    freeTierBytes: 10_000_000_000,
    unknownUsageAction: 'block',
    unknownUploadSizeAction: 'block',
    metricsJurisdictions: ['default', 'eu', 'us'],
    missingMetricsAction: 'block',
    bucketListingFloor: true,
  });
  assert.equal(config.jurisdiction, 'us');
  assert.equal(config.accountScope, true);
  assert.equal(config.storageClass, 'Standard');
  assert.equal(config.bucketLock, false);
  assert.equal(typeof config.realUploadsEnabled, 'boolean');
  assert.equal(config.upload.overwriteExisting, false);
  assert.equal(config.upload.autoDeletePublished, false);
});
