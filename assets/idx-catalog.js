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
$('idx-save').hidden=true;
shell.querySelector('.idx-map').hidden=true;
shell.querySelector('[data-view="map"]').hidden=true;
shell.querySelector('.idx-layout').classList.add('cards-only');
const views=shell.querySelector('.catalog-views');
views.querySelectorAll('button:not([data-view="map"])').forEach(b=>b.onclick=()=>{cards.classList.toggle('idx-live-list',b.dataset.view==='list');views.querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});});
const types={buy:['Condominium','Single Family Residence','Townhouse','Hotel/Motel','Mobile Home','Stock Cooperative'],rent:['Condominium','Single Family Residence','Apartment','Multi Family','Villa','Townhouse','Efficiency'],commercial:['Office','Retail','Industrial','Mixed Use','Flex Space','Special Purpose','Income/MultiFamily','Restaurant/Entertainment','Hotel/Motel','Commercial']};
const lookup=['Office','Duplex','Apartment','Timeshare','Quadruplex','Income/MultiFamily','Triplex','Mobile Home','Restaurant/Entertainment','Multi Family','Residential','Single Family Residence','Lease','Industrial','Stock Cooperative','Special Purpose','Condominium','Efficiency','Retail','Agriculture','Commercial','Hotel/Motel','Flex Space','Dockominium','Mixed Use','Townhouse','Villa'];
const labels={price:'Price',beds:'Bedrooms',baths:'Bathrooms',area:'Living area (MLS units)',year:'Year built'};
let page=1,seq=0,controller,active='';
const pager=el('div','idx-row idx-pagination'),prev=el('button','','Previous'),next=el('button','','Next'),pageLabel=el('span','','Page 1');prev.type=next.type='button';prev.disabled=next.disabled=true;pager.append(prev,pageLabel,next);cards.after(pager);
prev.onclick=()=>{if(page>1){page--;load();}};next.onclick=()=>{if(!next.disabled){page++;load();}};
const money=p=>Number.isFinite(p.price)?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(p.price)+(mode==='rent'&&p.rentFrequency?' / '+p.rentFrequency:''):'Price unavailable';
function card(p){
 const a=el('article','idx-card'),link=el('a'),photo=el('div','idx-photo'),info=el('div','idx-info');
 // Until IDX-07 lands, link to the existing enquiry instead of a fictional detail page.
 link.href='#final-enquiry';
 if(p.img){try{const u=new URL(p.img);if(u.protocol==='https:'&&!u.username&&!u.password){const i=el('img');i.src=u.href;i.alt='Listing photograph';i.loading='lazy';i.referrerPolicy='no-referrer';i.onerror=()=>i.remove();photo.append(i);}}catch{}}
 photo.append(el('span','','Active · MLS'));
 info.append(el('div','idx-price',money(p)),el('h3','',p.title||'Property'),el('p','',[p.city,p.state,p.type].filter(Boolean).join(' · ')));
 const facts=[];if(mode!=='commercial'){if(Number.isFinite(p.beds))facts.push(p.beds+' beds');if(Number.isFinite(p.baths))facts.push(p.baths+' baths');}
 const area=mode==='commercial'?p.buildingArea:p.sqft,units=mode==='commercial'?p.buildingAreaUnits:p.areaUnits;if(Number.isFinite(area))facts.push(area.toLocaleString('en-US')+(units?' '+units:''));
 if(facts.length)info.append(el('p','',facts.join(' · ')));
 info.append(el('small','','MLS '+p.listingId+' · Listing courtesy of '+p.broker),el('p','','Request information ↗'));
 link.onclick=()=>{const f=document.querySelector('#final-enquiry [data-mol-lead-form]');if(f){f.dataset.listingKey=p.id;f.dataset.listingId=p.listingId;const m=f.querySelector('[data-lead-field="message"]');if(m)m.value='Interested in MLS '+p.listingId+' — '+p.title;}};
 link.append(photo,info);a.append(link);return a;
}
async function load(){
 const ticket=++seq;controller?.abort();controller=new AbortController();prev.disabled=next.disabled=true;cards.replaceChildren();count.textContent='Loading listings…';message.textContent='';shell.setAttribute('aria-busy','true');
 const u=new URL('/api/idx/search',location.origin);u.searchParams.set('mode',mode);u.searchParams.set('page',page);u.searchParams.set('limit',24);u.searchParams.set('sort',$('idx-sort').value);
 const city=$('idx-search').value.trim();if(city)u.searchParams.set('city',city);for(const [k,v] of Object.entries(state))if(v!=='')u.searchParams.set(k,v);
 try{
 const res=await fetch(u,{signal:controller.signal,headers:{Accept:'application/json'},cache:'no-store'});if(!res.ok)throw Error(res.status===503?'Live IDX is disabled or not configured.':'Live IDX is temporarily unavailable.');
 const d=await res.json();if(d.source!=='Miami REALTORS IDX via Bridge'||d.mode!==mode||!Array.isArray(d.listings))throw Error('Unexpected IDX response.');
 if(ticket!==seq)return;
 cards.replaceChildren(...d.listings.map(card));count.textContent=d.listings.length+' MLS listings on this page';pageLabel.textContent='Page '+page;prev.disabled=page<=1;next.disabled=!d.hasMore||page>=500;
 message.textContent=d.listings.length?'':'No matching displayable listings. Adjust filters or try another page.';
 shell.querySelector('.idx-top p').textContent='South Florida · Miami REALTORS IDX · Live preview';
 const footer=document.querySelector('.footer-review');if(footer)footer.textContent='Live IDX test preview — final MLS disclosure pending.';
 const notice=document.querySelector('.notice');if(notice)notice.textContent='Live IDX test preview · No inquiry submission';
 }catch(e){if(ticket!==seq)return;count.textContent='Live IDX unavailable';message.textContent=e.name==='AbortError'?'Request cancelled.':e.message;prev.disabled=page<=1;}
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
