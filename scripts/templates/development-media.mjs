// ND-07: deterministic, verified-only media overlay for TPL-05. No network or R2 writes.
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const base='https://media.molinagroup.co/';
const fail=(ok,message)=>{if(!ok)throw Error(message)};
const stem=x=>x.objectKey.split('/').at(-1).replace(/\.[a-f0-9]{16}\.(webp|pdf)$/,'');
export function mediaForProject(rows,slug){
 fail(Array.isArray(rows)&&rows.length>0&&/^[a-z0-9-]+$/.test(slug),'Missing project media '+slug);
 for(const x of rows)fail(x.project===slug&&['hero','gallery','floorplans','thumbnails','brochures'].includes(x.role)&&/^[a-f0-9]{64}$/.test(x.sha256)&&new RegExp('^developments/'+slug+'/'+x.role+'/[a-z0-9-]+\\.'+x.sha256.slice(0,16)+'\\.'+(x.role==='brochures'?'pdf':'webp')+'$').test(x.objectKey)&&x.publicUrl===base+x.objectKey&&Number.isSafeInteger(x.bytes)&&x.bytes>0&&(x.role==='brochures'||(Number.isSafeInteger(x.width)&&x.width>0&&Number.isSafeInteger(x.height)&&x.height>0)),'Invalid media '+x.objectKey);
 const pick=role=>rows.filter(x=>x.role===role);
 const heroes=pick('hero'),desktop=heroes.filter(x=>x.category==='hero-desktop'||stem(x).endsWith('-hero-desktop')),mobile=heroes.filter(x=>x.category==='hero-mobile'||stem(x).endsWith('-hero-mobile'));
 const gallery=pick('gallery'),plans=pick('floorplans'),brochures=pick('brochures'),thumbs=pick('thumbnails');
 fail(heroes.length===2&&desktop.length===1&&mobile.length===1&&gallery.length>0,'Hero/gallery contract '+slug);
 const lookup=new Map();for(const t of thumbs){if(t.category==='catalogue-card')continue;const s=stem(t).replace(/-(thumb|thumbnail)$/,'');if(!lookup.has(s))lookup.set(s,[]);lookup.get(s).push(t)}
 const thumb=x=>{const candidates=lookup.get(stem(x).replace(/-gallery$/,''))||[];return candidates.length===1?candidates[0]:x};
 const cards=thumbs.filter(x=>x.category==='catalogue-card');
 return {desktop:desktop[0],mobile:mobile[0],gallery,plans,brochures,thumb,card:cards[0]||mobile[0]};
}
const img=(x,alt,attrs='')=>'<img src="'+esc(x.publicUrl)+'" alt="'+esc(alt)+'" width="'+x.width+'" height="'+x.height+'" '+attrs+'>';
function slider(rows,thumb,title,label){
 const slides=rows.map((x,i)=>'<a class="pg-slide" href="'+esc(x.publicUrl)+'">'+img(x,title+' — '+label.toLowerCase()+' '+(i+1),'loading="lazy" decoding="async"')+'</a>').join('');
 const thumbs=rows.map((x,i)=>'<button type="button" aria-label="View '+label.toLowerCase()+' '+(i+1)+'" aria-pressed="'+(i===0)+'">'+img(thumb(x),'','loading="lazy" decoding="async"')+'</button>').join('');
 return '<div class="project-gallery" data-project-gallery aria-label="'+esc(label)+'"><div class="pg-stage"><div class="pg-track">'+slides+'</div><button class="pg-prev" type="button" aria-label="Previous image" hidden>‹</button><button class="pg-next" type="button" aria-label="Next image" hidden>›</button></div><div class="pg-controls" hidden><div class="pg-thumbs">'+thumbs+'</div><span class="pg-count" aria-live="polite">01 / '+String(rows.length).padStart(2,'0')+'</span></div><dialog class="pg-dialog" aria-label="Full-size '+esc(label.toLowerCase())+'"><button type="button" class="pg-close" aria-label="Close image">×</button><button type="button" class="pg-dialog-prev" aria-label="Previous image">‹</button><img alt=""><button type="button" class="pg-dialog-next" aria-label="Next image">›</button></dialog></div>';
}
const section=(id,title,body)=>'<section class="project-info-section" id="'+id+'" data-template-component="'+id+'" data-component-state="r2-verified"><h2>'+title+'</h2>'+body+'</section>';
export function applyProjectMedia(html,rows,slug,title){
 const m=mediaForProject(rows,slug);
 const original=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
 fail(original&&original.includes('data-template-version="2"')&&original.includes('data-source-route="development-'+slug+'.html"'),'Unexpected page '+slug);
 let main=original.replace(/<section\b[^>]*\bid="(?:gallery|floorplans|brochures)"[^>]*>[\s\S]*?<\/section>/g,'');
 const hero=main.match(/<section\b[^>]*data-template-component="photo-hero"[^>]*>[\s\S]*?<\/section>/)?.[0];
 fail(hero,'Hero missing '+slug);
 const heroImage='<div class="hero-image"><picture><source media="(max-width:760px)" srcset="'+esc(m.mobile.publicUrl)+'">'+img(m.desktop,title+' — project imagery','class="photo-hero-image" fetchpriority="high" decoding="async"')+'</picture></div>';
 const imagePattern=/<div class="hero-image(?: project-hero-placeholder)?"[^>]*>[\s\S]*?<\/div>/;
 fail(imagePattern.test(hero),'Hero image anchor missing '+slug);
 main=main.replace(hero,hero.replace(/data-media-state="[^"]*"/,'data-media-state="r2-verified"').replace(imagePattern,heroImage));
 const facts=main.match(/<section\b[^>]*\bid="information"[^>]*>[\s\S]*?<\/section>/)?.[0];fail(facts,'Facts missing '+slug);
 const gallery=section('gallery','Gallery',slider(m.gallery,m.thumb,title,'Gallery'));
 const plans=m.plans.length?section('floorplans','Floor plans','<details class="project-media-details"><summary>View '+m.plans.length+' floor plan'+(m.plans.length===1?'':'s')+'</summary>'+slider(m.plans,m.thumb,title,'Floor plans')+'</details>'):'';
 const brochures=m.brochures.length?section('brochures','Brochures','<ul class="project-info-list">'+m.brochures.map((x,i)=>'<li><a href="'+esc(x.publicUrl)+'" target="_blank" rel="noopener noreferrer">Open '+esc(stem(x).replace(/-/g,' '))+' (PDF)</a></li>').join('')+'</ul>'):'';
 main=main.replace(facts,facts+gallery+plans+brochures);
 return html.replace(original,main);
}
export function applyCatalogueMedia(html,bySlug){
 let count=0;const next=html.replace(/<article class="card"[^>]*>[\s\S]*?<\/article>/g,card=>{
 const slug=card.match(/<a href="development-([a-z0-9-]+)\.html">/)?.[1];const rows=slug&&bySlug[slug];if(!rows)return card;
 const m=mediaForProject(rows,slug),title=card.match(/<h3>([\s\S]*?)<\/h3>/)?.[1];fail(title&&/<img\b[^>]*>/i.test(card),'Card missing '+slug);count++;
 return card.replace(/<img\b[^>]*>/i,'<img src="'+esc(m.card.publicUrl)+'" alt="'+title+'" width="'+m.card.width+'" height="'+m.card.height+'" data-project-reference-image loading="lazy" decoding="async"/>').replace(/<span class="sample">Illustrative image<\/span>/g,'');
 });return {html:next,count};
}
export function validatePageMedia(html,rows,slug,title){
 const main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0]||'',m=mediaForProject(rows,slug),allowed=new Set(rows.map(x=>x.publicUrl));
 const urls=[...main.matchAll(/https:\/\/media\.molinagroup\.co\/developments\/[a-z0-9/.-]+\.(?:webp|pdf)/g)].map(x=>x[0]);
 const required=[m.desktop,m.mobile,...m.gallery,...m.plans,...m.brochures].map(x=>x.publicUrl);
 return {pass:required.every(x=>urls.includes(x))&&urls.every(x=>allowed.has(x))&&applyProjectMedia(html,rows,slug,title)===html&&/name="robots"[^>]*noindex/.test(html)&&!main.includes('project-hero-placeholder')&&main.includes('id="final-enquiry"'),referenced:new Set(urls).size,required:required.length,missing:required.filter(x=>!urls.includes(x)),unexpected:urls.filter(x=>!allowed.has(x))};
}
