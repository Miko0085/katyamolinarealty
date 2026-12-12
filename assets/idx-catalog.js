/* Shared catalogue entrypoint; explicit live mode, no silent fallback. */
(async()=>{
'use strict';
const shell=document.querySelector('.idx-shell[data-mode]');if(!shell)return;
const mode=shell.dataset.mode,base=new URL('../',document.currentScript.src),$=id=>document.getElementById(id);
const live=new URL(location.href).searchParams.get('idx')==='live';
if(!live){
 if(mode==='commercial')window.MOLINA_LISTINGS=window.MOLINA_LISTINGS.map(p=>p.mode==='buy'&&p.type==='Commercial'?{...p,mode:'commercial'}:p);
 const script=document.createElement('script');script.src=new URL('assets/catalog.js',base).href;document.head.append(script);return;
}
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=String(value);return n;};
const cards=$('idx-cards'),message=$('idx-message'),count=$('idx-count'),pop=$('idx-pop'),state={};
shell.dataset.source='live';
shell.querySelector('.idx-top p').textContent='Miami REALTORS IDX · Live connection requested';
$('idx-search').placeholder='City (exact name)';
$('idx-search').setAttribute('aria-label','City');
const initialCity=new URL(location.href).searchParams.get('city');if(initialCity&&initialCity.length<=80)$('idx-search').value=initialCity;
$('idx-save').hidden=true;
const layout=shell.querySelector('.idx-layout'),mapHost=shell.querySelector('.idx-map'),views=shell.querySelector('.catalog-views');
mapHost.replaceChildren();mapHost.hidden=true;layout.classList.add('cards-only');
let view='grid',mapController,mapPromise,mapRows=[],bounds=null,mapTimer,mapCacheKey='',pageRows=[];
const detailUrl=p=>{const u=new URL('property-mls.html',base);u.searchParams.set('id',p.id);return u.href;};
function selectCard(id){for(const node of cards.children)node.classList.toggle('idx-map-selected',node.dataset.listingKey===id);if(view==='list'){const node=[...cards.children].find(n=>n.dataset.listingKey===id);node?.scrollIntoView({block:'nearest',behavior:'smooth'});}}
async function syncMap(){
 if(view==='grid'){mapController?.setVisible(false);return;}
 try{if(!mapPromise)mapPromise=import(new URL('assets/idx-live-map.mjs',base).href).then(m=>m.createListingMap(mapHost,{base,price:money,link:detailUrl,select:selectCard,onViewport:next=>{if(view==='grid')return;const changed=JSON.stringify(bounds)!==JSON.stringify(next);bounds=next;if(view==='list'){if(!changed&&mapCacheKey)return;page=1;mapCacheKey='';}clearTimeout(mapTimer);controller?.abort();++seq;mapTimer=setTimeout(()=>{if(view!=='grid')load();},500);}}));
 mapController=await mapPromise;await mapController.setVisible(view!=='grid','viewport');}
 catch{mapHost.textContent='Interactive map unavailable. Please use Grid view.';}
}
views.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 const old=view;view=b.dataset.view;if(old===view)return;clearTimeout(mapTimer);controller?.abort();++seq;pager.hidden=true;cards.replaceChildren();mapRows=[];pageRows=[];mapCacheKey='';bounds=null;mapController?.setRows([]);layout.classList.toggle('cards-only',view==='grid');layout.classList.toggle('map-only',view==='map');
 mapHost.hidden=view==='grid';cards.classList.toggle('grid-mode',view==='grid');
 views.querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});if(view==='grid'){syncMap();load();}else syncMap();
});
const types={buy:['Condominium','Single Family Residence','Townhouse','Hotel/Motel','Mobile Home','Stock Cooperative'],rent:['Condominium','Single Family Residence','Apartment','Multi Family','Villa','Townhouse','Efficiency'],commercial:['Office','Retail','Industrial','Mixed Use','Flex Space','Special Purpose','Income/MultiFamily','Restaurant/Entertainment','Hotel/Motel','Commercial']};
const lookup=['Office','Duplex','Apartment','Timeshare','Quadruplex','Income/MultiFamily','Triplex','Mobile Home','Restaurant/Entertainment','Multi Family','Residential','Single Family Residence','Lease','Industrial','Stock Cooperative','Special Purpose','Condominium','Efficiency','Retail','Agriculture','Commercial','Hotel/Motel','Flex Space','Dockominium','Mixed Use','Townhouse','Villa'];
const labels={price:'Price',beds:'Bedrooms',baths:'Bathrooms',area:'Living area (MLS units)',year:'Year built'};
const {PAGE_SIZE,pagination}=await import(new URL('assets/idx-pagination.mjs',base).href);
let page=1,seq=0,controller,active='';
const pager=el('nav','idx-pagination');pager.setAttribute('aria-label','Results pages');
const pageLabel=el('p','idx-page-label'),pageButtons=el('div','idx-page-buttons'),pageNote=el('p','idx-page-note');
pager.append(pageLabel,pageButtons,pageNote);layout.after(pager);pager.hidden=true;
const fmt=n=>n.toLocaleString('en-US');
function go(n){if(n<1||n===page)return;page=n;load(true);}
function renderPager(d){
 const p=pagination(d.total,page,d.limit,d.maxPage,d.hasMore);
 const btn=(label,n,disabled=false,current=false)=>{const b=el('button','idx-page-button'+(current?' active':''),label);b.type='button';b.disabled=disabled;b.setAttribute('aria-label',current?'Page '+n+', current page':typeof label==='number'?'Go to page '+n:label+' page');if(current)b.setAttribute('aria-current','page');b.onclick=()=>go(n);return b;};
 pageButtons.replaceChildren(btn('Previous',page-1,!p.previous));
 for(const n of p.items){if(n===null){const dots=el('span','idx-page-ellipsis','…');dots.setAttribute('aria-hidden','true');pageButtons.append(dots);}else pageButtons.append(btn(n,n,false,n===page));}
 pageButtons.append(btn('Next',page+1,!p.next));
 pageLabel.textContent=p.known?(p.totalPages?'Page '+fmt(page)+' of '+fmt(p.totalPages):'No results'):'Page '+fmt(page)+' · Total pages unavailable';
 pageNote.textContent=p.capped?'Bridge search supports browsing the first '+fmt(p.available)+' pages for this query. Refine your filters to find more listings.':'';
 pageNote.hidden=!p.capped;pager.hidden=p.known&&p.totalPages===0;if(view==='list')cards.after(pager);else layout.after(pager);
}
const money=p=>Number.isFinite(p.price)?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(p.price)+(mode==='rent'&&p.rentFrequency?' / '+p.rentFrequency:''):'Price unavailable';
function card(p){
 const a=el('article','idx-card'),link=el('a'),photo=el('div','idx-photo'),info=el('div','idx-info');
 a.dataset.listingKey=p.id;link.href=detailUrl(p);
 if(p.img){try{const u=new URL(p.img);if(u.protocol==='https:'&&!u.username&&!u.password){const i=el('img');i.src=u.href;i.alt='Listing photograph';i.loading='lazy';i.referrerPolicy='no-referrer';i.onerror=()=>i.remove();photo.append(i);}}catch{}}
 photo.append(el('span','','Active · MLS'));
 info.append(el('div','idx-price',money(p)),el('h3','',p.title||'Property'),el('p','',[p.city,p.state,p.type].filter(Boolean).join(' · ')));
 const facts=[];if(mode!=='commercial'){if(Number.isFinite(p.beds))facts.push(p.beds+' beds');if(Number.isFinite(p.baths))facts.push(p.baths+' baths');}
 const area=mode==='commercial'?p.buildingArea:p.sqft,units=mode==='commercial'?p.buildingAreaUnits:p.areaUnits;if(Number.isFinite(area))facts.push(area.toLocaleString('en-US')+(units?' '+units:''));
 if(facts.length)info.append(el('p','',facts.join(' · ')));
 info.append(el('small','','MLS '+p.listingId+' · Listing courtesy of '+p.broker),el('p','','View property ↗'));
 link.append(photo,info);a.append(link);if(Number.isFinite(p.lat)&&Number.isFinite(p.lng)){const b=el('button','idx-show-on-map','Show on map');b.type='button';b.onclick=()=>{mapController?.focus(p.id);};a.append(b);}return a;
}
async function load(scroll=false){
 clearTimeout(mapTimer);const geographic=view==='map',split=view==='list';if((geographic||split)&&!bounds)return;
 const ticket=++seq;controller?.abort();controller=new AbortController();pager.hidden=true;cards.replaceChildren();if(!split){mapRows=[];mapController?.setRows([]);}count.textContent='Loading listings…';message.textContent='';shell.setAttribute('aria-busy','true');
 const u=new URL('/api/idx/search',location.origin);u.searchParams.set('mode',mode);if(geographic||split){for(const [k,v] of Object.entries(bounds))u.searchParams.set(k,v);}if(!geographic){u.searchParams.set('page',page);u.searchParams.set('limit',PAGE_SIZE);}if(split)u.searchParams.set('view','list');u.searchParams.set('sort',$('idx-sort').value);
 const city=$('idx-search').value.trim();if(city)u.searchParams.set('city',city);for(const [k,v] of Object.entries(state))if(v!=='')u.searchParams.set(k,v);
 try{
 const markerUrl=new URL(u);for(const k of ['page','limit','view'])markerUrl.searchParams.delete(k);const markerKey=markerUrl.href;
 const fetchMarkers=split&&mapCacheKey!==markerKey;const markerTask=fetchMarkers?fetch(markerUrl,{signal:controller.signal,headers:{Accept:'application/json'},cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Map request failed');const d=await r.json();if(d.source!=='Miami REALTORS IDX via Bridge'||d.mode!==mode||d.viewport!==true||!Array.isArray(d.listings))throw Error('Unexpected map response');return d;}).catch(()=>null):Promise.resolve(null);
 if(fetchMarkers){mapRows=[];mapController?.setRows([]);}
 const res=await fetch(u,{signal:controller.signal,headers:{Accept:'application/json'},cache:'no-store'});if(!res.ok){const err=await res.json().catch(()=>({}));const code=typeof err.code==='string'&&/^[A-Z0-9_]{1,64}$/.test(err.code)?' · '+err.code:'';throw Error('Live IDX request failed (HTTP '+res.status+')'+code);}
 const d=await res.json();if(d.source!=='Miami REALTORS IDX via Bridge'||d.mode!==mode||!Array.isArray(d.listings))throw Error('Unexpected IDX response.');
 if(ticket!==seq)return;
 if(geographic?d.viewport!==true:(d.viewport!==split||d.page!==page||d.limit!==PAGE_SIZE||!Number.isSafeInteger(d.maxPage)||d.maxPage<1))throw Error('Unexpected IDX pagination response.');
 cards.replaceChildren(...d.listings.map(card));if(geographic){mapRows=d.listings;mapController?.setRows(mapRows,d.truncated,d.total);}if(split){pageRows=d.listings;const md=await markerTask;if(ticket!==seq)return;if(md){mapRows=md.listings;mapCacheKey=markerKey;mapController?.setRows([...new Map([...mapRows,...pageRows].map(p=>[p.id,p])).values()],md.truncated,md.total);}else if(fetchMarkers){mapCacheKey='';mapController?.setRows(pageRows,true,d.total);mapController?.setNotice('Map area request unavailable; showing current page only.');}else mapController?.setRows([...new Map([...mapRows,...pageRows].map(p=>[p.id,p])).values()],true,d.total);}
 const known=Number.isSafeInteger(d.total)&&d.total>=0;
 const start=(page-1)*d.limit+1,end=Math.min(page*d.limit,known?d.total:page*d.limit);
 if(geographic){count.textContent=(known?fmt(d.total)+' MLS results in map area':'MLS results in map area')+' · '+fmt(d.listings.length)+' shown';pager.hidden=true;}else{count.textContent=(known?fmt(d.total)+' MLS results':'MLS results')+(split?' in map area':'')+' · '+fmt(d.listings.length)+' shown'+(known&&d.total>0&&start<=end?' · Results '+fmt(start)+'–'+fmt(end):'');
 renderPager(d);if(scroll){if(split)cards.scrollIntoView({block:'start',behavior:'auto'});else count.scrollIntoView({block:'center',behavior:'auto'});}}
 message.textContent=geographic&&d.truncated?'More listings in this area. Zoom in or refine filters to see more.':d.listings.length?'':'No matching displayable listings. Adjust filters or area.';
 shell.querySelector('.idx-top p').textContent='South Florida · Miami REALTORS IDX · Live preview';
 const footer=document.querySelector('.footer-review');if(footer)footer.textContent='Live IDX test preview — final MLS disclosure pending.';
 const notice=document.querySelector('.notice');if(notice)notice.textContent='Live IDX test preview · No inquiry submission';
 }catch(e){if(ticket!==seq)return;count.textContent='Live IDX unavailable';message.textContent=e.name==='AbortError'?'Request cancelled.':e.message;pager.hidden=true;}
 finally{if(ticket===seq)shell.removeAttribute('aria-busy');}
}
function range(k){const wrap=el('div'),label=el('label','',labels[k]),row=el('div','idx-range');for(const suffix of ['Min','Max']){const i=el('input');i.type='number';i.min='0';i.step='any';i.placeholder=suffix;i.setAttribute('aria-label',labels[k]+' '+suffix);i.value=state[k+suffix]??'';i.dataset.key=k+suffix;row.append(i);}wrap.append(label,row);return wrap;}
function selectType(){const l=el('label','','Property type'),s=el('select');s.dataset.key='type';const all=[...new Set([...types[mode],...lookup])];for(const v of ['',...all]){const o=el('option','',v||'Any');o.value=v;s.append(o);}s.value=state.type||'';l.append(s);return l;}
function toggle(k,label){const l=el('label'),i=el('input');i.type='checkbox';i.dataset.key=k;i.checked=state[k]==='true';l.append(i,document.createTextNode(' '+label));return l;}
function show(k){if(active===k&&!pop.hidden){pop.hidden=true;active='';return;}active=k;pop.hidden=false;pop.replaceChildren();
 if(k==='type')pop.append(selectType());else if(k==='advanced'){pop.append(range('price'),selectType(),range('area'),range('year'));if(mode!=='commercial')pop.append(range('beds'),range('baths'),toggle('waterfront','Waterfront'),toggle('pool','Pool'));if(mode==='rent')pop.append(toggle('pets','Pets allowed'));}else pop.append(range(k));
 const actions=el('div','idx-row'),apply=el('button','primary','Apply'),reset=el('button','','Reset all');apply.type=reset.type='button';actions.append(apply,reset);pop.append(actions);
 apply.onclick=()=>{for(const i of pop.querySelectorAll('[data-key]')){if(!i.checkValidity()){i.reportValidity();return;}}for(const i of pop.querySelectorAll('[data-key]'))state[i.dataset.key]=i.type==='checkbox'?(i.checked?'true':''):i.value;pop.hidden=true;active='';page=1;load();};
 reset.onclick=()=>{Object.keys(state).forEach(k=>delete state[k]);$('idx-search').value='';pop.hidden=true;active='';page=1;load();};
}
shell.querySelectorAll('[data-filter]').forEach(b=>{if(mode==='commercial'&&['beds','baths'].includes(b.dataset.filter))b.hidden=true;else b.onclick=()=>show(b.dataset.filter);});
if(mode==='commercial')$('idx-sort').querySelector('[value="area"]')?.remove();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){pop.hidden=true;active='';}});
document.addEventListener('click',e=>{if(!e.target.closest('.idx-controls')){pop.hidden=true;active='';}});
$('idx-go').onclick=()=>{page=1;load();};$('idx-search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();page=1;load();}};$('idx-sort').onchange=()=>{page=1;load();};load();
})();
