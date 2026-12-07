// Shared media helpers for the unified R2 media pipeline: hashing, MIME/dimension sniffing,
// immutable object keys, registry construction and integrity validation.
import crypto from 'node:crypto';

export const REGISTRY_SCHEMA = 'molina-media-registry/1';

export const CLASSIFICATIONS = Object.freeze([
  'APPROVED_FOR_PUBLIC_UPLOAD', 'RIGHTS_CONFIRMATION_REQUIRED', 'EXTERNAL_EMBED',
  'INTERNAL_OR_REVIEW_ONLY', 'DUPLICATE', 'NOT_MEDIA',
]);

// Object key prefixes allowed by the agreed hierarchy. {slug} segments are validated separately.
export const KEY_PREFIX_PATTERNS = Object.freeze([
  /^branding\/(logos|graphics)\/$/,
  /^website\/(home|real-estate|investments|partnerships|private-client|contact|about)\/$/,
  /^developments\/[a-z0-9-]+\/(hero|gallery|floorplans|brochures|videos|thumbnails)\/$/,
  /^(properties|agents|articles|yachts)\/[a-z0-9-]+\/$/,
  /^videos\/[A-Za-z0-9_-]{11}\/$/,
  /^shared\/$/,
]);

export const MIME_BY_EXT = Object.freeze({
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif',
  gif: 'image/gif', svg: 'image/svg+xml', pdf: 'application/pdf', mp4: 'video/mp4', webm: 'video/webm',
});
export const UPLOADABLE_EXT = new Set(Object.keys(MIME_BY_EXT));
export const NEVER_UPLOAD_EXT = new Set(['css', 'js', 'mjs', 'html', 'htm', 'json', 'md', 'txt', 'env', 'ttf', 'otf', 'woff', 'woff2', 'map']);

export const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
export const extOf = (p) => (/\.([A-Za-z0-9]+)$/.exec(p)?.[1] || '').toLowerCase();

// Content sniffing so a mislabelled file is never uploaded under the wrong Content-Type.
export function sniffMime(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buf.length >= 6 && /^GIF8[79]a/.test(buf.toString('ascii', 0, 6))) return 'image/gif';
  if (buf.length >= 5 && buf.toString('ascii', 0, 5) === '%PDF-') return 'application/pdf';
  if (buf.length >= 12 && buf.toString('ascii', 4, 8) === 'ftyp') return buf.toString('ascii', 8, 12).startsWith('avi') ? 'image/avif' : 'video/mp4';
  const head = buf.subarray(0, 1024).toString('utf8').replace(/^﻿/, '').trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(head)) return 'image/svg+xml';
  return null;
}

export function validateMime(path, buf) {
  const expected = MIME_BY_EXT[extOf(path)] || null;
  const actual = sniffMime(buf);
  return { expected, actual, ok: !!expected && expected === actual };
}

export function imageDimensions(buf, mime) {
  try {
    if (mime === 'image/png') return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (mime === 'image/gif') return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    if (mime === 'image/jpeg') {
      let i = 2;
      while (i < buf.length) {
        if (buf[i] !== 0xff) { i += 1; continue; }
        const marker = buf[i + 1];
        const len = buf.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
        }
        i += 2 + len;
      }
    }
    if (mime === 'image/webp') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
      if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
      if (chunk === 'VP8L') {
        const b = buf.readUInt32LE(21);
        return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
      }
    }
    if (mime === 'image/svg+xml') {
      const tag = /<svg\b[^>]*>/i.exec(buf.toString('utf8'))?.[0] || '';
      const num = (name) => { const m = new RegExp(`\\s${name}="([\\d.]+)(px)?"`).exec(tag); return m ? Math.round(Number(m[1])) : null; };
      let width = num('width');
      let height = num('height');
      const vb = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/.exec(tag);
      if ((!width || !height) && vb) { width = Math.round(Number(vb[1])); height = Math.round(Number(vb[2])); }
      return width && height ? { width, height } : { width: null, height: null };
    }
  } catch { /* fall through */ }
  return { width: null, height: null };
}

export const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'media';

export function isAllowedPrefix(prefix) {
  return KEY_PREFIX_PATTERNS.some((re) => re.test(prefix));
}

// Immutable, content-hashed key: <prefix><slug>.<sha256[0:16]>.<ext>. The same bytes always map to the same key.
export function objectKeyFor({ prefix, name, hash, ext }) {
  if (!isAllowedPrefix(prefix)) throw new Error(`Object key prefix not in the agreed hierarchy: ${prefix}`);
  if (!/^[0-9a-f]{64}$/.test(hash)) throw new Error('A full SHA-256 is required for an immutable key.');
  const e = ext.toLowerCase() === 'jpeg' ? 'jpg' : ext.toLowerCase();
  if (!UPLOADABLE_EXT.has(e)) throw new Error(`Extension not uploadable: ${ext}`);
  return `${prefix}${slugify(name)}.${hash.slice(0, 16)}.${e}`;
}

export const mediaIdFor = (hash) => `med_${hash.slice(0, 20)}`;
export const externalIdFor = (url) => `ext_${sha256(url).slice(0, 20)}`;
export const publicUrlFor = (base, key) => `${base.replace(/\/+$/, '')}/${key.split('/').map(encodeURIComponent).join('/')}`;

// Registry integrity: unique IDs/keys/hashes, key matches hash, hierarchy, classification and status vocabulary.
export function validateRegistry(registry) {
  const errors = [];
  if (registry?.schemaVersion !== REGISTRY_SCHEMA) errors.push(`schemaVersion must be ${REGISTRY_SCHEMA}`);
  const seen = { id: new Set(), key: new Set(), sha: new Set() };
  const statuses = new Set(['PENDING', 'UPLOADED', 'VERIFIED', 'BLOCKED']);
  for (const o of registry?.objects || []) {
    const where = o.mediaId || o.objectKey;
    for (const [k, v] of [['id', o.mediaId], ['key', o.objectKey], ['sha', o.sha256]]) {
      if (seen[k].has(v)) errors.push(`duplicate ${k}: ${where}`);
      seen[k].add(v);
    }
    if (o.mediaId !== mediaIdFor(o.sha256)) errors.push(`mediaId does not derive from sha256: ${where}`);
    if (!o.objectKey?.includes(`.${o.sha256.slice(0, 16)}.`)) errors.push(`objectKey not content-hashed: ${where}`);
    const prefix = o.objectKey?.slice(0, o.objectKey.lastIndexOf('/') + 1);
    if (!isAllowedPrefix(prefix)) errors.push(`objectKey outside hierarchy: ${where}`);
    if (o.publicUrl !== publicUrlFor(registry.publicBaseUrl, o.objectKey)) errors.push(`publicUrl mismatch: ${where}`);
    if (o.rightsStatus !== 'APPROVED_FOR_PUBLIC_UPLOAD') errors.push(`non-approved object in upload set: ${where}`);
    if (!o.rightsEvidence) errors.push(`missing rights evidence: ${where}`);
    if (!statuses.has(o.uploadStatus)) errors.push(`invalid uploadStatus: ${where}`);
    if (!Number.isSafeInteger(o.bytes) || o.bytes <= 0) errors.push(`invalid size: ${where}`);
    if (o.mimeType !== MIME_BY_EXT[extOf(o.objectKey)]) errors.push(`mime/extension mismatch: ${where}`);
    if (!Array.isArray(o.localPaths) || !o.localPaths.length) errors.push(`no local source: ${where}`);
    if ((o.uploadStatus === 'UPLOADED' || o.uploadStatus === 'VERIFIED') && !o.uploadedAt) errors.push(`upload timestamp missing: ${where}`);
  }
  for (const e of registry?.external || []) {
    if (!CLASSIFICATIONS.includes(e.classification)) errors.push(`invalid external classification: ${e.id}`);
    if (/[?&](X-Amz-|token=|sig=|signature=|Expires=)/i.test(e.url || '')) errors.push(`signed or tokenised URL in public data: ${e.id}`);
  }
  for (const i of registry?.items || []) {
    if (!CLASSIFICATIONS.includes(i.classification)) errors.push(`invalid item classification: ${i.path}`);
  }
  return errors;
}
