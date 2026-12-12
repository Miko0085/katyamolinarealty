// Release-only transform: no network, no source-tree edits, no deployment.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
export function transformHtml(html,revision,page='index.html',production=false){
 if(!/^[a-f0-9]{40}$/.test(revision))throw Error('Full commit SHA required');
 let removed=0,versioned=0;
 const origin='https://molinagroup.co';
 const pageUrl=new URL('/'+page.replaceAll('\\','/'),origin);
 const local=value=>{try{const u=new URL(value,pageUrl);return u.origin===origin?u:null;}catch{return null;}};
 const attr=(tag,name)=>{const m=tag.match(new RegExp('\\s'+name+'\\s*=\\s*(["\'])(.*?)\\1','i'));return m?.[2];};
 // Restrict anchor removal to header menus (including mobile navigation inside header).
 html=html.replace(/<header\b[^>]*>[\s\S]*?<\/header\s*>/gi,header=>header.replace(/<a\b[^>]*>[\s\S]*?<\/a\s*>/gi,a=>{
  const u=local(attr(a.match(/^<a\b[^>]*>/i)[0],'href')||'');
  if(u&&/^\/(?:(?:es|ru)\/)?real-estate(?:\.html)?\/?$/i.test(u.pathname)&&u.hash==='#residential'){removed++;return '';}
  return a;
 }));
 // Version local script sources and CSS links; leave external resources and other query parameters intact.
 html=html.replace(/<(?:script|link)\b[^>]*>/gi,tag=>{
  const isScript=/^<script\b/i.test(tag),name=isScript?'src':'href',raw=attr(tag,name);
  if(!raw||raw.startsWith('//')||/^[a-z][a-z0-9+.-]*:/i.test(raw))return tag;
  const u=local(raw.replaceAll('&amp;','&'));
  if(!u||!u.pathname.startsWith('/assets/')||!(isScript?/\.(?:m?js)$/i:/\.css$/i).test(u.pathname))return tag;
  const hashAt=raw.indexOf('#'),hash=hashAt<0?'':raw.slice(hashAt),withoutHash=hashAt<0?raw:raw.slice(0,hashAt),qAt=withoutHash.indexOf('?'),pathname=qAt<0?withoutHash:withoutHash.slice(0,qAt);
  const q=new URLSearchParams(qAt<0?'':withoutHash.slice(qAt+1).replaceAll('&amp;','&'));q.set('v',revision);
  const next=pathname+'?'+q.toString().replaceAll('&','&amp;')+hash;
  if(next!==raw)versioned++;
  return tag.replace(new RegExp('(\\s'+name+'\\s*=\\s*)(["\'])(.*?)\\2','i'),(_,prefix,quote)=>prefix+quote+next+quote);
 });
 return {html,removed,versioned};
}
export function stampSite(root,revision,{production=false}={}){
 root=path.resolve(root);
 if(!/^[a-f0-9]{40}$/.test(revision))throw Error('Full commit SHA required');
 if(fs.existsSync(path.join(root,'.git'))||!fs.existsSync(path.join(root,'assets'))||!fs.existsSync(path.join(root,'index.html')))throw Error('Expected staged site directory, not repository');
 const pages=[];
 function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isSymbolicLink())throw Error('Unexpected symlink '+p);if(e.isDirectory()){if(e.name!=='_worker.js')walk(p);}else if(e.name.endsWith('.html'))pages.push(p);}}
 walk(root);
 const result={pages:pages.length,changed:0,removed:0,versioned:0};
 for(const p of pages){const before=fs.readFileSync(p,'utf8'),next=transformHtml(before,revision,path.relative(root,p),production);result.removed+=next.removed;result.versioned+=next.versioned;if(before!==next.html){fs.writeFileSync(p,next.html);result.changed++;}}
 for(const route of ['real-estate.html','es/real-estate.html','ru/real-estate.html']){const p=path.join(root,route);if(fs.existsSync(p)&&!/\bid=["']residential["']/.test(fs.readFileSync(p,'utf8')))throw Error('Legacy residential anchor missing: '+route);}
 // Runtime-created scripts/imports may not have a query version. Revalidate local assets, retaining existing security headers.
 const headers=path.join(root,'_headers');let h=fs.existsSync(headers)?fs.readFileSync(headers,'utf8'):'';
 const marker='# IDX-PRODUCTION-HOTFIX-001';
 if(!h.includes(marker)){h=h.trimEnd()+'\n\n'+marker+'\n/assets/*\n  Cache-Control: public, max-age=0, must-revalidate\n';fs.writeFileSync(headers,h);}
 return result;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const [root,revision]=process.argv.slice(2);if(!root||!revision)throw Error('Usage: node scripts/stamp-idx-release.mjs STAGED_SITE FULL_SHA');console.log(JSON.stringify(stampSite(root,revision),null,2));
}
