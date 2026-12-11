/* Live catalogue map. Leaflet; only actual MLS coordinates are plotted. */
export function validCoordinates(p){return Number.isFinite(p?.lat)&&Number.isFinite(p?.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180&&(p.lat!==0||p.lng!==0);}
export function createListingMap(host,{base,price,link,select}){
 const wrap=document.createElement('div');wrap.className='idx-live-map-wrap';
 const canvas=document.createElement('div');canvas.className='idx-live-map-canvas';canvas.setAttribute('aria-label','Interactive map of current MLS results');
 const note=document.createElement('p');note.className='idx-live-map-note';note.setAttribute('role','status');
 wrap.append(canvas,note);host.replaceChildren(wrap);
 let map,layer,init,rows=[],version=0,markers=new Map(),visible=false;
 const loadAssets=()=>new Promise((resolve,reject)=>{
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('assets/vendor/leaflet/leaflet.css',base).href;
  const script=document.createElement('script');script.src=new URL('assets/vendor/leaflet/leaflet.js',base).href;
  let loaded=0;const done=()=>{if(++loaded===2)resolve();};css.onload=script.onload=done;css.onerror=script.onerror=reject;document.head.append(css,script);
 });
 async function initialize(){
  await loadAssets();const L=window.L;if(!L)throw Error('Map library unavailable');
  map=L.map(canvas,{scrollWheelZoom:false}).setView([25.85,-80.2],9);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',referrerPolicy:'strict-origin-when-cross-origin'}).on('tileerror',()=>{note.textContent='Map tiles are temporarily unavailable. Listing locations remain available.';}).addTo(map);
  layer=L.layerGroup().addTo(map);
 }
 function popup(p){
  const box=document.createElement('div');box.className='idx-map-listing-popup';
  const strong=document.createElement('strong');strong.textContent=price(p);
  const title=document.createElement('p');title.textContent=p.title||'Property';
  const a=document.createElement('a');a.href=link(p);a.textContent='View property ↗';
  const credit=document.createElement('small');credit.textContent='MLS '+(p.listingId||'')+' · '+(p.broker||'');
  box.append(strong,title,a,credit);return box;
 }
 function paint(){
  if(!map||!visible)return;const L=window.L;layer.clearLayers();markers.clear();
  const valid=rows.filter(validCoordinates);const groups=new Map();
  for(const p of valid){const key=p.lat+','+p.lng;const group=groups.get(key)||[];group.push(p);groups.set(key,group);}
  for(const group of groups.values()){
   const p=group[0],label=document.createElement('span');label.className='idx-map-price';label.textContent=group.length>1?group.length+' properties':price(p);
   const icon=L.divIcon({className:'idx-map-marker',html:label,iconSize:null});
   const marker=L.marker([p.lat,p.lng],{icon,keyboard:true,title:group.length>1?group.length+' properties':p.title||'Property'});
   const panel=document.createElement('div');for(const item of group){panel.append(popup(item));markers.set(item.id,marker);}
   marker.bindPopup(panel,{maxHeight:280,maxWidth:260}).on('click',()=>select(p.id)).addTo(layer);
  }
  map.invalidateSize();
  if(valid.length)map.fitBounds(L.latLngBounds(valid.map(p=>[p.lat,p.lng])),{padding:[40,40],maxZoom:15});
  note.textContent=valid.length?valid.length+' of '+rows.length+' listings on this page mapped.':'No mappable listings on this page.';
 }
 async function refresh(){
  const ticket=++version;if(!visible)return;
  try{if(!init)init=initialize();await init;if(ticket===version&&visible)paint();}
  catch{if(ticket===version)note.textContent='Interactive map unavailable. Please use Grid view.';}
 }
 return {setRows(next){rows=next;refresh();},setVisible(value){visible=value;if(value)refresh();else version++;},focus(id){const marker=markers.get(id);if(visible&&marker){map.panTo(marker.getLatLng());marker.openPopup();}}};
}
