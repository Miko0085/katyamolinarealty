import test from 'node:test';
import assert from 'node:assert/strict';
import {transformHtml,stampSite} from '../scripts/stamp-idx-release.mjs';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const sha='a'.repeat(40);
test('removes only Residential header links in all languages and preserves anchor and editorial links',()=>{
 for(const lang of ['','es/','ru/']){
 const html='<header><nav><a href="real-estate.html#residential">Residential</a><a href="real-estate.html#commercial">Commercial</a></nav></header><main><section id="residential"><a href="#residential">Link</a></section></main>';
 const r=transformHtml(html,sha,lang+'index.html');assert.equal(r.removed,1);assert.match(r.html,/id="residential"/);assert.match(r.html,/href="#residential"/);assert.match(r.html,/#commercial/);}
});
test('versions local JS CSS and retains relative paths, other query values, fragments and external URLs',()=>{
 const html='<script src="../assets/site.js?v=28&x=1"></script><link href="../assets/site.css#x" rel="stylesheet"><script src="https://cdn.example/a.js"></script><img src="../assets/a.png">';
 const r=transformHtml(html,sha,'es/index.html');assert.equal(r.versioned,2);assert.ok(r.html.includes('../assets/site.js?v='+sha+'&amp;x=1'));assert.ok(r.html.includes('../assets/site.css?v='+sha+'#x'));assert.ok(r.html.includes('https://cdn.example/a.js'));assert.ok(r.html.includes('../assets/a.png'));assert.equal(transformHtml(r.html,sha,'es/index.html').html,r.html);
});
test('staged release retains existing headers and stamps idempotently',()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'idx-stamp-'));try{fs.mkdirSync(path.join(dir,'assets'));fs.writeFileSync(path.join(dir,'index.html'),'<script src="assets/site.js"></script>');fs.writeFileSync(path.join(dir,'_headers'),'/*\n  X-Robots-Tag: noindex\n');assert.equal(stampSite(dir,sha).changed,1);assert.equal(stampSite(dir,sha).changed,0);const h=fs.readFileSync(path.join(dir,'_headers'),'utf8');assert.match(h,/X-Robots-Tag: noindex/);assert.equal(h.match(/Cache-Control:/g).length,1);}finally{fs.rmSync(dir,{recursive:true,force:true});}});
