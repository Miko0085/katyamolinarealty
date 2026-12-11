/* Live catalogue map. Leaflet; only actual MLS coordinates are plotted. */
export function validCoordinates(p){return Number.isFinite(p?.lat)&&Number.isFinite(p?.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180&&(p.lat!==0||p.lng!==0);}
export function createListingMap(host,{base,price,link,select,onViewport}){
 const wrap=document.createElement('div');wrap.className='idx-live-map-wrap';
 const canvas=document.createElement('div');canvas.className='idx-live-map-canvas';canvas.setAttribute('aria-label','Interactive map of current MLS results');
 const note=document.createElement('p');note.className='idx-live-map-note';note.setAttribute('role','status');
 wrap.append(canvas,note);host.replaceChildren(wrap);
 let map,layer,init,rows=[],markers=new Map(),visible=false,truncated=false,total=null,suppress=false,scope='viewport';
 const loadAssets=()=>new Promise((resolve,reject)=>{
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('assets/vendor/leaflet/leaflet.css',base).href;
  const script=document.createElement('script');script.src=new URL('assets/vendor/leaflet/leaflet.js',base).href;
  let loaded=0;const done=()=>{if(++loaded===2)resolve();};css.onload=script.onload=done;css.onerror=script.onerror=reject;document.head.append(css,script);
 });
 async function initialize(){
  await loadAssets();const L=window.L;if(!L)throw Error('Map library unavailable');
  map=L.map(canvas,{scrollWheelZoom:true,minZoom:5,maxBounds:[[-85,-180],[85,180]],maxBoundsViscosity:1}).setView([25.85,-80.2],9);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',referrerPolicy:'strict-origin-when-cross-origin'}).on('tileerror',()=>{note.textContent='Map tiles are temporarily unavailable. Listing locations remain available.';}).addTo(map);
  layer=L.layerGroup().addTo(map);map.on('moveend',()=>{if(visible&&!suppress){paint();notify();}});
 }
 function popup(p){
  const box=document.createElement('div');box.className='idx-map-listing-popup';
  const strong=document.createElement('strong');strong.textContent=price(p);
  const title=document.createElement('p');title.textContent=p.title||'Property';
  const a=document.createElement('a');a.href=link(p);a.textContent='View property ↗';
  const credit=document.createElement('small');credit.textContent='MLS '+(p.listingId||'')+' · '+(p.broker||'');
  box.append(strong,title,a,credit);return box;
 }
 function notify(){
  if(!map||!visible||scope!=='viewport')return;const b=map.getBounds(),round=n=>Math.round(n*1e6)/1e6;
  const bounds={south:round(Math.max(-85,b.getSouth())),west:round(Math.max(-180,b.getWest())),north:round(Math.min(85,b.getNorth())),east:round(Math.min(180,b.getEast()))};
  if(bounds.south<bounds.north&&bounds.west<bounds.east)onViewport(bounds);
 }
 function paint(){
  if(!map||!visible)return;const L=window.L;layer.clearLayers();markers.clear();
  const valid=rows.filter(validCoordinates),groups=new Map(),zoom=map.getZoom();
  // Screen-space grid clusters the loaded records, never claims counts for unloaded inventory.
  for(const p of valid){const pt=map.project([p.lat,p.lng],zoom),key=zoom>=17?p.lat+','+p.lng:Math.floor(pt.x/64)+','+Math.floor(pt.y/64);const group=groups.get(key)||[];group.push(p);groups.set(key,group);}
  for(const group of groups.values()){
   const p=group[0],label=document.createElement('span');label.className='idx-map-price'+(group.length>1?' idx-map-cluster':'');label.textContent=group.length>1?String(group.length):price(p);
   const icon=L.divIcon({className:'idx-map-marker',html:label,iconSize:null});
   const center=[group.reduce((n,x)=>n+x.lat,0)/group.length,group.reduce((n,x)=>n+x.lng,0)/group.length];
   const marker=L.marker(center,{icon,keyboard:true,title:group.length>1?group.length+' loaded properties':p.title||'Property'});
   const distinct=new Set(group.map(x=>x.lat+','+x.lng)).size;
   if(group.length>1&&distinct>1&&zoom<17){marker.on('click',()=>map.setView(center,Math.min(17,zoom+2)));}else{
    const panel=document.createElement('div');for(const item of group){const entry=popup(item);entry.addEventListener('click',()=>select(item.id));panel.append(entry);}
    marker.bindPopup(panel,{maxHeight:280,maxWidth:260}).on('click',()=>select(p.id));
   }
   for(const item of group)markers.set(item.id,{marker,item,group});marker.addTo(layer);
  }
  note.textContent=scope==='page'?valid.length+' of '+rows.length+' listings on this page mapped.':valid.length+' loaded listings mapped'+(Number.isSafeInteger(total)?' of '+total.toLocaleString('en-US')+' area matches':'')+'.'+(truncated?' Partial coverage — zoom in or refine filters.':'');
 }
 return {setNotice(value){note.textContent=value;},setRows(next,partial=false,count=null,options={}){rows=next;truncated=partial;total=count;if(options.fit&&scope==='page'&&visible&&map){const valid=rows.filter(validCoordinates);if(valid.length){suppress=true;map.fitBounds(window.L.latLngBounds(valid.map(p=>[p.lat,p.lng])),{padding:[40,40],maxZoom:15,animate:false});suppress=false;}}paint();},async setVisible(value,mode='viewport'){visible=value;scope=mode;if(!value)return;try{if(!init)init=initialize();await init;if(!visible)return;suppress=true;map.invalidateSize({pan:false});suppress=false;paint();notify();}catch{note.textContent='Interactive map unavailable. Please use Grid view.';}},focus(id){const entry=markers.get(id);if(!visible||!entry)return;if(entry.group.length>1&&new Set(entry.group.map(p=>p.lat+','+p.lng)).size>1){map.setView([entry.item.lat,entry.item.lng],17);return;}entry.marker.openPopup();}};
}
