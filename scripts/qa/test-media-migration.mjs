// Media URL migration rendering QA (pre-upload): original site vs migrated copy.
// Requests to the R2 public host are fulfilled from the registry's local bytes, so the test proves that
// rewritten references resolve, keep identical intrinsic and rendered sizes, and that no mapped local file is still requested.
// Usage: node scripts/qa/test-media-migration.mjs <original_root> <migrated_root> <out.json>
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const [ORIG, MIGR, OUT] = process.argv.slice(2);
const REAL = process.env.REAL_R2 === '1'; // real public R2 host instead of registry-byte emulation
const registry = JSON.parse(fs.readFileSync(path.join(MIGR, 'data/media-registry.json'), 'utf8'));
const base = registry.publicBaseUrl;
const byKey = new Map(registry.objects.map((o) => [o.objectKey, o]));
const mappedNames = new Set(registry.objects.flatMap((o) => o.localPaths.map((p) => path.posix.basename(p))));
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png', ttf: 'font/ttf' };
const ROUTES = ['index', 'about', 'buy', 'rent', 'sell', 'contact', 'developments', 'development-viceroy-residences', 'development-st-regis-brickell',
  'agents', 'agent-hybrid', 'blog', 'articles', 'journal-branded-residences-guide', 'yachting', 'investments', 'partnerships', 'property-details',
  'es/index', 'ru/index', 'es/contact', 'ru/investments'];

function serve(root) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(root, p);
    if (!file.startsWith(path.resolve(root)) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

const SNAPSHOT = `async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
  window.scrollTo(0, 0);
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); })));
  const norm = (u) => { const m = /([a-z0-9-]+?)(?:\\.[0-9a-f]{16})?\\.(jpg|webp|svg|png)/i.exec(u || ''); return m ? m[0] : u; };
  const imgs = [...document.images].filter(i => !/ytimg|lofty|burgess/.test(i.currentSrc || i.src)).map(i => ({
    w: i.naturalWidth, h: i.naturalHeight, bw: Math.round(i.getBoundingClientRect().width), bh: Math.round(i.getBoundingClientRect().height), ok: i.complete && i.naturalWidth > 0 }));
  const bgs = [...document.querySelectorAll('*')].map(e => getComputedStyle(e).backgroundImage).filter(b => b && b.includes('url(') && !/ytimg|lofty|burgess/.test(b)).length;
  return { imgs, bgs, height: document.documentElement.scrollHeight };
}`;

const origSrv = await serve(ORIG); const migrSrv = await serve(MIGR);
const browser = await chromium.launch();
const rows = []; let pass = true;
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  for (const route of ROUTES) {
    const result = {};
    for (const [label, srv] of [['original', origSrv], ['migrated', migrSrv]]) {
      const ctx = await browser.newContext({ viewport: vp, serviceWorkers: 'block' });
      const media = { r2: 0, r2Missing: [], localMapped: [] };
      await ctx.route(/^https:\/\/(i\.ytimg|.*youtube|.*google|.*gstatic|cdnjs|ipwho)\./, (r) => r.abort());
      if (REAL) ctx.on('response', (resp) => { if (resp.url().startsWith(base + '/')) { if (resp.status() === 200) media.r2 += 1; else media.r2Missing.push(`${resp.url()} ${resp.status()}`); } });
      else await ctx.route(new RegExp('^' + base.replace(/[.]/g, '\\.') + '/'), (r) => {
        const key = decodeURIComponent(new URL(r.request().url()).pathname.slice(1));
        const o = byKey.get(key);
        if (!o) { media.r2Missing.push(key); return r.fulfill({ status: 404 }); }
        media.r2 += 1;
        return r.fulfill({ status: 200, contentType: o.mimeType, body: fs.readFileSync(path.join(MIGR, o.localPaths[0])) });
      });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
      page.on('request', (rq) => { const u = new URL(rq.url()); if (u.host.startsWith('127.0.0.1') && mappedNames.has(path.posix.basename(u.pathname))) media.localMapped.push(u.pathname); });
      const url = `http://127.0.0.1:${srv.address().port}/${route.endsWith('index') ? route.slice(0, -5) : route + '.html'}`;
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForTimeout(400);
      const snap = await page.evaluate(`(${SNAPSHOT})()`);
      result[label] = { ...snap, errors, media };
      await ctx.close();
    }
    const o = result.original; const m = result.migrated;
    const sameImgs = JSON.stringify(o.imgs) === JSON.stringify(m.imgs);
    const newlyBroken = m.imgs.filter((i, k) => !i.ok && o.imgs[k]?.ok).length;
    const ok = sameImgs && newlyBroken === 0 && o.bgs === m.bgs && Math.abs(o.height - m.height) <= 2
      && m.media.localMapped.length === 0 && m.media.r2Missing.length === 0 && m.errors.length === o.errors.length;
    pass &&= ok;
    rows.push({ route, viewport: vp.width, pass: ok, images: m.imgs.length, imagesIdentical: sameImgs, newlyBroken, preExistingUnloaded: o.imgs.filter((i) => !i.ok).length, backgrounds: [o.bgs, m.bgs], height: [o.height, m.height],
      r2Requests: m.media.r2, r2Missing: m.media.r2Missing, localMappedRequests: m.media.localMapped, originalLocalMappedRequests: o.media.localMapped.length, errors: m.errors });
    console.log(`${ok ? 'PASS' : 'FAIL'} ${String(vp.width).padEnd(4)} ${route.padEnd(36)} imgs=${m.imgs.length} r2=${m.media.r2} localMapped=${m.media.localMapped.length} (orig ${o.media.localMapped.length})`);
  }
}
await browser.close(); origSrv.close(); migrSrv.close();
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ classification: REAL ? 'LOCAL_PAGES_REAL_R2_BROWSER' : 'LOCAL_EMULATED_R2_BROWSER (R2 host fulfilled from registry bytes)', pass, rows }, null, 2) + '\n');
console.log(pass ? 'PASS' : 'FAIL');
process.exitCode = pass ? 0 : 1;
