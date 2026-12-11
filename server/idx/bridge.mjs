// Server-only IDX adapter. No raw upstream records or arbitrary OData.
const BASE='https://api.bridgedataoutput.com/api/v2/OData/miamire/Property';
export const MODES=Object.freeze({buy:'Residential',rent:'Residential Lease',commercial:'Commercial Sale'});
export const TYPES=Object.freeze(['Office','Duplex','Apartment','Timeshare','Quadruplex','Income/MultiFamily','Triplex','Mobile Home','Restaurant/Entertainment','Multi Family','Residential','Single Family Residence','Lease','Industrial','Stock Cooperative','Special Purpose','Condominium','Efficiency','Retail','Agriculture','Commercial','Hotel/Motel','Flex Space','Dockominium','Mixed Use','Townhouse','Villa']);
export const MAX_PAGE=500;
export const BRIDGE_RESULT_WINDOW=10000;
export const maxPageForLimit=limit=>Math.min(MAX_PAGE,Math.floor(BRIDGE_RESULT_WINDOW/limit));
const SORT={default:'ModificationTimestamp desc',new:'OriginalEntryTimestamp desc',asc:'ListPrice asc',desc:'ListPrice desc',area:'LivingArea desc'};
const fields='ListingKey ListingId PropertyType PropertySubType StandardStatus IDXParticipationYN InternetEntireListingDisplayYN InternetAddressDisplayYN MIAMIRE_IsDeleted MIAMIRE_MLSOnlyYN StreetNumber StreetDirPrefix StreetName StreetSuffix StreetDirSuffix UnitNumber City StateOrProvince PostalCode MIAMIRE_Neighborhoods ListPrice BedroomsTotal BathroomsTotalDecimal BathroomsTotalInteger LivingArea LivingAreaUnits BuildingAreaTotal BuildingAreaUnits YearBuilt Latitude Longitude Media ListOfficeName AttributionContact ModificationTimestamp OriginalEntryTimestamp MIAMIRE_RentPriceFreq'.split(' ');
const details='PublicRemarks InteriorFeatures ExteriorFeatures AssociationAmenities CommunityFeatures Appliances ParkingFeatures ParkingTotal AssociationFee AssociationFeeFrequency TaxAnnualAmount TaxYear LeaseTerm RentIncludes Furnished AvailabilityDate WaterfrontYN PoolPrivateYN MIAMIRE_PoolYN'.split(' ');
const ranges={price:'ListPrice',beds:'BedroomsTotal',baths:'BathroomsTotalDecimal',area:'LivingArea',year:'YearBuilt'};
const allowed=new Set(['mode','type','city','sort','page','limit','waterfront','pool','pets',...Object.keys(ranges).flatMap(k=>[k+'Min',k+'Max'])]);
const literal=s=>"'"+s.replaceAll("'","''")+"'";
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
class QueryError extends Error{constructor(code){super(code);this.code=code;}}
const bad=(code)=>{throw new QueryError(code);};
const tracking=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id'];
function cleanParams(url){const p=new URL(url).searchParams;for(const k of tracking)p.delete(k);return p;}
function validateKeys(params,keys){for(const k of new Set(params.keys())){if(!keys.has(k))bad('UNKNOWN_PARAMETER');if(params.getAll(k).length!==1)bad('DUPLICATE_PARAMETER');}}
function readMode(params){const mode=params.get('mode');if(!mode)bad('MODE_MISSING');if(!own(MODES,mode))bad('MODE_INVALID');return mode;}
const text=v=>typeof v==='string'?v:'';
const num=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
const bool=v=>typeof v==='boolean'?v:null;
const arr=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'):[];
export const MAP_LIMIT=200;
export function query(params, legacy=false){
 const geo=['south','west','north','east'],viewport=geo.some(k=>params.has(k));
 validateKeys(params,new Set([...allowed,...geo,'view']));
 const list=params.get('view')==='list';if(params.has('view')&&(!list||!viewport||legacy))bad('BOUNDS_INVALID');
 if(viewport&&(!geo.every(k=>params.has(k))||(!list&&(params.has('page')||params.has('limit')))||legacy))bad('BOUNDS_INVALID');
 const mode=readMode(params);
 const f=[...eligibility(),'PropertyType eq '+literal(MODES[mode])];
 let bounds=null;
 if(viewport){
  const values=geo.map(k=>{const v=params.get(k);if(!/^-?\d{1,3}(\.\d{1,8})?$/.test(v))bad('BOUNDS_INVALID');return Number(v);});
  const [south,west,north,east]=values;
  if(south < -90||north>90||west < -180||east>180||south>=north||west>=east)bad('BOUNDS_INVALID');
  bounds={south,west,north,east};
  f.push('Latitude ge '+south,'Latitude le '+north,'Longitude ge '+west,'Longitude le '+east);
 }
 const type=params.get('type');if(type){if(!TYPES.includes(type))bad('TYPE_INVALID');f.push('PropertySubType eq '+literal(type));}
 const city=params.get('city');if(city){if(city.length>80||/[\x00-\x1f\x7f]/.test(city))bad('CITY_INVALID');f.push('City eq '+literal(city));}
 for(const [k,field] of Object.entries(ranges)){
  const values=['Min','Max'].map(s=>{const v=params.get(k+s);if(v===null)return null;if(!/^\d{1,12}(\.\d{1,3})?$/.test(v)||Number(v)>1e10)bad('RANGE_INVALID');return Number(v);});
  if(values[0]!==null&&values[1]!==null&&values[0]>values[1])bad('RANGE_ORDER_INVALID');
  if(values[0]!==null)f.push(field+' ge '+values[0]);if(values[1]!==null)f.push(field+' le '+values[1]);
 }
 for(const [k,field] of Object.entries({waterfront:'WaterfrontYN',pool:'MIAMIRE_PoolYN',pets:'MIAMIRE_PetsAllowedYN'})){
  const v=params.get(k);if(v!==null){if(!['true','false'].includes(v))bad('BOOLEAN_INVALID');f.push(field+' eq '+v);}
 }
 const int=(k,d,max)=>{const v=params.get(k);if(v===null)return d;if(!/^\d{1,6}$/.test(v)||+v<1||+v>max)bad(k==='page'?'PAGE_INVALID':'LIMIT_INVALID');return +v;};
 const limit=viewport&&!list?MAP_LIMIT:int('limit',legacy?12:24,48),maxPage=viewport&&!list?1:maxPageForLimit(limit),page=int('page',1,maxPage),sort=params.get('sort')||'default';if(!own(SORT,sort))bad('SORT_INVALID');
 const u=new URL(BASE);u.searchParams.set('$filter',f.join(' and '));u.searchParams.set('$select',fields.join(','));u.searchParams.set('$orderby',SORT[sort]+',ListingKey asc');u.searchParams.set('$top',String(limit));u.searchParams.set('$skip',String((page-1)*limit));u.searchParams.set('$count','true');return {u,mode,page,limit,maxPage,bounds};
}
function eligibility(){return ["StandardStatus eq 'Active'","IDXParticipationYN eq true","InternetEntireListingDisplayYN eq true","InternetAddressDisplayYN eq true","(MIAMIRE_IsDeleted eq false or MIAMIRE_IsDeleted eq null)","(MIAMIRE_MLSOnlyYN eq false or MIAMIRE_MLSOnlyYN eq null)"];}
function eligible(p){return p&&p.StandardStatus==='Active'&&p.IDXParticipationYN===true&&p.InternetEntireListingDisplayYN===true&&p.InternetAddressDisplayYN===true&&p.MIAMIRE_IsDeleted!==true&&p.MIAMIRE_MLSOnlyYN!==true&&Object.values(MODES).includes(p.PropertyType)&&typeof p.ListingKey==='string'&&!!p.ListingKey&&!!text(p.ListOfficeName);}
function photoURL(v){try{const u=new URL(v);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)return null;return u.href;}catch{return null;}}
function permittedMedia(m){const v=m.Permission;if(v==null)return true;const values=Array.isArray(v)?v:typeof v==='string'?[v]:null;if(!values||values.some(x=>typeof x!=='string'))return false;return !values.includes('Private')&&(!values.length||values.some(x=>['IDX','Public'].includes(x)));}
function photos(p){return (Array.isArray(p.Media)?p.Media:[]).filter(m=>m&&m.MediaCategory==='Photo'&&m.MIAMIRE_IsDeleted!==true&&!/deleted/i.test(text(m.MediaStatus))&&permittedMedia(m)).sort((a,b)=>Number(b.PreferredPhotoYN===true)-Number(a.PreferredPhotoYN===true)||(num(a.Order)??9999)-(num(b.Order)??9999)).map(m=>photoURL(m.MediaURL)).filter(Boolean);}
export function normalize(p,detail=false){if(!eligible(p))return null;const mode=Object.keys(MODES).find(k=>MODES[k]===p.PropertyType),gallery=[...new Set(photos(p))],lat=num(p.Latitude),lng=num(p.Longitude);
 const result={id:p.ListingKey,listingId:text(p.ListingId),mode,type:text(p.PropertySubType),status:'Active',title:[p.StreetNumber,p.StreetDirPrefix,p.StreetName,p.StreetSuffix,p.StreetDirSuffix,p.UnitNumber?'#'+p.UnitNumber:''].filter(Boolean).join(' ')||text(p.City)||'Property',city:text(p.City),area:text(p.MIAMIRE_Neighborhoods)||text(p.City),state:text(p.StateOrProvince),postalCode:text(p.PostalCode),price:num(p.ListPrice),rentFrequency:text(p.MIAMIRE_RentPriceFreq),beds:num(p.BedroomsTotal),baths:num(p.BathroomsTotalDecimal)??num(p.BathroomsTotalInteger),sqft:num(p.LivingArea),areaUnits:text(p.LivingAreaUnits),buildingArea:num(p.BuildingAreaTotal),buildingAreaUnits:text(p.BuildingAreaUnits),year:num(p.YearBuilt),lat:lat!==null&&lng!==null&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&(lat!==0||lng!==0)?lat:null,lng:lat!==null&&lng!==null&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&(lat!==0||lng!==0)?lng:null,img:gallery[0]??null,broker:text(p.ListOfficeName),attribution:text(p.AttributionContact),updated:text(p.ModificationTimestamp)};
 if(detail)Object.assign(result,{gallery,description:text(p.PublicRemarks),interior:arr(p.InteriorFeatures),exterior:arr(p.ExteriorFeatures),amenities:arr(p.AssociationAmenities),community:arr(p.CommunityFeatures),appliances:arr(p.Appliances),parkingFeatures:arr(p.ParkingFeatures),parking:num(p.ParkingTotal),hoa:num(p.AssociationFee),hoaFrequency:text(p.AssociationFeeFrequency),tax:num(p.TaxAnnualAmount),taxYear:num(p.TaxYear),leaseTerm:text(p.LeaseTerm),rentIncludes:arr(p.RentIncludes),furnished:text(p.Furnished),availability:text(p.AvailabilityDate),waterfront:bool(p.WaterfrontYN),privatePool:bool(p.PoolPrivateYN)});return result;
}
const send=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function handle(request,env,route,id){
 if(request.method!=='GET')return send({error:'Method not allowed'},405);
 // Local-only test mode. Preview hostname alone never grants access.
 const host=new URL(request.url).hostname;
 const local=env.IDX_LOCAL_TEST==='true'&&['localhost','127.0.0.1','[::1]'].includes(host);
 if(!local&&env.IDX_PUBLIC_ENABLED!=='true')return send({error:'IDX disabled'},503);
 if(!env.BRIDGE_SERVER_TOKEN)return send({error:'IDX unavailable'},503);
 let q;
 try{
  const params=cleanParams(request.url);
  if(route==='filters'){validateKeys(params,new Set(['mode']));return send({mode:readMode(params),types:TYPES,availability:'lookup-only'});}
  if(route==='property'){validateKeys(params,new Set());if(typeof id!=='string'||! /^[A-Za-z0-9_-]{1,255}$/.test(id))bad('LISTING_ID_INVALID');const u=new URL(BASE);u.searchParams.set('$filter',[...eligibility(),'ListingKey eq '+literal(id),'('+Object.values(MODES).map(v=>'PropertyType eq '+literal(v)).join(' or ')+')'].join(' and '));u.searchParams.set('$select',[...fields,...details].join(','));u.searchParams.set('$top','2');q={u};}
  else if(route==='search'||route==='listings'||route==='featured'){q=query(params,route!=='search');if(route==='featured'&&(q.page!==1||q.limit>12))bad('FEATURED_LIMIT_INVALID');}
  else return send({error:'Not found'},404);
 }catch(e){if(e instanceof QueryError)return send({error:'Invalid query',code:e.code},400);return send({error:'Query construction failed',code:'QUERY_INTERNAL_ERROR'},500);}
 let stage='FETCH',timer,controller;
 try{
  controller=new AbortController();timer=setTimeout(()=>controller.abort(),12000);
  const res=await fetch(q.u.toString(),{headers:{Authorization:'Bearer '+env.BRIDGE_SERVER_TOKEN,Accept:'application/json'},redirect:'manual',signal:controller.signal});
  // Older Workers compatibility dates reject redirect:'error' before sending a request.
  // Manual mode never follows redirects or forwards the bearer token to another URL.
  if(res.status>=300&&res.status<400)return send({error:'IDX provider redirect blocked',code:'BRIDGE_REDIRECT_'+res.status},502);
  if(!res.ok)return send({error:'IDX provider unavailable',code:'BRIDGE_HTTP_'+res.status},502);
  stage='JSON';const data=await res.json();
  stage='SHAPE';if(!data||!Array.isArray(data.value))return send({error:'Invalid provider response',code:'BRIDGE_RESPONSE_SHAPE'},502);
  stage='NORMALIZE';
  if(route==='property'){const rows=data.value.filter(p=>p&&p.ListingKey===id).map(p=>normalize(p,true)).filter(Boolean);return rows.length===1?send({source:'Miami REALTORS IDX via Bridge',property:rows[0]}):send({error:'Property unavailable'},404);}
  const listings=data.value.filter(p=>p&&p.PropertyType===MODES[q.mode]).map(p=>normalize(p)).filter(p=>p&&(!q.bounds||(p.lat!==null&&p.lng!==null&&p.lat>=q.bounds.south&&p.lat<=q.bounds.north&&p.lng>=q.bounds.west&&p.lng<=q.bounds.east))).slice(0,q.limit);
  const rawCount=data['@odata.count'];const candidate=typeof rawCount==='string'&&/^\d+$/.test(rawCount)?Number(rawCount):rawCount;const count=Number.isSafeInteger(candidate)&&candidate>=0?candidate:null;return send({source:'Miami REALTORS IDX via Bridge',mode:q.mode,listings,page:q.page,limit:q.limit,total:count,maxPage:q.maxPage,viewport:!!q.bounds,truncated:!!q.bounds&&(count===null?Boolean(data['@odata.nextLink'])||data.value.length>=q.limit:count>data.value.length||Boolean(data['@odata.nextLink'])),hasMore:q.page<q.maxPage&&(count!==null?q.page*q.limit<count:Boolean(data['@odata.nextLink']))});
 }catch(e){const kind=['TypeError','SyntaxError','AbortError','TimeoutError','RangeError'].includes(e?.name)?e.name.toUpperCase():'OTHER';const code=controller?.signal.aborted?'BRIDGE_TIMEOUT':'BRIDGE_'+stage+'_'+kind;console.warn('IDX_FAILURE',code);return send({error:'IDX request failed',code},502);}
 finally{if(timer!==undefined)clearTimeout(timer);}
}
