import fs from 'node:fs';
import path from 'node:path';

const htmlFiles = fs.readdirSync('.').filter((name) => name.endsWith('.html')).sort();
const pages = new Map(htmlFiles.map((name) => [name, fs.readFileSync(name, 'utf8')]));
const report = { routes: htmlFiles.length, redirects: [], invalidRedirects: [], rootAbsoluteReferences: [], missingLocalFiles: [], brokenAnchors: [], duplicateIds: [], missingAlt: [], headingCount: [], noindexMissing: [], missingDescriptions: [], missingCanonical: [], externalReferenceCount: 0, localReferenceCount: 0, cssUrlCount: 0 };
const idsByPage = new Map();
const redirectPages = new Set();
const refs = [];
for (const [page, html] of pages) {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  for (const id of new Set(duplicates)) report.duplicateIds.push({ page, id });
  idsByPage.set(page, new Set(ids));
  const refresh = html.match(/<meta\b[^>]*http-equiv=["']?refresh[^>]*content=["']\s*\d+\s*;\s*url=([^"']+)["']/i);
  if (refresh) {
    redirectPages.add(page);
    const target = refresh[1].trim();
    report.redirects.push({ page, target });
  }
  else {
    const h1 = (html.match(/<h1\b/gi) || []).length;
    if (h1 !== 1) report.headingCount.push({ page, h1 });
    for (const image of html.matchAll(/<img\b[^>]*>/gi)) if (!/\balt\s*=/.test(image[0])) report.missingAlt.push(page);
    if (!/<meta\b[^>]*name=["']description["']/i.test(html)) report.missingDescriptions.push(page);
    if (!/<link\b[^>]*rel=["']canonical["']/i.test(html)) report.missingCanonical.push(page);
  }
  if (!/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(html)) report.noindexMissing.push(page);
  for (const m of html.matchAll(/\b(href|src)=["']([^"']+)["']/gi)) refs.push({ from: page, raw: m[2], kind: m[1] });
  for (const m of html.matchAll(/\bsrcset=["']([^"']+)["']/gi)) for (const item of m[1].split(',')) refs.push({ from: page, raw: item.trim().split(/\s+/)[0], kind: 'srcset' });
}
for (const { page, target } of report.redirects) {
  const parsed = new URL(target, `https://prototype.invalid/${page}`);
  const targetFile = parsed.pathname.replace(/^\//, '');
  const targetId = decodeURIComponent(parsed.hash.slice(1));
  if (!fs.existsSync(targetFile) || targetFile === page || (targetId && pages.has(targetFile) && !idsByPage.get(targetFile)?.has(targetId))) report.invalidRedirects.push({ page, target });
}
for (const file of fs.readdirSync('assets').filter((name) => name.endsWith('.css'))) {
  const css = fs.readFileSync(path.join('assets', file), 'utf8');
  for (const m of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) { report.cssUrlCount++; refs.push({ from: path.join('assets', file), raw: m[1].trim(), kind: 'css-url' }); }
}
for (const ref of refs) {
  const raw = ref.raw;
  if (!raw || /^(mailto:|tel:|data:|blob:|javascript:|#)/i.test(raw)) continue;
  let url;
  try { url = new URL(raw, `https://prototype.invalid/${ref.from.replaceAll('\\', '/')}`); } catch { continue; }
  if (/^https?:$/.test(url.protocol) && url.origin !== 'https://prototype.invalid') { report.externalReferenceCount++; continue; }
  const rootAbsolute = raw.startsWith('/');
  if (rootAbsolute) report.rootAbsoluteReferences.push({ from: ref.from, raw, kind: ref.kind });
  const target = url.pathname.replace(/^\//, '') || ref.from;
  report.localReferenceCount++;
  if (!fs.existsSync(target)) { report.missingLocalFiles.push({ from: ref.from, raw, target, kind: ref.kind }); continue; }
  if (ref.kind === 'href' && url.hash && pages.has(target) && !redirectPages.has(target) && !idsByPage.get(target)?.has(decodeURIComponent(url.hash.slice(1)))) report.brokenAnchors.push({ from: ref.from, raw, target, id: decodeURIComponent(url.hash.slice(1)) });
}
fs.mkdirSync('artifacts/qa/MOLINA-GLOBAL-AUDIT-001', { recursive: true });
fs.writeFileSync('artifacts/qa/MOLINA-GLOBAL-AUDIT-001/static-audit.json', `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ ...report, rootAbsoluteReferences: report.rootAbsoluteReferences.slice(0, 20), missingLocalFiles: report.missingLocalFiles.slice(0, 20), brokenAnchors: report.brokenAnchors.slice(0, 20) }, null, 2));
