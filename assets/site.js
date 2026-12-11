/* ROUTING-001 route-resolver:start
   Hosting-independent route resolution for the MOLINA static site. Resolves the current page the same way on
   GitHub Pages (/repo/contact.html, /repo/), Cloudflare Pages (/contact, /) and any static host, including the
   /es/ and /ru/ locale directories. It never changes the browser URL. Defined once (idempotent); every consumer
   script carries this prelude so load order does not matter. */
(function (w) {
  if (w.MolinaRoute) return;
  var LOCALES = ['es', 'ru'];
  function pathOf(input) {
    var p = input && typeof input === 'object' && 'pathname' in input ? input.pathname : String(input == null ? '' : input);
    var cut = p.search(/[?#]/);
    if (cut >= 0) p = p.slice(0, cut);
    try { p = decodeURIComponent(p); } catch (e) { /* keep the raw path */ }
    return p;
  }
  /* "contact" -> "contact.html", "contact.html" -> "contact.html", "" (directory) -> "index.html" */
  function pageOf(input) {
    var p = pathOf(input), s = p.slice(p.lastIndexOf('/') + 1);
    if (!s) return 'index.html';
    return s.indexOf('.') < 0 ? s + '.html' : s;
  }
  function dirOf(input) {
    var p = pathOf(input);
    return p.slice(0, p.lastIndexOf('/') + 1);
  }
  function localeOf(input) {
    var parts = dirOf(input).split('/');
    for (var i = 0; i < parts.length; i++) if (LOCALES.indexOf(parts[i]) >= 0) return parts[i];
    return null;
  }
  function resolve(href) {
    try { return new URL(href, w.location.href); } catch (e) { return null; }
  }
  var route = {
    version: 'ROUTING-001',
    get page() { return pageOf(w.location.pathname); },
    get dir() { return dirOf(w.location.pathname); },
    get locale() { return localeOf(w.location.pathname); },
    pageOf: pageOf,
    dirOf: dirOf,
    localeOf: localeOf,
    /* true when the current page is the given page name or relative href ("contact.html", "contact", "x.html#a") */
    is: function (name) { return pageOf(w.location.pathname) === pageOf(name); },
    /* true when href points at the current document (same origin, same directory, same page; query/hash ignored) */
    same: function (href) {
      var u = resolve(href);
      return !!u && u.origin === w.location.origin && dirOf(u) === dirOf(w.location.pathname) && pageOf(u) === pageOf(w.location.pathname);
    }
  };
  try { Object.defineProperty(w, 'MolinaRoute', { value: route, configurable: false, writable: false }); }
  catch (e) { w.MolinaRoute = route; }
})(window);
/* ROUTING-001 route-resolver:end */
/* Load locale module after all initial page scripts, preserving existing routes. */
(()=>{const url=new URL('i18n.js?v=32',document.currentScript.src);const load=()=>{const script=document.createElement('script');script.src=url.href;document.head.append(script)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load,{once:true});else load()})();
/* Shared Yachts and Aviation navigation. */
(()=>{document.querySelectorAll('a,button,.mol-breadcrumb li,h1,h2,h3').forEach(el=>{if(el.children.length===0&&el.textContent.trim()==='Yachting')el.textContent='Yachts';if(el.getAttribute('aria-label')==='Yachting submenu')el.setAttribute('aria-label','Yachts submenu')});document.title=document.title.replace(/Yachting/g,'Yachts');for(const [id,href,label] of [['drop-2','yacht-charter.html','Yacht Charter'],['drop-7','private-jet-charter.html','Private Jet Charter']]){const menu=document.getElementById(id);if(!menu)continue;if(id==='drop-2'){const b=menu.querySelector('a[href="yachting.html#brands"]');if(b)b.textContent='Brands & Partners'}else{const b=menu.querySelector('a[href="aviation.html#future"]');if(b)b.textContent='Aircraft Sales · Brands & Partners'}if(!menu.querySelector('a[href="'+href+'"]')){const link=document.createElement('a');link.href=href;link.textContent=label;if(MolinaRoute.is(href))link.setAttribute('aria-current','page');menu.append(link)}}})();
/* Shared Blog navigation labels and article destination. */
(()=>{const names={'Insights & Media':'Blog','Journal & Articles':'Articles','Video Library':'YouTube videos','Explore Video Library ↗':'Explore YouTube videos ↗'};document.querySelectorAll('a,button,.mol-breadcrumb li,h1,h2,h3').forEach(el=>{if(el.children.length===0){const t=el.textContent.trim();if(names[t])el.textContent=names[t]}if(el.matches('a[href="blog.html"]')&&el.textContent.trim()==='Articles')el.setAttribute('href','articles.html');if(el.getAttribute('aria-label')==='Insights & Media submenu')el.setAttribute('aria-label','Blog submenu')});document.title=document.title.replace(/Insights & Media/g,'Blog').replace(/Video Library/g,'YouTube videos');})();
/* Retire short-form content site-wide, including legacy shared navigation. */
(()=>{const retired=new Set(['shorts.html','journal-waterfront-short.html','video-short-waterfront.html','video-short-yacht.html']);if(retired.has(MolinaRoute.page)){location.replace('videos.html');return}document.querySelectorAll('a[href]').forEach(a=>{const target=a.getAttribute('href').split(/[?#]/)[0].split('/').pop();if(retired.has(target)){const card=a.closest('.journal-card,.vcard,.journal-vertical');(card||a).remove()}});document.querySelectorAll('[data-jfilter="Short"],[data-jkind="Short"],.journal-social').forEach(el=>el.remove());})();
/* Agent directory: shared About submenu. */
(()=>{const panel=document.getElementById('drop-about');if(!panel||panel.querySelector('a[href="agents.html"]'))return;const link=document.createElement('a');link.href='agents.html';link.textContent='Our team';if(MolinaRoute.is('agents.html'))link.setAttribute('aria-current','page');panel.append(link)})();
/* SERVICE-CONSOLIDATION-001: route previous service links to their canonical sections. */
(()=>{const sections={"developer-representation.html":"developer-representation","development-marketing.html":"development-marketing","sales-team-management.html":"sales-team-management","realtor-collaborations.html":"realtor-collaborations","luxury-brand-partnerships.html":"luxury-brand-partnerships"};document.querySelectorAll('a[href]').forEach(a=>{let u;try{u=new URL(a.getAttribute('href'),location.href)}catch{return}const key=MolinaRoute.pageOf(u);if(u.origin===location.origin&&sections[key])a.setAttribute('href','partnerships.html#'+sections[key]);})})();
/* ADR-019: label-only navigation, desktop links and mobile disclosure buttons. */
const nav=document.querySelector('#nav'),menu=document.querySelector('.menu');
const desktopNav=matchMedia('(min-width:1101px)');
const hubs={'drop-0':'real-estate.html','drop-1':'developments.html','drop-2':'yachting.html','drop-3':'investments.html','drop-4':'partnerships.html','drop-6':'private-client.html','drop-7':'aviation.html','drop-media':'blog.html','drop-about':'about.html'};
const localePath=location.pathname.match(/^(.*\/)(?:es|ru)\/(?:[^/]+)?$/);
const localizedPilots=new Set(['index.html','investments.html','contact.html']);
const hubHref=href=>localePath&&!localizedPilots.has(href.split(/[?#]/)[0])?'../'+href:href;
const groups=[];
function paintNavigation(){document.querySelector('.site-header')?.classList.toggle('menu-active',!!nav?.classList.contains('open')||groups.some(g=>!g.panel.hidden))}
function setDrop(g,open){g.panel.hidden=!open;g.button.setAttribute('aria-expanded',String(open));g.link.setAttribute('aria-expanded',String(open));paintNavigation()}
function closeDrops(except){groups.forEach(g=>{if(g!==except)setDrop(g,false)})}
function closeMobile(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');closeDrops();paintNavigation()}
if(nav&&menu){
nav.querySelectorAll('.drop-toggle').forEach(button=>{
 const id=button.getAttribute('aria-controls'),href=hubs[id]?hubHref(hubs[id]):null,panel=document.getElementById(id),group=button.closest('.nav-group');if(!href||!panel||!group)return;
 const label=button.textContent.trim(),link=document.createElement('a');
 link.className='hub-nav-link desktop-hub-link';link.href=href;link.textContent=label;link.setAttribute('aria-controls',id);link.setAttribute('aria-expanded','false');
 if(button.getAttribute('aria-current')==='page'||MolinaRoute.is(href))link.setAttribute('aria-current','page');
 button.removeAttribute('aria-current');button.before(link);button.classList.add('mobile-hub-label');button.textContent=label;button.removeAttribute('aria-label');
 panel.querySelectorAll('a').forEach(a=>{if(a.getAttribute('href')===href)a.remove()});
 const overview=document.createElement('a');overview.className='mobile-overview';overview.href=href;overview.textContent='Overview';panel.prepend(overview);
 if(link.hasAttribute('aria-current'))overview.setAttribute('aria-current','page');
 const g={button,link,panel,group};groups.push(g);setDrop(g,false);
 button.addEventListener('click',()=>{const open=panel.hidden;closeDrops(g);setDrop(g,open)});
 group.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&desktopNav.matches){closeDrops(g);setDrop(g,true)}});
 group.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&desktopNav.matches&&!group.contains(document.activeElement))setDrop(g,false)});
 group.addEventListener('focusout',e=>{if(desktopNav.matches&&!group.contains(e.relatedTarget))setDrop(g,false)});
 link.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key===' '){e.preventDefault();closeDrops(g);setDrop(g,true);Array.from(panel.querySelectorAll('a')).find(a=>a.getClientRects().length)?.focus()}});
 group.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopPropagation();setDrop(g,false);(desktopNav.matches?link:button).focus()}});
});
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));if(!open)closeDrops();paintNavigation()});
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMobile()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const wasOpen=nav.classList.contains('open');closeMobile();if(wasOpen)menu.focus()}});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMobile));
desktopNav.addEventListener('change',closeMobile);
}
const f=document.querySelector('form.filters');if(f&&f.elements.search&&document.querySelector('#count')){const apply=()=>{let n=0;document.querySelectorAll('[data-kind]').forEach(c=>{const ok=(!f.elements.kind||!f.elements.kind.value||c.dataset.kind===f.elements.kind.value)&&(!f.elements.propertyType||!f.elements.propertyType.value||c.dataset.propertyType===f.elements.propertyType.value)&&(!f.search.value||c.textContent.toLowerCase().includes(f.search.value.toLowerCase()));c.hidden=!ok;if(ok)n++});document.querySelectorAll('[data-property-group]').forEach(g=>{g.hidden=!g.querySelector('[data-kind]:not([hidden])')});document.querySelector('#count').textContent=n+(document.querySelector('.project-directory,.project-cards')?' projects':' sample results')};f.addEventListener('input',apply);f.addEventListener('submit',e=>{e.preventDefault();apply()});apply()}
document.querySelectorAll('form.demo').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();f.querySelector('.form-result').textContent='Demo only — no information has been sent.'}));
// v8 navigation: measured height, solid after scrolling, accessible mobile menu.
const stickyHeader=document.querySelector('.site-header');if(stickyHeader){const measure=()=>document.documentElement.style.setProperty('--header-height',stickyHeader.offsetHeight+'px');const paint=()=>{stickyHeader.classList.toggle('scrolled',window.scrollY>32);stickyHeader.classList.toggle('menu-active',!!nav?.classList.contains('open')||groups.some(g=>!g.panel.hidden))};measure();paint();window.addEventListener('scroll',paint,{passive:true});window.addEventListener('resize',measure);if(window.ResizeObserver)new ResizeObserver(measure).observe(stickyHeader);document.addEventListener('click',paint);document.addEventListener('keydown',paint)}
const journalGrid=document.querySelector('#journal-grid');if(journalGrid){let kind='All';const topic=document.querySelector('#journal-topic'),search=document.querySelector('#journal-search');const update=()=>{let n=0;journalGrid.querySelectorAll('[data-jkind]').forEach(c=>{const ok=(kind==='All'||kind===c.dataset.jkind)&&(topic.value==='All'||topic.value===c.dataset.jcat)&&c.textContent.toLowerCase().includes(search.value.toLowerCase());c.hidden=!ok;if(ok)n++});document.querySelector('#journal-count').textContent=n+(MolinaRoute.page==='videos.html'?' videos':' stories');const empty=document.querySelector('#media-empty');if(empty)empty.hidden=n!==0};document.querySelectorAll('[data-jfilter]').forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.jfilter;document.querySelectorAll('[data-jfilter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update()}));topic.addEventListener('change',update);search.addEventListener('input',update);update()}
document.querySelectorAll('.video-load').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.video;if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1';f.title='External YouTube video';f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';b.replaceWith(f)}));

/* Development editorial presentation, shared by all named project pages. */
(function(){
const hero=document.querySelector('.project-placeholder');if(!hero)return;
const section=hero.parentElement, slug=MolinaRoute.page.replace(/^development-/,'').replace(/\.html$/,'');
const base='https://cdn.lofty.com/image/fs/844749470647585/website/93101/sitebuild/mls-listing/';
const media={
'viceroy-residences':['20250526/w600_7aceaf88-6606-43ec-ae06-c3d52e71bd35.jpg','20250526/w600_d187106e-2ca4-4fa3-9201-71fbeb48926f.jpg','20250526/w600_16f8269e-d4e8-4a44-a92a-e59a7ee6b5d6.jpg','20250526/w600_2ef3145f-28fe-471e-903d-14c28f1ea1f9.jpg','20250526/w600_eeeadad2-552b-4a23-a2dd-3eb6583a6ac4.jpg','20250526/w600_6781e281-8025-4382-8e31-d453dfb2d39b.jpg','20250526/w600_c9b0a3fd-2bbb-472b-bede-3a11e3a2d3f6.jpg','20250526/w600_6782d1af-58f2-4bb7-9038-2397ecd97288.jpg'],
'888-brickell':['20250505/w600_5255e1e0-ec81-47d4-9c3a-1349d65dc6f9.jpg','20250505/w600_a2631839-6ae3-487b-935a-befe2008cddb.jpg','20250505/w600_3a2dd008-20d6-4ea3-9f34-77ad0391f3f1.jpg'],
'the-rider':['20250429/w600_c91ad640-d0f2-4d5f-87a9-669091265386.jpg','20250429/w600_1094c12e-f2fc-499e-a273-245129aa2593.jpg','20250429/w600_2951818d-c8eb-4330-8c38-c36a9fc3b502.jpg'],
'edge-house':['20250331/w600_f2331b14-ea7f-41e8-8934-d78c5954b27a.jpg','20250331/w600_a9ebf0cc-b236-4afb-b153-1b62fdad84e6.jpg','20250331/w600_510ebc63-651e-450a-9363-44166ae3375a.jpg'],
'the-residences-at-mandarin-oriental-miami':['20250428/w600_94dc6846-2b64-44d1-91af-a99065e25eba.jpg','20250428/w600_5fb9b473-ce73-41d9-b1cc-ef6a643182aa.jpg']};
const details={
'viceroy-residences':{overview:'Viceroy Residences brings hotel-inspired services to a private condominium community in Aventura. Related Group and BH Group are behind the 28-story project, with architecture by Arquitectonica and interiors by DesignAgency. The collection comprises 274 homes, ranging from one to four bedrooms.',res:['Italian cabinetry and Miele appliances','Private balconies and generous floor plans','One- to four-bedroom layouts'],groups:{'Wellness & fitness':['90-foot pool with cabanas','Spa with steam and sauna facilities','Fitness and movement studios','Pickleball and golf simulator'],'Social & lifestyle':['Resident bar and lounge','Private cinema and games room','Children’s and teen spaces','Private dining and event facilities'],'Hospitality & services':['Coworking and meeting rooms','Concierge and valet','Housekeeping and in-home dining options','Pet care facilities and EV charging']}},
'888-brickell':{overview:'JDS Development Group and Studio Sofield bring a fashion-led residential concept to Brickell. The original project presentation describes 259 furnished homes, from two-bedroom residences to penthouses, with Dolce & Gabbana interiors.',res:['Furnished interiors','Private loggias','Two-bedroom homes through penthouses'],groups:{'Wellness':['Spa and recovery facilities','Indoor padel','Yoga and Pilates'],'Dining & lifestyle':['Major Food Group restaurant','Private dining and wine facilities','Screening lounge and outdoor pool'],'Services':['Concierge and valet','House car','In-home dining and housekeeping']}},
'the-rider':{overview:'This 146-home project in the Wynwood–Midtown area is a collaboration between Rilea Group and Ciprés. Its 12-story design by Deforma Studio pairs furnished residences with a contemporary hospitality concept.',res:['Turnkey studios through three-bedroom residences','Private balconies in selected layouts','Smart-home controls'],groups:{'Wellness':['Rooftop pool and gardens','Cold plunge','Infrared sauna'],'Social':['VINYL resident lounge','Content creation spaces','Event areas'],'Convenience':['Concierge on request','Pet facilities','Podcast room and private call booths']}},
'edge-house':{groups:{'Lifestyle':['Two skyline-facing pools','Landscaped garden and reflecting pond','Indoor and outdoor lounges'],'Wellness':['Fitness and yoga facilities','Private spa treatment rooms'],'Services':['Concierge and valet','Coworking and private meeting spaces','Rental reservation system']}},
'the-residences-at-mandarin-oriental-miami':{overview:'The waterfront project brings together Kohn Pedersen Fox for architecture, Tristan Auer for residential interiors, Laura Gonzalez for hotel interiors and Shma for landscape design.',res:['Spacious layouts and ten-foot ceilings','Contemporary kitchens with stainless-steel appliances','Parking'],groups:{'Lifestyle':['Landscaped infinity pools','Private cabanas','Dining and work lounges'],'Wellness':['Signature spa','Health and fitness facilities']}}};
const panels=Array.from(section.querySelectorAll('.panel'));if(panels.length<4)return;
const name=hero.querySelector('h1').textContent, summary=hero.querySelector('p').textContent, loc=hero.querySelector('.eyebrow').textContent.split('·').pop().trim();
const facts=Array.from(panels[1].querySelectorAll('li'),x=>x.textContent), amenities=Array.from(panels[2].querySelectorAll('li'),x=>x.textContent);
const source=panels[3].querySelector('a');if(!source)return;
const docs=Array.from(panels[3].querySelectorAll('p'),x=>x.textContent).filter(x=>!x.includes('Original project imagery')&&!x.includes('not been verified'));
const d=details[slug]||{}, imgs=(media[slug]||[]).map(x=>base+x), groups=d.groups||{'Selected amenities':amenities};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const img=(i,extra='')=>imgs[i]?'<img src="'+imgs[i]+'" alt="'+esc(name)+' — project rendering" '+extra+'>':'';
const list=arr=>'<ul>'+arr.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
const block=(id,k,title,body,i)=>'<section class="dev-editorial" id="'+id+'"><div><span class="eyebrow">'+k+'</span><h2>'+title+'</h2>'+body+'</div>'+img(i,'loading="lazy"')+'</section>';
const src=esc(source.href);
const wrapper=document.createElement('div');wrapper.className='dev-page';
wrapper.innerHTML='<section class="dev-intro"><div class="dev-intro-copy"><span class="eyebrow">NEW DEVELOPMENTS · '+esc(loc)+'</span><h1>'+esc(name)+'</h1><p>'+esc(summary)+'</p><a class="btn" href="#quick-inquiry">Get prices &amp; availability ↗</a></div>'+(imgs.length?'<figure class="dev-cover">'+img(0,'fetchpriority="high"')+'<figcaption>Project rendering · Original Molina website</figcaption></figure>':'')+'</section>'+
(facts.length?'<div class="dev-facts">'+facts.map(x=>'<div>'+esc(x)+'</div>').join('')+'</div>':'')+

block('dev-overview','01 / THE PROJECT','Project overview','<p>'+esc(d.overview||summary)+'</p><p>'+esc(loc)+' · South Florida</p>',1)+
(d.res?block('dev-residences','02 / THE RESIDENCES','Designed for exceptional living.',list(d.res),2):'')+
'<section class="dev-section" id="dev-amenities"><span class="eyebrow">03 / LIFESTYLE</span><h2>Amenities &amp; experiences</h2><div class="dev-amenity-grid">'+Object.entries(groups).filter(([k,v])=>v.length).map(([k,v])=>'<article><h3>'+esc(k)+'</h3>'+list(v)+'</article>').join('')+'</div>'+(Object.values(groups).some(x=>x.length)?'':'<p>Request confirmed project details from your advisor.</p>')+'</section>'+
'<section class="dev-section" id="dev-gallery"><span class="eyebrow">04 / GALLERY</span><h2>Explore '+esc(name)+'</h2>'+(imgs.length?'<div class="dev-gallery-grid">'+imgs.map((u,i)=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer" aria-label="Open project rendering '+(i+1)+'">'+img(i,'loading="lazy"')+'</a>').join('')+'</div><p class="dev-note">Project renderings from the original Molina website.</p>':'<p>Explore project photography on the original project page.</p>')+'<a class="dev-source" href="'+src+'" target="_blank" rel="noopener noreferrer">Original project gallery ↗</a></section>'+
'<section class="dev-section"><span class="eyebrow">05 / PROJECT MATERIALS</span><h2>Floor plans &amp; project information</h2>'+docs.map(x=>'<p>'+esc(x)+'</p>').join('')+'<p>Request available floor plans, brochures and current residence inventory.</p><a class="btn" href="#quick-inquiry">Request project information ↗</a><p class="dev-note">Project details and commercial terms are subject to confirmation.</p></section>';
hero.before(wrapper);hero.remove();panels.forEach(p=>p.remove());
wrapper.querySelectorAll('img').forEach(i=>i.addEventListener('error',()=>{const p=i.closest('a,figure');if(p)p.hidden=true;else i.hidden=true}));
const style=document.createElement('style');style.textContent='.dev-page{color:var(--ink)}.dev-page h2{font:400 clamp(32px,4vw,58px)/1.08 Georgia,serif;letter-spacing:-.035em;margin:16px 0 24px;color:var(--ink)}.dev-intro{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);background:var(--paper);align-items:stretch;margin-top:24px}.dev-intro-copy{padding:clamp(24px,5vw,80px);align-self:center}.dev-intro:has(.dev-intro-copy:only-child){grid-template-columns:1fr}.dev-intro h1{font:400 clamp(38px,5vw,80px)/1.03 Georgia,serif;letter-spacing:-.045em;overflow-wrap:break-word;margin:20px 0;color:var(--violet)}.dev-intro p,.dev-editorial p{font-size:clamp(16px,1.3vw,20px);line-height:1.7;max-width:65ch;margin:0 0 24px}.dev-cover{margin:0;min-height:340px;display:flex;flex-direction:column}.dev-cover img{display:block;width:100%;height:100%;min-height:300px;object-fit:cover;flex:1}.dev-cover figcaption{font-size:11px;padding:10px;color:var(--gray)}.dev-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:1px;background:#bfbfbf;margin:24px 0}.dev-facts>div{background:white;padding:24px 18px;font-size:clamp(15px,1.4vw,21px);color:var(--violet)}.dev-section-nav{display:flex;gap:12px 28px;flex-wrap:wrap;padding:20px 0;border-bottom:1px solid #bfbfbf;font-size:14px}.dev-section-nav a,.dev-source{color:var(--violet);text-decoration:underline;text-underline-offset:4px}.dev-editorial{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,5vw,72px);align-items:center;padding:clamp(32px,6vw,90px) 0;border-bottom:1px solid #bfbfbf}.dev-editorial:has(>div:only-child){grid-template-columns:1fr}.dev-editorial img{width:100%;aspect-ratio:4/3;object-fit:cover}.dev-page ul{padding-left:20px;line-height:1.8}.dev-section{padding:clamp(32px,5vw,70px) 0;border-bottom:1px solid #bfbfbf}.dev-amenity-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px}.dev-amenity-grid>article{background:white;border-top:2px solid var(--violet);padding:24px;line-height:1.6}.dev-amenity-grid h3{font-size:21px;font-weight:400;color:var(--violet);margin:0 0 12px}.dev-gallery-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.dev-gallery-grid a{display:block;overflow:hidden}.dev-gallery-grid img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;transition:transform .3s}.dev-gallery-grid a:hover img{transform:scale(1.035)}.dev-note{font-size:12px;line-height:1.6;color:var(--gray);margin:16px 0}.dev-page [id],.inner-page #quick-inquiry{scroll-margin-top:calc(var(--header-height,112px) + 20px)}.dev-page [hidden]{display:none!important}@media(max-width:760px){.dev-intro,.dev-editorial{grid-template-columns:1fr}.dev-intro-copy{padding:24px 18px}.dev-cover{min-height:0;grid-row:1}.dev-cover img{min-height:0;height:auto;aspect-ratio:4/3}.dev-gallery-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.dev-facts>div{padding:16px 12px}.dev-intro .btn{max-width:100%;gap:8px}}';
document.head.append(style);
})();

/* Full-width photographic hero on section landing pages. */
(()=>{const assetBase=new URL('.',document.currentScript?.src||location.href);const assetUrl=file=>new URL(file,assetBase).href;const main=document.querySelector('main');if(!main)return;const page=MolinaRoute.page;const hero=main.querySelector(':scope > .hero, :scope > .page-hero, :scope > .sell-hero, :scope > .future-hero');let target=hero;
if(!target&&page==='contact.html'){target=document.createElement('section');target.className='page-hero';target.innerHTML='<div class="hero-copy"><span class="eyebrow">MOLINA GROUP · SOUTH FLORIDA</span><h1>Contact</h1><p>Exceptional living starts here.</p><a class="btn light" href="#contact-inquiry">Get in touch ↗</a></div><img src="https://media.molinagroup.co/shared/editorial-image-2.6e5d4434c62ec71c.jpg" alt="South Florida editorial architecture">';const content=main.querySelector(':scope > .section');if(content){content.id='contact-inquiry';main.insertBefore(target,content)}else return}
if(!target)return;
const photo=target.querySelector('.hero-image img, :scope > img');if(photo){target.classList.add('photo-hero');photo.classList.add('photo-hero-image');if(page==='about.html')photo.style.objectPosition='center 30%';}
else if(target.classList.contains('sell-hero')){target.classList.add('photo-hero','photo-hero-sell')}
else if(target.classList.contains('future-hero')){target.classList.add('photo-hero','photo-hero-future');const picture=document.createElement('img');picture.src=assetUrl(['aviation.html','private-jet-charter.html'].includes(page)?'hero-aviation.webp':'https://media.molinagroup.co/shared/editorial-image-2.6e5d4434c62ec71c.jpg');picture.alt='South Florida editorial waterfront imagery';picture.className='photo-hero-image';target.prepend(picture)}
else return;
/* Local WebP artwork, with current editorial image as fallback until the assets are uploaded. */
const artwork=({'yachting.html':'https://media.molinagroup.co/shared/hero-yachts.2b908693faa88230.webp','yacht-charter.html':'https://media.molinagroup.co/shared/hero-yachts.2b908693faa88230.webp','aviation.html':'hero-aviation.webp','private-jet-charter.html':'hero-aviation.webp'})[page];if(artwork){const existing=target.querySelector('.photo-hero-image');if(existing){const candidate=new Image();candidate.onload=()=>{existing.src=candidate.src;existing.alt=artwork.includes('yachts')?'Illustrative luxury motor yacht on Miami waters':'Illustrative private jet at sunset';existing.style.objectPosition='65% center'};candidate.src=assetUrl(artwork);}}
document.body.classList.add('has-photo-hero');const crumb=main.querySelector(':scope > .mol-breadcrumb');if(crumb)target.after(crumb);
})();

/* NAV-ACADEMY-001: retained direct route, excluded from public discovery. */
(()=>{const onAcademy=MolinaRoute.page==='academy.html';document.querySelectorAll('a[href]').forEach(a=>{let href;try{href=new URL(a.getAttribute('href'),location.href)}catch{return}if(href.origin!==location.origin||MolinaRoute.pageOf(href)!=='academy.html')return;if(onAcademy&&!a.closest('header,footer'))return;a.remove()})})();


/* PHONE-001: shared international phone formatting, including dynamically inserted forms.
   Country-only IP lookup on first phone interaction; no entered phone data is sent.
   Preview fallback: US; manual country selection always wins. */
(()=>{
  'use strict';
  const selector='input[type="tel"],input[data-lead-field="phone"],input[name="phone"],input[autocomplete="tel"]';
  const cdn='https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/25.3.2/build/';
  const prepared=new WeakSet(), instances=new WeakMap(), pending=new WeakSet();
  let assets, lookup;
  function country(){
    if(lookup)return lookup;
    lookup=(async()=>{
      try{const cached=sessionStorage.getItem('molina-phone-country');if(/^[a-z]{2}$/.test(cached||''))return cached;}catch(_){}
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3000);
      try{
        // Country code only; no phone or form data is sent to the provider.
        const response=await fetch('https://ipwho.is/?fields=success,country_code',{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
        if(!response.ok)throw Error('Country lookup unavailable');
        const result=await response.json();
        const code=String(result?.country_code||'').toLowerCase();
        if(result?.success!==true)throw Error('Country lookup unavailable');
        if(!/^[a-z]{2}$/.test(code))throw Error('Invalid country');
        try{sessionStorage.setItem('molina-phone-country',code);}catch(_){}
        return code;
      }catch(_){return null;}finally{clearTimeout(timer);}
    })();
    return lookup;
  }
  function load(){
    if(assets)return assets;
    assets=new Promise((resolve,reject)=>{
      const css=document.createElement('link');css.rel='stylesheet';css.href=cdn+'css/intlTelInput.css';css.referrerPolicy='no-referrer';
      const script=document.createElement('script');script.src=cdn+'js/intlTelInputWithUtils.min.js';script.referrerPolicy='no-referrer';script.async=true;
      const timeout=setTimeout(()=>reject(Error('Phone assets timeout')),8000);
      let ready=0;const done=()=>{if(++ready===2){clearTimeout(timeout);typeof window.intlTelInput==='function'?resolve():reject(Error('Phone library unavailable'));}};
      const fail=()=>{clearTimeout(timeout);reject(Error('Phone assets unavailable'));};
      css.onload=done;script.onload=done;css.onerror=fail;script.onerror=fail;
      const style=document.createElement('style');style.textContent='html body form .iti{display:block;width:100%;min-width:0;--iti-border-color:var(--gray,#54565a);--iti-hover-color:#f5f5f5}html body form .iti input.iti__tel-input{width:100%;min-width:0;box-sizing:border-box;padding-left:var(--iti-input-padding,90px)}html body form .iti .iti__selected-country{width:auto;min-width:0;margin:0;border:0;border-radius:0;background:transparent;color:inherit;padding:0 6px;box-shadow:none}html body .iti__dropdown-content{font-family:var(--mol-font-sans,inherit);max-width:calc(100vw - 24px);z-index:10001}html body .iti__country-list{max-height:240px}';
      document.head.append(css,style,script);
    });
    return assets;
  }
  function enhance(input){
    if(pending.has(input)||instances.has(input)||!input.isConnected)return;
    pending.add(input);
    let touched=!!input.value;
    const mark=()=>{touched=true;};
    input.addEventListener('input',mark);
    const geo=country();
    load().then(()=>{
      if(!input.isConnected)return;
      const iti=window.intlTelInput(input,{initialCountry:'us',separateDialCode:true,nationalMode:true,formatAsYouType:true,formatOnDisplay:true,autoPlaceholder:'aggressive',allowDropdown:true,dropdownContainer:document.body});
      instances.set(input,iti);
      input.addEventListener('countrychange',mark);
      geo.then(code=>{
        if(!code||touched||input.value||!input.isConnected)return;
        if(window.intlTelInput.getCountryData().some(c=>c.iso2===code))iti.setCountry(code);
      });
      input.form?.addEventListener('reset',()=>setTimeout(()=>{if(input.isConnected)iti.setNumber('');},0));
    }).catch(()=>{if(!input.value)input.placeholder='+1 (201) 555-0123';}).finally(()=>pending.delete(input));
  }
  function scan(){
    document.querySelectorAll(selector).forEach(input=>{
      if(prepared.has(input)||!input.closest('form'))return;
      prepared.add(input);input.type='tel';input.inputMode='tel';input.autocomplete='tel';
      if(!input.value)input.placeholder='+1 (201) 555-0123';
      // Initialise on approach or focus; no IP lookup on unrelated page visits.
      input.addEventListener('focus',()=>enhance(input));
      input.addEventListener('pointerenter',()=>enhance(input),{once:true});
    });
  }
  const start=()=>{scan();let queued=false;new MutationObserver(records=>{if(queued||!records.some(r=>r.addedNodes.length))return;queued=true;queueMicrotask(()=>{queued=false;scan();});}).observe(document.body,{childList:true,subtree:true});};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

/* LEGAL-001: English legal pages, shared across every locale. */
(()=>{const base=new URL('../',document.currentScript.src);for(const footer of document.querySelectorAll('footer.mol-footer, footer.footer')){if(footer.querySelector('[data-legal-links]'))continue;const links=document.createElement('nav');links.setAttribute('aria-label','Legal');links.setAttribute('lang','en');links.dataset.legalLinks='';links.dataset.noTranslation='';links.style.cssText='display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:16px';for(const [path,label] of [['privacy-policy.html','Privacy Policy'],['terms-of-service.html','Terms of Service']]){const a=document.createElement('a');a.href=new URL(path,base).href;a.textContent=label;if(MolinaRoute.same(a.href))a.setAttribute('aria-current','page');links.append(a)}footer.append(links)}})();

/* Retired developments: suppress legacy discovery links until static cleanup is complete. */
(()=>{const retired=new Set(["development-armani-casa.html","development-888-brickell.html","development-mercedes-benz-places.html","development-perigon.html","development-ceano.html"]);for(const a of document.querySelectorAll('a[href]')){try{const u=new URL(a.getAttribute('href'),location.href);if(u.origin!==location.origin||!retired.has(u.pathname.split('/').pop()))continue;const card=a.closest('article.card');(card||a).remove()}catch{}}})();

// IDX-HUB-001: remove redundant Residential nav item; route Commercial to the live catalogue.
(()=>{const base=new URL('../',document.currentScript.src);for(const menu of document.querySelectorAll('header .dropdown')){for(const a of menu.querySelectorAll('a[href]')){const href=a.getAttribute('href');if(/(?:^|\/)real-estate\.html#residential$/.test(href))a.remove();else if(/(?:^|\/)real-estate\.html#commercial$/.test(href)){const u=new URL('commercial.html',base);u.searchParams.set('idx','live');a.href=u.href;}}}})();
