/* IDX-07: independent MLS template using the approved TPL-05 components. */
(async()=>{
'use strict';
const base=new URL('../',document.currentScript.src),main=document.querySelector('[data-template-id="TPL-MLS-DETAILS"]');
if(!main)return;
const $=id=>document.getElementById(id);
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=String(value);return n;};
const str=v=>typeof v==='string'?v.trim():'';
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const value=v=>finite(v)?v.toLocaleString('en-US'):str(v);
const money=v=>finite(v)?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v):'';
const area=(n,u)=>finite(n)?[value(n),str(u)].filter(Boolean).join(' '):'';
const validId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,255}$/.test(id);
const photo=v=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash?u.href:null;}catch{return null;}};
const script=path=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=new URL(path,base).href;s.onload=resolve;s.onerror=reject;document.head.append(s);});
function show(id){$(id).hidden=false;}
function status(msg){$('mls-status').hidden=false;$('mls-status').querySelector('p').textContent=msg;}
function fail(msg){main.dataset.idxState='error';$('mls-hero-summary').textContent=msg;status(msg);}
function button(cls,label,caption){const b=el('button',cls,caption);b.type='button';b.setAttribute('aria-label',label);return b;}
function image(url,alt,hero=false){const i=el('img',hero?'photo-hero-image':'');i.alt=alt;i.decoding='async';i.referrerPolicy='no-referrer';if(hero)i.fetchPriority='high';else i.loading='lazy';i.src=url;return i;}
function gallery(urls){
 const root=el('div','project-gallery');root.dataset.projectGallery='';root.setAttribute('aria-label','Property gallery');
 const stage=el('div','pg-stage'),track=el('div','pg-track'),controls=el('div','pg-controls'),thumbs=el('div','pg-thumbs'),count=el('span','pg-count','01 / '+String(urls.length).padStart(2,'0'));
 const prev=button('pg-prev','Previous image','‹'),next=button('pg-next','Next image','›');prev.hidden=next.hidden=controls.hidden=true;
 urls.forEach((url,i)=>{const a=el('a','pg-slide');a.href=url;a.rel='noopener noreferrer';a.target='_blank';a.append(image(url,'Property photograph '+(i+1)));track.append(a);const b=button('','View image '+(i+1));b.append(image(url,''));b.setAttribute('aria-pressed',String(i===0));thumbs.append(b);});
 stage.append(track,prev,next);controls.append(thumbs,count);
 const d=el('dialog','pg-dialog');d.setAttribute('aria-label','Property photograph');const close=button('pg-close','Close gallery','×'),dp=button('pg-dialog-prev','Previous image','‹'),dn=button('pg-dialog-next','Next image','›');const img=el('img');img.alt='Property photograph';img.referrerPolicy='no-referrer';d.append(close,dp,img,dn);
 root.append(stage,controls,d);$('mls-gallery').append(root);show('gallery');
}
function render(p){
 const routes={buy:'buy.html',rent:'rent.html',commercial:'commercial.html'},labels={buy:'Buy',rent:'Rent',commercial:'Commercial'};
 if(!Object.hasOwn(routes,p.mode)||!validId(p.id)||!str(p.broker)||p.status!=='Active')throw Error('Unexpected listing response.');
 const title=str(p.title)||'Property',location=[str(p.city),str(p.state),str(p.postalCode)].filter(Boolean).join(', '),price=money(p.price)+(finite(p.price)&&p.mode==='rent'&&str(p.rentFrequency)?' / '+str(p.rentFrequency):'');
 document.title=title+' | Molina Group';$('mls-title').textContent=title;$('mls-crumb').textContent=title;$('mls-eyebrow').textContent='MOLINA GROUP · '+[location,'MLS', 'Active'].filter(Boolean).join(' · ');
 $('mls-hero-summary').textContent=[str(p.type),price].filter(Boolean).join(' · ');
 $('mls-back').href=routes[p.mode]+'?idx=live';$('mls-back').textContent=labels[p.mode];
 const urls=[...new Set([p.img,...(Array.isArray(p.gallery)?p.gallery:[])].map(photo).filter(Boolean))].slice(0,40);
 if(urls.length){const hero=image(urls[0],title+' — listing photograph',true);main.querySelector('.hero-image').append(hero);gallery(urls);}
 $('mls-price-label').textContent=p.mode==='rent'?'Rental price':'Asking price';$('mls-price').textContent=price||'Price unavailable';$('mls-description').textContent=str(p.description);$('mls-overview-copy').hidden=!str(p.description);$('overview').classList.toggle('mls-no-description',!str(p.description));show('overview');
 const share=$('mls-share'),shareStatus=$('mls-share-status'),shareInput=$('mls-share-url');
 share.addEventListener('click',async()=>{const u=new URL('https://molinagroup.co/property-mls');u.searchParams.set('id',p.id);const url=u.href;shareStatus.hidden=true;shareInput.hidden=true;try{if(typeof navigator.share==='function'){await navigator.share({title,url});return;}}catch(e){if(e?.name==='AbortError')return;}try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(url);shareStatus.textContent='Link copied.';shareStatus.hidden=false;}catch{shareInput.value=url;shareInput.hidden=false;shareInput.focus();shareInput.select();shareStatus.textContent='Copy this property link.';shareStatus.hidden=false;}});
 const facts=[['Location',location],['Property type',str(p.type)],['Transaction',p.mode==='rent'?'Lease':'Sale'],['Status','Active'],['Address',[title,location].filter(Boolean).join(', ')],...(p.mode==='commercial'?[]:[['Bedrooms',value(p.beds)],['Bathrooms',value(p.baths)],['Living area',area(p.sqft,p.areaUnits)]]),['Building area',area(p.buildingArea,p.buildingAreaUnits)],['Year built',value(p.year)],['Parking spaces',value(p.parking)],['Association fee',finite(p.hoa)?[money(p.hoa),str(p.hoaFrequency)].filter(Boolean).join(' / '):''],['Annual tax',finite(p.tax)?[money(p.tax),value(p.taxYear)].filter(Boolean).join(' · '):''],...(p.mode==='rent'?[['Furnished',str(p.furnished)],['Lease term',str(p.leaseTerm)],['Available from',str(p.availability)]]:[]),['Waterfront',p.waterfront===true?'Yes':p.waterfront===false?'No':''],['Private pool',p.privatePool===true?'Yes':p.privatePool===false?'No':'']];
 for(const [k,v] of facts){if(v==='')continue;const row=el('div');row.append(el('dt','',k),el('dd','',v));$('information').querySelector('dl').append(row);}show('information');
 const entries=items=>Array.isArray(items)?items.map(str).filter(Boolean):[];
 const featureSections=[['features',[...entries(p.interior),...entries(p.appliances)]],['exterior',entries(p.exterior)],['building',entries(p.amenities)],['community',entries(p.community)],['parking',entries(p.parkingFeatures)],['rent-includes',p.mode==='rent'?entries(p.rentIncludes):[]]];
 for(const [id,items] of featureSections){const unique=[...new Set(items)];if(!unique.length)continue;const list=$(id).querySelector('ul');unique.forEach(v=>list.append(el('li','',v)));show(id);}
 const address=[str(p.title),location].filter(Boolean).join(', ');
 if(address){$('mls-address').textContent=address;show('location');}
 const coordinates=finite(p.lat)&&finite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180&&(p.lat!==0||p.lng!==0);
 // Never invent an address or map pin from a city-only fallback.
 const streetAddress=/^\s*\d+[A-Za-z]?\s+\S/.test(str(p.title))&&!!str(p.city);
 if(coordinates||streetAddress){
  const f=el('iframe','project-map');f.title='Map — '+title;f.loading='lazy';f.referrerPolicy='no-referrer-when-downgrade';f.allowFullscreen=true;
  f.src='https://maps.google.com/maps?q='+encodeURIComponent(coordinates?p.lat+','+p.lng:address)+'&output=embed';
  $('mls-map').append(f);$('mls-map-note').textContent=coordinates?'Map location reflects the supplied MLS coordinates.':'Map location reflects the supplied MLS address.';show('mls-map-note');show('location');
 }
 $('mls-credit').textContent=['MLS '+str(p.listingId),'Listing courtesy of '+str(p.broker),str(p.attribution)].filter(Boolean).join(' · ');$('mls-updated').textContent=str(p.updated)?'MLS last modified: '+str(p.updated):'';show('mls-attribution');
 const footer=document.querySelector('.footer-review');if(footer)footer.textContent='Live IDX test preview — final MLS disclosure pending.';const notice=document.querySelector('.notice');if(notice)notice.textContent='Live IDX test preview · No inquiry submission';
 main.dataset.listingKey=p.id;main.dataset.listingId=str(p.listingId);main.dataset.idxState='ready';$('mls-status').hidden=true;
}
try{
 const params=new URL(location.href).searchParams,id=params.get('id');if(!validId(id)||params.getAll('id').length!==1){fail('Select a property from the live catalogue.');return;}
 const res=await fetch(new URL('/api/idx/property/'+encodeURIComponent(id),location.origin),{headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!res.ok){fail(res.status===404?'This property is no longer available.':res.status===503?'Live IDX is disabled or not configured.':'Property information is temporarily unavailable.');return;}
 const d=await res.json();if(d.source!=='Miami REALTORS IDX via Bridge'||d.property?.id!==id)throw Error('Unexpected listing response.');
 render(d.property);
 // Initialise shared components only after dynamic DOM and validated context exist.
 try{await script('assets/project-gallery.js');}catch{ /* native image links remain usable */ }
 try{await script('assets/lead-forms.js');const f=main.querySelector('#final-enquiry [data-mol-lead-form]');if(f){f.dataset.listingKey=id;f.dataset.listingId=main.dataset.listingId;const c=f.querySelector('.mol-lead-context');if(c)c.textContent=$('mls-title').textContent+' · MLS '+main.dataset.listingId;show('mls-cta');show('mls-price-actions');main.querySelectorAll('[data-mls-interest]').forEach(a=>a.addEventListener('click',()=>{const field=f.querySelector('[data-lead-field="interest"]');if(field&&Array.from(field.options||[]).some(o=>o.value===a.dataset.mlsInterest)){field.value=a.dataset.mlsInterest;field.dispatchEvent(new Event('change',{bubbles:true}));}}));}}catch{status('Property loaded. Inquiry form is temporarily unavailable.');}
}catch{fail('Property information is temporarily unavailable.');}
})();
