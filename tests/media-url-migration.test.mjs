import assert from 'node:assert/strict';
import test from 'node:test';
import { PROTECTED, buildRules, rewrite } from '../scripts/r2/apply-media-urls.mjs';

const U = 'https://media.molinagroup.co/shared/editorial-image-3.ee5ea9bad2244c58.jpg';
const H = 'https://media.molinagroup.co/shared/hero-yachts.2b908693faa88230.webp';
const rules = buildRules([
  { localPath: 'assets/image-3.jpg', publicUrl: U },
  { localPath: 'assets/hero-yachts.webp', publicUrl: H },
]);

test('rewrites relative, parent-relative and absolute self-host paths', () => {
  const src = '<img src="assets/image-3.jpg"><img src="../assets/image-3.jpg"><meta content="https://miko0085.github.io/katyamolinarealty/assets/image-3.jpg"><a href="https://molinagroup.co/assets/image-3.jpg">';
  const { out } = rewrite('x.html', src, rules);
  assert.equal(out.split(U).length - 1, 4);
  assert.ok(!out.includes('assets/image-3.jpg'));
});

test('stylesheet sibling urls keep their quotes and leave no placeholder', () => {
  const { out } = rewrite('assets/site.css', "a{background:url(image-3.jpg)}b{background:url('image-3.jpg')}c{background:url(\"image-3.jpg\")}", rules);
  assert.equal(out, `a{background:url(${U})}b{background:url('${U}')}c{background:url("${U}")}`);
});

test('bare names are not touched outside stylesheets or the artwork map', () => {
  const src = "const note='image-3.jpg is legacy';";
  assert.equal(rewrite('assets/other.js', src, rules).out, src);
  assert.equal(rewrite('page.css', 'x{background:url(image-3.jpg)}', rules).out, 'x{background:url(image-3.jpg)}');
});

test('artwork map and its prefix are patched together so absolute URLs are not prefixed', () => {
  const src = "const artwork=({'yachting.html':'hero-yachts.webp'})[page];candidate.src='assets/'+artwork";
  const { out } = rewrite('assets/site.js', src, rules);
  assert.ok(out.includes(`'yachting.html':'${H}'`));
  assert.ok(out.includes("(artwork.indexOf('://')>0?'':'assets/')+artwork"));
});

test('does not match names that merely end with a mapped name', () => {
  const src = '<img src="assets/big-image-3.jpg"><img src="assets/image-3.jpg.bak">';
  assert.equal(rewrite('x.html', src, rules).out, src);
});

test('second run is a no-op (idempotent)', () => {
  const once = rewrite('assets/site.css', 'a{background:url(image-3.jpg)}', rules).out;
  const twice = rewrite('assets/site.css', once, rules);
  assert.equal(twice.out, once);
  assert.equal(twice.hits.length, 0);
});

test('localization, ES/RU pages and shared layout files are protected in task scope', () => {
  for (const f of ['es/index.html', 'ru/contact.html', 'assets/i18n.js', 'assets/content-locales.json', 'assets/site.js', 'assets/site.css', 'scripts/sync-global-layout.mjs']) {
    assert.ok(PROTECTED.some((re) => re.test(f)), f);
  }
  assert.ok(!PROTECTED.some((re) => re.test('developments.html')));
});

test('runtime URL builders (assetUrl / new URL with currentScript.src) receive absolute R2 URLs', () => {
  const builder = "const assetUrl=f=>new URL(f,base).href;picture.src=assetUrl(x?'hero-aviation.webp':'image-3.jpg');";
  const out = rewrite('assets/site.js', builder, rules).out;
  assert.ok(out.includes(`'${U}'`));
  assert.ok(out.includes("'hero-aviation.webp'"));
  const fallback = "const fallbackImage=new URL('image-3.jpg',document.currentScript.src).href;";
  assert.equal(rewrite('assets/development-card-images.js', fallback, rules).out, `const fallbackImage=new URL('${U}',document.currentScript.src).href;`);
  const plain = "const label='image-3.jpg';";
  assert.equal(rewrite('assets/other.js', plain, rules).out, plain);
});
