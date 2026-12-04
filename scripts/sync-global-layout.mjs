#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function renderLayout(html, filename, templates) {
 const headerRe=/<div class="brand-band site-header">\s*<div class="wrap">\s*<header>[\s\S]*?<\/header>\s*<\/div>\s*<\/div>/g;
 const footerRe=/<footer\b[^>]*>[\s\S]*?<\/footer>/g;
 const hs=[...html.matchAll(headerRe)],fs=[...html.matchAll(footerRe)];
 if(!hs.length&&!fs.length&&/<meta[^>]+http-equiv=["']?refresh/i.test(html))return {html,kind:"redirect"};
 if(hs.length!==1||fs.length!==1)throw Error(filename+": expected exactly one site header and footer");
 const old=hs[0][0],oldFooter=fs[0][0];
 const cta=old.match(/<a\b[^>]*class="btn"[^>]*href="([^"]+)"/)?.[1];
 if(!cta||!(/^(?:contact\.html|#[\w-]+)$/.test(cta)))throw Error(filename+": unrecognized header CTA "+cta);
 let h=templates.header.replace("@@HEADER_CTA@@",cta);
 // Preserve exact current-page state from the original header; infer only exact destinations.
 const activeControls=new Set([...old.matchAll(/<button\b[^>]*aria-current="page"[^>]*>/g)].map(m=>m[0].match(/aria-controls="([^"]+)"/)?.[1]).filter(Boolean));
 const activeLinks=new Set([...old.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)].map(m=>m[0].match(/href="([^"]+)"/)?.[1]).filter(Boolean).map(x=>x==="blog.html"&&filename==="articles.html"?"articles.html":x));
 h=h.replace(/<button\b[^>]*>/g,m=>activeControls.has(m.match(/aria-controls="([^"]+)"/)?.[1])?m.replace(/>$/,' aria-current="page">'):m);
 h=h.replace(/<a\b[^>]*>/g,m=>{const href=m.match(/href="([^"]+)"/)?.[1];return href&&(activeLinks.has(href)||href===filename)&&!m.includes('class="btn"')&&!m.includes('aria-label="Molina home"')?m.replace(/>$/,' aria-current="page">'):m});
 let variant="footer";
 if(/class="campaign-footer"/.test(oldFooter)){variant="footer-campaign-"+filename.replace(/^landing-viceroy-/,"").replace(/\.html$/,"");if(!templates[variant])throw Error(filename+": unknown campaign footer")}
 else if(!/class="footer mol-footer"/.test(oldFooter)){if(/^agent-(digital|hybrid|luxury)\.html$/.test(filename))variant="footer-agent";else throw Error(filename+": unknown footer variant")}
 const out=html.replace(hs[0][0],()=>h).replace(oldFooter,()=>templates[variant]);
 const strip=s=>s.replace(headerRe,"@@HEADER@@").replace(footerRe,"@@FOOTER@@");
 if(strip(out)!==strip(html))throw Error(filename+": non-layout change");
 return {html:out,kind:variant};
}
const dir=path.join(root,'templates/layout');
const templates=Object.fromEntries(fs.readdirSync(dir).filter(p=>p.endsWith('.html')).map(p=>[p.slice(0,-5),fs.readFileSync(path.join(dir,p),'utf8').trim()]));
const check=process.argv.includes('--check');const files=fs.readdirSync(root).filter(p=>p.endsWith('.html'));const results=[];const pending=[];
for(const p of files){const f=path.join(root,p),original=fs.readFileSync(f,'utf8');const result=renderLayout(original,p,templates);const again=renderLayout(result.html,p,templates);if(again.html!==result.html)throw Error(p+': not idempotent');results.push({path:p,kind:result.kind,changed:result.html!==original});if(result.html!==original)pending.push([f,result.html]);}
if(!check)for(const [f,s] of pending)fs.writeFileSync(f,s);
console.log(JSON.stringify({mode:check?'check':'write',pages:results.length,changes:pending.length,variants:results.reduce((a,x)=>(a[x.kind]=(a[x.kind]||0)+1,a),{}),changed:results.filter(x=>x.changed).map(x=>x.path)},null,2));if(check&&pending.length)process.exitCode=1;
