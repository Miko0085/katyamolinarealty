// Hosting-independent SEO and image metadata, applied only to a staged release.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const origin='https://molinagroup.co';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const attr=(tag,n)=>tag.match(new RegExp('\\s'+n+'\\s*=\\s*(["\'])(.*?)\\1','i'))?.[2];
const set=(tag,n,v)=>{const re=new RegExp('(\\s'+n+'\\s*=\\s*)(["\'])(.*?)\\2','i');return re.test(tag)?tag.replace(re,(_,a)=>a+'"'+esc(v)+'"'):tag.replace(/\s*\/?>$/,m=>' '+n+'="'+esc(v)+'"'+m);};
const descriptions={
 'index.html':'Explore luxury real estate, new developments, yachts, investment opportunities and private client advisory with Molina Group in South Florida.',
 'es/index.html':'Explore propiedades de lujo, nuevos desarrollos, yates, oportunidades de inversión y asesoría privada con Molina Group en el sur de Florida.',
 'ru/index.html':'Элитная недвижимость, новостройки, яхты, инвестиционные возможности и персональные консультации Molina Group в Южной Флориде.',
 'real-estate.html':'Explore residential and commercial properties for sale and rent in South Florida with Molina Group.',
 'es/real-estate.html':'Explore propiedades residenciales y comerciales en venta y alquiler en el sur de Florida con Molina Group.',
 'ru/real-estate.html':'Жилая и коммерческая недвижимость на продажу и в аренду в Южной Флориде с Molina Group.'
};
export function canonical(page){return origin+'/'+page.replaceAll('\\','/').replace(/(^|\/)index\.html$/,'$1').replace(/\.html$/,'');}
function targetPage(href,page){try{const u=new URL(href,new URL('/'+page,origin));if(u.origin!==origin&&!(u.hostname==='miko0085.github.io'&&u.pathname.startsWith('/katyamolinarealty/')))return null;let p=u.pathname.replace(/^\/katyamolinarealty\//,'/').replace(/^\//,'');if(!p||p.endsWith('/'))p+='index.html';else if(!p.endsWith('.html'))p+='.html';return p;}catch{return null;}}
export function extractDescription(html,page){
 if(/(?:^|\/)property-/.test(page))return null;
 const main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||'';
 const clean=x=>x.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
 const preferred=[...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>clean(m[1])).filter(p=>p.length>=65&&!/^(?:Sources reviewed|Location:|Demo listing|Preview|Disclaimer|©)/i.test(p));
 const p=preferred[0];if(!p)return null;
 if(p.length<=180)return p;
 const cut=p.slice(0,177),last=cut.lastIndexOf(' ');return cut.slice(0,last>80?last:177)+'…';
}
export function optimizeHtml(html,page,pages,media,{production=true,variants=new Map()}={}){
 let dimensions=0,alternates=0,missingDescription=false;
 // Never generate a canonical for the shared dynamic MLS details route.
 const dynamic=page.endsWith('property-mls.html');
 if(production&&!dynamic&&page!=='404.html'){
 html=html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i,head=>{
  const existing=new Map();
  let canonicalSeen=false;
  head=head.replace(/<link\b[^>]*>/gi,tag=>{
   const rel=attr(tag,'rel'),lang=attr(tag,'hreflang'),href=attr(tag,'href');
   if(rel==='canonical'){if(canonicalSeen)return '';canonicalSeen=true;return set(tag,'href',canonical(page));}
   if(rel==='alternate'&&lang&&href){const p=targetPage(href,page);if(!p||!pages.has(p))return '';existing.set(lang,p);alternates++;return set(tag,'href',canonical(p));}
   return tag;
  });
  let extra=canonicalSeen?'':'<link rel="canonical" href="'+canonical(page)+'">';
  if(existing.has('en-US')&&!existing.has('x-default'))extra+='<link rel="alternate" hreflang="x-default" href="'+canonical(existing.get('en-US'))+'">';
  head=head.replace(/<meta\b[^>]*>/gi,tag=>attr(tag,'property')==='og:url'?set(tag,'content',canonical(page)):tag);
  if(!/<meta\b[^>]*\bname=["']description["']/i.test(head)){
    const d=descriptions[page]||extractDescription(html,page);if(d)extra+='<meta name="description" content="'+esc(d)+'">';else missingDescription=true;
  }
  return head.replace(/<\/head>/i,extra+'</head>');
 });
 }
 html=html.replace(/<(?:img|source)\b[^>]*>/gi,tag=>{
  const url=attr(tag,'src')||attr(tag,'srcset'),m=media.get(url);
  if(!m||!Number.isInteger(m.width)||!Number.isInteger(m.height)||m.width<=0||m.height<=0)return tag;
  // Intrinsic dimensions can become CSS presentational hints and override the
  // approved aspect-ratio when height is not explicitly reset. Keep baseline
  // geometry unchanged. Only a template reviewed in browser may opt in.
  if(/\sdata-perf-intrinsic=(["'])approved\1/i.test(tag)&&!attr(tag,'width')&&!attr(tag,'height')){
   tag=set(tag,'width',m.width);tag=set(tag,'height',m.height);dimensions+=2;
  }
  if(/^<img\b/i.test(tag)&&!attr(tag,'decoding'))tag=set(tag,'decoding','async');
  // Only homepage below-fold images; shared originals elsewhere stay untouched.
  if(/^<img\b/i.test(tag)&&/^(?:(?:es|ru)\/)?index\.html$/.test(page)&&attr(tag,'loading')==='lazy'&&!attr(tag,'srcset')&&variants.has(url)){
   const v=variants.get(url);tag=set(tag,'srcset',v.map(x=>x.publicUrl+' '+x.width+'w').join(', ')+', '+url+' '+m.width+'w');
   // Conservative full-width mobile, up to three card columns on desktop.
   tag=set(tag,'sizes','(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 40vw');
  }
  return tag;
 });
 // Preserve the approved hero and its mobile art direction. Lazy-load only explicit below-fold homepage tiles and portrait.
 if(/^(?:(?:es|ru)\/)?index\.html$/.test(page)){
 html=html.replace(/<img\b[^>]*>/gi,tag=>{const src=attr(tag,'src')||'';if(src.includes('/agents/katya-molina/')&&!attr(tag,'loading'))return set(tag,'loading','lazy');return tag;});
 }
 return {html,dimensions,alternates,missingDescription};
}
export function run(root,registryPath,{production=false,auditOnly=false,variantRegistry=null}={}){
 root=path.resolve(root);if(fs.existsSync(path.join(root,'.git'))||!fs.existsSync(path.join(root,'assets'))||!fs.existsSync(path.join(root,'index.html')))throw Error('Use staged site, not repository');
 const registry=JSON.parse(fs.readFileSync(registryPath,'utf8'));
 const media=new Map(registry.objects.filter(o=>o.uploadStatus==='VERIFIED'&&o.rightsStatus==='APPROVED_FOR_PUBLIC_UPLOAD').map(o=>[o.publicUrl,o]));
 const variants=new Map();
 if(variantRegistry){
  const reg=JSON.parse(fs.readFileSync(variantRegistry,'utf8'));
  for(const o of reg.objects){
   const parent=media.get(o.parentUrl);
   if(!parent||o.parentMediaId!==parent.mediaId||o.uploadStatus!=='VERIFIED'||o.rightsStatus!=='APPROVED_FOR_PUBLIC_UPLOAD'||!o.publicUrl.startsWith('https://media.molinagroup.co/')||o.width>=parent.width)continue;
   const rows=variants.get(o.parentUrl)||[];rows.push(o);variants.set(o.parentUrl,rows);
  }
  for(const rows of variants.values())rows.sort((a,b)=>a.width-b.width);
 }
 const pages=new Set();
 function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isSymbolicLink())throw Error('Symlink '+p);if(e.isDirectory()){if(e.name!=='_worker.js')walk(p);}else if(e.name.endsWith('.html'))pages.add(path.relative(root,p).replaceAll('\\','/'));}}
 walk(root);
 const report={pages:pages.size,changed:0,dimensions:0,alternates:0,missingDescriptions:[],homeImages:[],production,auditOnly};
 for(const page of pages){const p=path.join(root,page),before=fs.readFileSync(p,'utf8');const r=optimizeHtml(before,page,pages,media,{production,variants});report.dimensions+=r.dimensions;report.alternates+=r.alternates;if(r.missingDescription)report.missingDescriptions.push(page);
 if(before!==r.html){report.changed++;if(!auditOnly)fs.writeFileSync(p,r.html);}
 if(page==='index.html'){const urls=new Set([...before.matchAll(/<(?:img|source)\b[^>]*>/gi)].map(m=>attr(m[0],'src')||attr(m[0],'srcset')));report.homeImages=[...urls].map(u=>media.get(u)).filter(Boolean).map(({publicUrl,bytes,width,height,mimeType})=>({publicUrl,bytes,width,height,mimeType}));}
 }
 return report;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const [root,registry,...flags]=process.argv.slice(2);if(!root||!registry)throw Error('Usage: node optimize-release.mjs SITE MEDIA_REGISTRY [--production] [--audit]');
 console.log(JSON.stringify(run(root,registry,{production:flags.includes('--production'),auditOnly:flags.includes('--audit'),variantRegistry:flags.find(f=>f.startsWith('--variants='))?.slice(11)}),null,2));
}
