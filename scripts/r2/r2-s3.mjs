// Minimal S3 (SigV4) client for Cloudflare R2. No dependencies.
// Results expose only HTTP status, S3 error code and safe headers; credentials and raw error bodies are never returned.
import crypto from 'node:crypto';

const sha256Hex = (data) => crypto.createHash('sha256').update(data).digest('hex');
const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();

// RFC 3986 encoding used by SigV4 (keeps '/' in object keys when encodeSlash=false).
export function uriEncode(str, encodeSlash = true) {
  return Array.from(Buffer.from(String(str), 'utf8')).map((b) => {
    const c = String.fromCharCode(b);
    if (/[A-Za-z0-9\-._~]/.test(c)) return c;
    if (c === '/' && !encodeSlash) return c;
    return '%' + b.toString(16).toUpperCase().padStart(2, '0');
  }).join('');
}

export function signRequest({ method, url, headers = {}, body = '', accessKeyId, secretAccessKey, region = 'auto', service = 's3', now = new Date() }) {
  const u = new URL(url);
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const date = amzDate.slice(0, 8);
  const payloadHash = typeof body === 'string' || Buffer.isBuffer(body) ? sha256Hex(body) : 'UNSIGNED-PAYLOAD';
  const all = { ...Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v).trim()])),
    host: u.host, 'x-amz-date': amzDate, 'x-amz-content-sha256': payloadHash };
  const names = Object.keys(all).sort();
  const canonicalHeaders = names.map((n) => `${n}:${all[n]}\n`).join('');
  const signedHeaders = names.join(';');
  const query = [...u.searchParams.entries()].map(([k, v]) => [uriEncode(k), uriEncode(v)])
    .sort((a, b) => (a[0] === b[0] ? (a[1] < b[1] ? -1 : 1) : a[0] < b[0] ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('&');
  const canonicalPath = uriEncode(decodeURIComponent(u.pathname), false);
  const canonical = [method, canonicalPath, query, canonicalHeaders, signedHeaders, payloadHash].join('\n');
  const scope = `${date}/${region}/${service}/aws4_request`;
  const toSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonical)].join('\n');
  const kSigning = hmac(hmac(hmac(hmac('AWS4' + secretAccessKey, date), region), service), 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(toSign).digest('hex');
  all.authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  delete all.host;
  return all;
}

export function createR2Client({ endpoint, bucket, accessKeyId, secretAccessKey, fetchImpl = globalThis.fetch }) {
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) throw new TypeError('R2 client configuration incomplete.');
  const base = endpoint.replace(/\/+$/, '');
  const objectUrl = (key = '') => `${base}/${uriEncode(bucket)}${key ? '/' + uriEncode(key, false) : ''}`;

  async function send(method, url, { headers = {}, body } = {}) {
    const signed = signRequest({ method, url, headers, body: body ?? '', accessKeyId, secretAccessKey });
    const res = await fetchImpl(url, { method, headers: signed, body: method === 'GET' || method === 'HEAD' ? undefined : body });
    const text = method === 'HEAD' ? '' : await res.text();
    const code = /<Code>([^<]{1,64})<\/Code>/.exec(text)?.[1] ?? null;
    return { status: res.status, ok: res.ok, code, headers: res.headers, text: res.ok ? text : '' };
  }

  return {
    headBucket: () => send('HEAD', objectUrl()),
    listObjects: async ({ prefix = '', maxKeys = 1000, continuationToken } = {}) => {
      const u = new URL(objectUrl());
      u.searchParams.set('list-type', '2');
      u.searchParams.set('max-keys', String(maxKeys));
      if (prefix) u.searchParams.set('prefix', prefix);
      if (continuationToken) u.searchParams.set('continuation-token', continuationToken);
      const r = await send('GET', u.toString());
      if (!r.ok) return r;
      const keys = [...r.text.matchAll(/<Contents>[\s\S]*?<Key>([^<]*)<\/Key>[\s\S]*?<Size>(\d+)<\/Size>[\s\S]*?<\/Contents>/g)]
        .map((m) => ({ key: m[1].replace(/&amp;/g, '&'), size: Number(m[2]) }));
      const next = /<NextContinuationToken>([^<]*)<\/NextContinuationToken>/.exec(r.text)?.[1];
      return { ...r, keys, next, text: '' };
    },
    headObject: (key) => send('HEAD', objectUrl(key)),
    // If-None-Match: * makes R2 refuse to overwrite an existing key (412), enforcing immutability server-side.
    putObject: (key, body, { contentType, cacheControl, sha256 } = {}) => send('PUT', objectUrl(key), {
      headers: { 'content-type': contentType, 'cache-control': cacheControl, 'if-none-match': '*',
        ...(sha256 ? { 'x-amz-meta-sha256': sha256 } : {}) },
      body,
    }),
    deleteObject: (key) => send('DELETE', objectUrl(key)),
  };
}

export function clientFromCredentials(values, config) {
  return createR2Client({
    endpoint: values.R2_ENDPOINT,
    bucket: values.R2_BUCKET || config.bucket,
    accessKeyId: values.R2_ACCESS_KEY_ID,
    secretAccessKey: values.R2_SECRET_ACCESS_KEY,
  });
}
