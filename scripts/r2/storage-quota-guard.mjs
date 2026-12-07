export const BYTES_PER_GB = 1_000_000_000;

export const DEFAULT_QUOTA_POLICY = Object.freeze({
  warningBytes: 8 * BYTES_PER_GB,
  criticalBytes: 9 * BYTES_PER_GB,
  blockBytes: 9.5 * BYTES_PER_GB,
  freeTierBytes: 10 * BYTES_PER_GB,
});

function finiteNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function blocked(reason, details = {}) {
  return Object.freeze({
    allowed: false,
    level: 'BLOCKED',
    reason,
    ...details,
  });
}

export function evaluateUploadQuota({ usage, uploadBytes, policy = DEFAULT_QUOTA_POLICY }) {
  if (!usage || usage.scope !== 'account' || usage.complete !== true) {
    return blocked('ACCOUNT_USAGE_UNVERIFIED');
  }
  if (!finiteNonNegativeInteger(usage.bytes)) {
    return blocked('ACCOUNT_USAGE_UNKNOWN');
  }
  if (!finiteNonNegativeInteger(uploadBytes)) {
    return blocked('UPLOAD_SIZE_UNKNOWN', { currentBytes: usage.bytes });
  }

  const projectedBytes = usage.bytes + uploadBytes;
  if (!Number.isSafeInteger(projectedBytes)) {
    return blocked('PROJECTED_SIZE_UNSAFE', { currentBytes: usage.bytes, uploadBytes });
  }

  const common = {
    currentBytes: usage.bytes,
    uploadBytes,
    projectedBytes,
    remainingBeforeBlockBytes: Math.max(0, policy.blockBytes - projectedBytes),
    policy,
  };

  if (usage.bytes >= policy.blockBytes || projectedBytes >= policy.blockBytes) {
    return blocked('QUOTA_BLOCK_THRESHOLD_REACHED', common);
  }
  if (projectedBytes >= policy.criticalBytes) {
    return Object.freeze({ allowed: true, level: 'CRITICAL', reason: 'CRITICAL_THRESHOLD_REACHED', ...common });
  }
  if (projectedBytes >= policy.warningBytes) {
    return Object.freeze({ allowed: true, level: 'WARNING', reason: 'WARNING_THRESHOLD_REACHED', ...common });
  }
  return Object.freeze({ allowed: true, level: 'OK', reason: 'BELOW_WARNING_THRESHOLD', ...common });
}

// Session-aware decision for sequential pipelines. Account metrics lag behind real writes, so bytes uploaded
// in this session since the metrics measurement and bytes reserved by unfinished uploads are added on top of
// the measured account usage (deliberately conservative: possible double counting only makes it stricter).
export function evaluateSessionUpload({ usage, session, uploadBytes, policy = DEFAULT_QUOTA_POLICY }) {
  const uploaded = session?.uploadedBytes ?? 0;
  const reserved = session?.reservedBytes ?? 0;
  if (!finiteNonNegativeInteger(uploaded) || !finiteNonNegativeInteger(reserved)) {
    return blocked('SESSION_ACCOUNTING_INVALID');
  }
  if (!usage || usage.scope !== 'account' || usage.complete !== true || !finiteNonNegativeInteger(usage.bytes)) {
    return evaluateUploadQuota({ usage, uploadBytes, policy });
  }
  const effective = usage.bytes + uploaded + reserved;
  if (!Number.isSafeInteger(effective)) return blocked('PROJECTED_SIZE_UNSAFE');
  const result = evaluateUploadQuota({ usage: { ...usage, bytes: effective }, uploadBytes, policy });
  return Object.freeze({ ...result, metricsBytes: usage.bytes, sessionUploadedBytes: uploaded, reservedBytes: reserved });
}

// Strict: every storage class and state must be present with numeric sizes. Missing data is never read as 0 bytes.
function metricBytes(metric, where) {
  if (metric == null || typeof metric !== 'object') throw new TypeError(`R2 metrics missing ${where}.`);
  const { payloadSize, metadataSize } = metric;
  if (!finiteNonNegativeInteger(payloadSize) || !finiteNonNegativeInteger(metadataSize)) {
    throw new TypeError(`R2 metrics contain a missing or invalid byte count at ${where}.`);
  }
  return payloadSize + metadataSize;
}

export const METRIC_CLASSES = Object.freeze(['standard', 'infrequentAccess']);

export function parseAccountMetricsResponse(body) {
  if (!body || body.success !== true || !body.result || typeof body.result !== 'object') {
    throw new TypeError('Cloudflare did not return successful account-level R2 metrics.');
  }
  let bytes = 0;
  for (const storageClass of METRIC_CLASSES) {
    const metrics = body.result[storageClass];
    if (metrics == null || typeof metrics !== 'object') throw new TypeError(`R2 metrics missing ${storageClass}.`);
    bytes += metricBytes(metrics.uploaded, `${storageClass}.uploaded`);
    bytes += metricBytes(metrics.published, `${storageClass}.published`);
  }
  if (!Number.isSafeInteger(bytes)) throw new TypeError('Account storage total is outside the safe integer range.');
  return Object.freeze({ bytes, scope: 'account', complete: true, source: 'cloudflare-account-r2-metrics' });
}

// Account-wide usage across jurisdictions. Each jurisdiction is queried with the cf-r2-jurisdiction header and the
// results are summed. Every request must succeed; one failure blocks (never treated as 0). If the API ignores the
// header the sum over-counts, which only makes the guard stricter.
export const DEFAULT_METRIC_JURISDICTIONS = Object.freeze(['default', 'eu', 'us']);

export async function fetchCloudflareAccountUsage({
  accountId,
  apiToken,
  jurisdictions = DEFAULT_METRIC_JURISDICTIONS,
  fetchImpl = globalThis.fetch,
  timeoutMs = 15_000,
}) {
  if (!accountId || !apiToken || typeof fetchImpl !== 'function') {
    throw new TypeError('Cloudflare account ID, API token, and fetch implementation are required.');
  }
  if (!Array.isArray(jurisdictions) || !jurisdictions.length) throw new TypeError('At least one metrics jurisdiction is required.');
  const byJurisdiction = {};
  let bytes = 0;
  for (const jurisdiction of jurisdictions) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(
        `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/r2/metrics`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${apiToken}`, Accept: 'application/json', 'cf-r2-jurisdiction': jurisdiction },
          signal: controller.signal,
        },
      );
      if (!response.ok) throw new Error(`Cloudflare R2 metrics request failed with HTTP ${response.status} (jurisdiction ${jurisdiction}).`);
      const usage = parseAccountMetricsResponse(await response.json());
      byJurisdiction[jurisdiction] = usage.bytes;
      bytes += usage.bytes;
    } finally {
      clearTimeout(timeout);
    }
  }
  if (!Number.isSafeInteger(bytes)) throw new TypeError('Account storage total is outside the safe integer range.');
  return Object.freeze({ bytes, byJurisdiction, scope: 'account', complete: true, source: 'cloudflare-account-r2-metrics', measuredAt: new Date().toISOString() });
}

// Real-time floor: usage can never be lower than what S3 listing proves is stored in the target bucket right now.
export function applyBucketFloor(usage, bucketBytes) {
  if (!usage || !finiteNonNegativeInteger(bucketBytes)) return usage;
  if (bucketBytes <= usage.bytes) return Object.freeze({ ...usage, bucketListedBytes: bucketBytes });
  return Object.freeze({ ...usage, bytes: bucketBytes, bucketListedBytes: bucketBytes, source: `${usage.source}+bucket-listing-floor` });
}

export function formatGb(bytes) {
  return `${(bytes / BYTES_PER_GB).toFixed(3)} GB`;
}
