import fs from 'node:fs';
import { renderDevelopmentMain } from './templates/development-viceroy-information.mjs';

const esc = v => String(v ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const fallback = 'https://media.molinagroup.co/shared/editorial-image-4.1a3e1fac84fa8557.jpg';
const summary = 'Draft — project information pending source verification.';
function draftShell(html,title){
  return html.replace(/<html\b[^>]*>/i,'<html lang="en" data-catalogue-draft="true">')
    .replace(/<title>[\s\S]*?<\/title>/i,'<title>'+esc(title)+' | Molina Group</title>')
    .replace(/<link\b[^>]*(?:rel="alternate"|rel="canonical")[^>]*>/gi,'')
    .replace(/<meta\b[^>]*data-seo="managed"[^>]*>/gi,'')
    .replace(/<meta\b[^>]*(?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>/gi,'');
}
function renderDraft(shell,entry,renderDevelopmentMain){
  const record={...entry,eyebrow:'MOLINA GROUP',summary,panels:[{heading:'Project overview',html:''}],structuredFacts:[],sourceNotice:'Internal review only. No project facts or media have been approved for publication.',breadcrumbHtml:'<nav aria-label="Breadcrumb" class="mol-breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="developments-draft.html">New Developments — review</a></li><li aria-current="page">'+esc(entry.title)+'</li></ol></nav>'};
  return renderDevelopmentMain(draftShell(shell,entry.title),record).html;
}
function renderCatalogue(catalogue,drafts){
  let html=draftShell(catalogue,'New Developments — internal review');
  const end='</article></div></section><section class="quick-inquiry"';
  if(!html.includes(end))throw Error('Catalogue insertion anchor missing');
  const cards=drafts.map(d=>{
    const hold=d.contentStatus==='identity-hold';
    const copy='<img src="'+fallback+'" alt="Illustrative architecture image" loading="lazy" decoding="async"/><div class="listing-copy"><span class="sample">'+(hold?'Identity review required':'Draft · Location unverified')+'</span><h3>'+esc(d.title)+'</h3><div class="listing-meta">'+esc(hold?d.holdReason:summary)+'</div><span class="sample">Illustrative image</span><span class="arrow">'+(hold?'Not available for publication':'Review project ↗')+'</span></div>';
    return '<article class="card" data-kind="Unverified location" data-project-id="'+esc(d.projectId)+'" data-review-status="'+d.contentStatus+'">'+(hold?copy:'<a href="'+esc(d.route)+'">'+copy+'</a>')+'</article>';
  }).join('');
  return html.replace(end,'</article>'+cards+'</div></section><section class="quick-inquiry"')
    .replace('<h2>All New Developments</h2>','<h2>New Developments — internal review</h2>')
    .replace('Explore 20 projects from the previous Molina website. Project status, prices and availability require confirmation.','88 registry entries: 20 existing projects, 64 draft pages, 4 identity holds. Not for production publication.')
    .replace('</select></label><button class="btn" type="submit">Search','<option>Unverified location</option></select></label><button class="btn" type="submit">Search');
}
function nativeDraft(d){
  return {schema_version:1,project_id:d.projectId,slug:d.slug,route:d.route,language:'en',content_status:d.contentStatus,verified_at:null,source_facts:{name:d.title},source_urls:[],content_hash:null,translatable_fields:{title:d.title,summary:'',source_notice:''},verification:{corrected:[],removed:[],missing_data:['All substantive facts require source verification.'],...(d.holdReason?{identity_hold:d.holdReason}:{})},media_rights:{status:'BLOCKED_PENDING_DOCUMENTED_REUSE_AUTHORIZATION'},translation_status:{en:'draft',es:'pending_l10n_integration',ru:'pending_l10n_integration'},catalogue_002:{publication_status:'blocked',identity_status:d.contentStatus}};
}

const model=JSON.parse(fs.readFileSync('data/new-development-projects.json','utf8'));
const drafts=model.draft_records;
if(!Array.isArray(drafts)||new Set(drafts.map(d=>d.route)).size!==drafts.length||drafts.some(d=>!/^development-[a-z0-9-]+\.html$/.test(d.route)||model.records.some(r=>r.route===d.route)||d.route==='development-viceroy-residences.html'))throw Error('Invalid draft registry');
const shell=fs.readFileSync('development-72-park-residences.html','utf8');
const catalogue=fs.readFileSync('developments.html','utf8');
for(const d of drafts){
  const sourcePath='data/new-developments/'+d.slug+'.json';
  if(!fs.existsSync(sourcePath))fs.writeFileSync(sourcePath,JSON.stringify(nativeDraft(d),null,2)+'\n');
  if(d.contentStatus==='draft')fs.writeFileSync(d.route,renderDraft(shell,d,renderDevelopmentMain));
}
fs.writeFileSync('developments-draft.html',renderCatalogue(catalogue,drafts));
console.log('Draft catalogue:',drafts.length,'entries; pages:',drafts.filter(d=>d.contentStatus==='draft').length);
