import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const mediaExt = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.ttf', '.otf', '.woff', '.woff2']);
const local = [];
function walk(folder) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) { walk(file); continue; }
    if (!mediaExt.has(path.extname(file).toLowerCase())) continue;
    const data = fs.readFileSync(file);
    const normalized = file.replaceAll('\\', '/');
    const isOutfit = normalized === 'assets/fonts/Outfit-VariableFont_wght.ttf';
    local.push({ path: normalized, bytes: data.length, sha256: crypto.createHash('sha256').update(data).digest('hex').toUpperCase(), source: isOutfit ? 'Google Fonts repository (source/license recorded in MOLINA_DESIGN_SYSTEM.md)' : 'Not recorded in source snapshot', rightsStatus: isOutfit ? 'VERIFIED — SIL Open Font License 1.1 per project record' : 'OWNER CONFIRMATION REQUIRED', allowedUse: isOutfit ? 'Use under recorded OFL terms' : 'Existing local noindex preview only; no additional redistribution or production claim', actionBeforeProduction: isOutfit ? 'Retain OFL notices with redistribution' : 'Confirm source, rights-holder, license and allowed production use' });
  }
}
walk('assets');
const external = new Map();
for (const page of fs.readdirSync('.').filter((name) => name.endsWith('.html'))) {
  const html = fs.readFileSync(page, 'utf8');
  for (const match of html.matchAll(/(?:src|href)=["'](https?:\/\/[^"']+)["']/gi)) {
    let url;
    try { url = new URL(match[1]); } catch { continue; }
    if (!['i.ytimg.com', 'img.youtube.com'].includes(url.hostname)) continue;
    if (!external.has(url.href)) external.set(url.href, new Set());
    external.get(url.href).add(page);
  }
}
const out = 'artifacts/qa/MOLINA-GLOBAL-AUDIT-001';
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'asset-licensing-inventory.json'), `${JSON.stringify({ localAssets: local, externalYouTubeThumbnails: [...external].map(([url, refs]) => ({ url, source: 'YouTube thumbnail endpoint; source video/channel ownership not validated', rightsStatus: 'PENDING VERIFICATION', referencedBy: [...refs].sort() })) }, null, 2)}\n`);
console.log(JSON.stringify({ localAssets: local.length, externalYouTubeThumbnailUrls: external.size }, null, 2));
