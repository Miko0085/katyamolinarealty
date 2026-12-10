import fs from 'node:fs';
import { applyProjectMedia, applyCatalogueMedia } from './templates/development-media.mjs';
import { loadDevelopmentMedia } from './templates/load-development-media.mjs';
import { renderDevelopmentMain, syncCatalogueLocationOptions, sanitizeHistoricalCatalogueCard } from './templates/development-viceroy-information.mjs';

const esc = v => String(v ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const fallback = 'https://media.molinagroup.co/shared/editorial-image-4.1a3e1fac84fa8557.jpg';
const summary = 'Draft — project information pending source verification.';
const list = items => '<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
function draftShell(html,title){
  return html.replace(/<html\b[^>]*>/i,'<html lang="en" data-catalogue-draft="true">')
    .replace(/<title>[\s\S]*?<\/title>/i,'<title>'+esc(title)+' | Molina Group</title>')
    .replace(/<link\b[^>]*(?:rel="alternate"|rel="canonical")[^>]*>/gi,'')
    .replace(/<meta\b[^>]*data-seo="managed"[^>]*>/gi,'')
    .replace(/<meta\b[^>]*(?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>/gi,'');
}
function renderDraft(shell,entry,renderer,source){
  let record={...entry,eyebrow:'MOLINA GROUP',summary,panels:[{heading:'Project overview',html:''}],structuredFacts:[],sourceNotice:'Internal review only. No project facts or media have been approved for publication.',breadcrumbHtml:'<nav aria-label="Breadcrumb" class="mol-breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="developments-draft.html">New Developments — review</a></li><li aria-current="page">'+esc(entry.title)+'</li></ol></nav>'};
  if(entry.contentStatus==='content-review'){
    if(!source || source.project_id!==entry.projectId || source.route!==entry.route || source.content_status!=='content-review' || source.content_hash!==entry.contentHash)throw Error('Missing or inconsistent review source '+entry.slug);
    const f=source.source_facts,t=source.translatable_fields;
    const values=[['Location',f.location],['Address',f.address],['Status',f.status],['Configuration',f.configuration],['Stories',f.stories],['Residences',f.residences],['Residence types',f.residence_types],['Residence sizes',f.residence_sizes],['Estimated completion',f.completion]];
    const rows=values.filter(([,v])=>v!=null&&v!=='').map(([label,v])=>({label,value:Array.isArray(v)?v.join(', '):String(v)}));
    const team=[['Developers',f.developers?.join(' / ')],['Architecture',f.architect],['Interiors',f.interior_architect],['Landscape',f.landscape_architect]].filter(([,v])=>v).map(([k,v])=>k+': '+v);
    const panels=[{heading:'Project overview',html:'<p>'+esc(t.summary)+'</p>'},{heading:'Project facts',html:list(rows.map(r=>r.label+': '+r.value))},...(t.residence_features?.length?[{heading:'Residence features',html:list(t.residence_features)}]:[]),...(t.amenities?.length?[{heading:'Amenities',html:list(t.amenities)}]:[]),...(team.length?[{heading:'Developer & design',html:list(team)}]:[])];
    record={...record,eyebrow:'MOLINA GROUP · '+f.location,summary:t.summary,sourceNotice:t.source_notice,verifiedAddress:f.address||'',panels,structuredFacts:rows};
  }
  return renderer(draftShell(shell,entry.title),record).html;
}
function renderCatalogue(catalogue,drafts){
  let html=draftShell(sanitizeHistoricalCatalogueCard(catalogue),'New Developments — internal review');
  const end='</article></div></section><section class="quick-inquiry"';
  if(!html.includes(end))throw Error('Catalogue insertion anchor missing');
  const cards=drafts.map(d=>{
    const hold=d.contentStatus==='identity-hold',review=d.contentStatus==='content-review';
    const location=review?d.catalogLocation:'Unverified location';
    const copy='<img src="'+fallback+'" alt="Illustrative architecture image" loading="lazy" decoding="async"/><div class="listing-copy"><span class="sample">'+esc(hold?'Identity review required':review?location+' · Content review':'Draft · Location unverified')+'</span><h3>'+esc(d.title)+'</h3><div class="listing-meta">'+esc(hold?d.holdReason:review?d.summary:summary)+'</div><span class="sample">Illustrative image</span><span class="arrow">'+(hold?'Not available for publication':'Review project ↗')+'</span></div>';
    return '<article class="card" data-kind="'+esc(location)+'" data-project-id="'+esc(d.projectId)+'" data-review-status="'+d.contentStatus+'">'+(hold?copy:'<a href="'+esc(d.route)+'">'+copy+'</a>')+'</article>';
  }).join('');
  const reviewed=drafts.filter(d=>d.contentStatus==='content-review').length;
  return syncCatalogueLocationOptions(html.replace(end,'</article>'+cards+'</div></section><section class="quick-inquiry"')
    .replace('<h2>All New Developments</h2>','<h2>New Developments — internal review</h2>')
    .replace('Explore 20 projects from the previous Molina website. Project status, prices and availability require confirmation.',(([...catalogue.matchAll(/<article class="card"/g)].length)+drafts.length)+' catalogue entries: '+[...catalogue.matchAll(/<article class="card"/g)].length+' existing projects, '+reviewed+' new content-review pages, '+drafts.filter(d=>d.contentStatus==='draft').length+' unresearched drafts, '+drafts.filter(d=>d.contentStatus==='identity-hold').length+' identity '+(drafts.filter(d=>d.contentStatus==='identity-hold').length===1?'hold':'holds')+'. Not for production publication.')
  );
}
function nativeDraft(d){
  return {schema_version:1,project_id:d.projectId,slug:d.slug,route:d.route,language:'en',content_status:d.contentStatus,verified_at:null,source_facts:{name:d.title},source_urls:[],content_hash:null,translatable_fields:{title:d.title,summary:'',source_notice:''},verification:{corrected:[],removed:[],missing_data:['All substantive facts require source verification.'],...(d.holdReason?{identity_hold:d.holdReason}:{})},media_rights:{status:'BLOCKED_PENDING_DOCUMENTED_REUSE_AUTHORIZATION'},translation_status:{en:'draft',es:'pending_l10n_integration',ru:'pending_l10n_integration'},catalogue_002:{publication_status:'blocked',identity_status:d.contentStatus}};
}

const model=JSON.parse(fs.readFileSync('data/new-development-projects.json','utf8'));
const retiredRoutes=new Set(JSON.parse(fs.readFileSync('data/retired-development-routes.json','utf8')).routes);
const drafts=model.draft_records.filter(d=>!retiredRoutes.has(d.route));
const {bySlug:mediaBySlug}=loadDevelopmentMedia();
if(!Array.isArray(drafts)||new Set(drafts.map(d=>d.route)).size!==drafts.length||drafts.some(d=>!/^development-[a-z0-9-]+\.html$/.test(d.route)||model.records.some(r=>r.route===d.route)||d.route==='development-viceroy-residences.html'||!['draft','content-review','identity-hold'].includes(d.contentStatus)||d.publicationStatus!=='blocked'))throw Error('Invalid draft registry');
const shell=fs.readFileSync('development-72-park-residences.html','utf8');
const catalogue=fs.readFileSync('developments.html','utf8');
for(const d of drafts){
  const sourcePath='data/new-developments/'+d.slug+'.json';
  if(!fs.existsSync(sourcePath)){
    if(d.contentStatus==='content-review')throw Error('Missing reviewed native source '+d.slug);
    fs.writeFileSync(sourcePath,JSON.stringify(nativeDraft(d),null,2)+'\n');
  }
  if(d.contentStatus!=='identity-hold'){const rendered=renderDraft(shell,d,renderDevelopmentMain,JSON.parse(fs.readFileSync(sourcePath,'utf8')));fs.writeFileSync(d.route,d.contentStatus==='content-review'?applyProjectMedia(rendered,mediaBySlug[d.slug],d.slug,d.title):rendered);}
}
fs.writeFileSync('developments-draft.html',applyCatalogueMedia(renderCatalogue(catalogue,drafts),mediaBySlug).html);
console.log('Draft catalogue:',drafts.length,'entries; pages:',drafts.filter(d=>d.contentStatus!=='identity-hold').length);

await import('./retire-development-routes.mjs');
