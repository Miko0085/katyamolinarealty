import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { applyProjectMedia, applyCatalogueMedia, validatePageMedia } from '../templates/development-media.mjs';
import { loadDevelopmentMedia } from '../templates/load-development-media.mjs';
import { renderDevelopmentMain, syncCatalogueLocationOptions, sanitizeHistoricalCatalogueCard } from '../templates/development-viceroy-information.mjs';

export const factFields=[['Location','location'],['Address','address'],['Status','status'],['Configuration','configuration'],['Stories','stories'],['Residences','residences'],['Residence types','residence_types'],['Residence sizes','residence_sizes'],['Estimated completion','completion']];
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function links(html,exists,route) {
 const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]));
 let checked=0; const missing=[],anchors=[];
 for(const x of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
  const value=x[1]; if(value.startsWith('#')){if(value.length>1&&!ids.has(value.slice(1)))anchors.push(value);continue}
  const v=value.split(/[?#]/)[0];if(!v||/^(?:https?:|mailto:|tel:|data:|\/\/|\/|javascript:)/i.test(v))continue;
  checked++;if(!exists(v.replace(/^\.\//,'')))missing.push(v)
 }
 return {checked,missing,anchors:[...new Set(anchors)]};
}
export function auditProject(e,n,h,ctx){
 const historical=e.slug==='viceroy-residences',draft=e.contentStatus==='content-review',f=n.source_facts||{},t=n.translatable_fields||{};
 const main=h.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||'';
 const components=[...main.matchAll(/data-template-component="([^"]+)"/g)].map(x=>x[1]);
 const facts=[...main.matchAll(/<dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd>/g)].map(x=>[x[1],x[2]]);
 const expected=factFields.filter(([,k])=>f[k]!=null&&f[k]!=='').map(([label,k])=>[label,esc(Array.isArray(f[k])?f[k].join(', '):String(f[k]))]);
 const actualHash=ctx.hash(JSON.stringify({source_facts:f,translatable_fields:t}));
 const map=main.includes('class="project-map"'),link=links(h,ctx.exists,e.route);
 const required=['photo-hero','overview','project-facts','location',...(t.residence_features?.length?['residence-features']:[]),...(t.amenities?.length?['amenities']:[]),...(f.developers?.length||f.architect||f.interior_architect||f.landscape_architect?['developer-design']:[])];
 const hasMapAddress=!f.address||main.includes(encodeURIComponent(f.address));
 const actualVersion=main.match(/data-template-version="([^"]+)"/)?.[1]||null;
 const checks={identity:n.project_id===e.projectId&&n.slug===e.slug&&n.route===e.route,contentHash:actualHash===n.content_hash&&(historical||n.content_hash===e.contentHash),sourceEvidence:Array.isArray(n.source_urls)&&n.source_urls.length>0&&n.source_urls.every(u=>/^https:\/\//.test(u))&&(n.catalogue_002?.source_evidence||[]).length===n.source_urls.length,summary:historical||main.includes(esc(t.summary)),title:historical||main.includes('<h1>'+esc(e.title)+'</h1>'),status:main.includes('data-project-status="'+n.content_status+'"'),facts:historical||expected.every(([k,v])=>facts.some(([a,b])=>a===k&&b===v)),componentContract:historical||required.every(c=>components.includes(c)),uniqueComponents:new Set(components).size===components.length,templateVersion:historical?actualVersion==='1':actualVersion==='2',map:historical||map===!!f.address&&hasMapAddress,noindex:/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(h),draftSeo:!draft||(!/hreflang=|rel="canonical"/i.test(h)&&h.includes('data-catalogue-draft="true"')),blocked:!!n.catalogue_002?.publication_status&&/blocked/i.test(n.catalogue_002.publication_status),rights:historical?!!n.media_rights?.status&&/blocked/i.test(n.media_rights.status):ctx.mediaIndex?.status==='R2_VERIFIED'&&ctx.mediaIndex?.rightsEvidence==='ND-07-AGENCY-CONFIRMATION-2026-12-09',localTargets:link.missing.length===0,anchors:link.anchors.length===0,verifiedMedia:historical?!main.includes('https://media.molinagroup.co/developments/'):ctx.validateMedia(h,ctx.mediaBySlug[e.slug],e.slug,e.title).pass,gallery:historical||components.includes('gallery'),regeneration:historical?null:ctx.applyMedia(draft?ctx.renderDraft(ctx.shell,e,ctx.render,n):ctx.render(h,{...e,structuredFacts:ctx.facts[e.route]}).html,ctx.mediaBySlug[e.slug],e.slug,e.title)===h};
 return {slug:e.slug,route:e.route,kind:historical?'historical':draft?'new':'existing',version:actualVersion,checks,failed:Object.entries(checks).filter(([,v])=>v===false).map(([k])=>k),links:link.checked,missingLinks:link.missing,missingAnchors:link.anchors,missingFacts:historical?[]:expected.filter(([k,v])=>!facts.some(([a,b])=>a===k&&b===v)).map(x=>x[0]),missingComponents:historical?[]:required.filter(c=>!components.includes(c)),sources:n.source_urls?.length||0,missingFields:n.verification?.missing_data?.length||0,conflicts:n.catalogue_002?.conflicts?.length||0,hasAddress:!!f.address,hasMap:map,hasForm:/<form\b/i.test(main),gallery:components.includes('gallery'),sourceStatus:f.status||null};
}

export function auditCatalogueFilters(html){
 const locations=[...html.matchAll(/<article class="card"[^>]*>[\s\S]*?<\/article>/g)].map(x=>({route:x[0].match(/<a href="([^"]+)"/)?.[1]||null,location:x[0].match(/data-kind="([^"]+)"/)?.[1]}));
 const select=html.match(/<select\b[^>]*name="kind"[^>]*>[\s\S]*?<\/select>/i)?.[0]||'';
 const opts=[...select.matchAll(/<option(?: [^>]*)?>([^<]*)<\/option>/g)].map(m=>m[1]);
 const missing=[...new Set(locations.map(c=>c.location))].filter(l=>l&&!opts.includes(l));
 return {missing,affected:locations.filter(c=>missing.includes(c.location)),pass:missing.length===0};
}

// CLI: run from repository root; read-only except optional report output.
const CLI_MARKER = true;
const model=JSON.parse(fs.readFileSync('data/new-development-projects.json','utf8'));
const structured=JSON.parse(fs.readFileSync('data/new-development-project-facts.json','utf8'));
const draftSource=fs.readFileSync('scripts/build-new-development-drafts.mjs','utf8');
const helpers=new Function('syncCatalogueLocationOptions','sanitizeHistoricalCatalogueCard',draftSource.split('const model=JSON.parse')[0].replace(/^import .*;\n/gm,'')+'\nreturn {renderDraft,renderCatalogue};')(syncCatalogueLocationOptions,sanitizeHistoricalCatalogueCard);
const read=p=>fs.readFileSync(p,'utf8');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const reference={slug:'viceroy-residences',projectId:'nd-viceroy-residences',route:'development-viceroy-residences.html'};
const entries=[reference,...model.records,...model.draft_records.filter(r=>r.contentStatus==='content-review')];
const {index:mediaIndex,bySlug:mediaBySlug}=loadDevelopmentMedia();
const ctx={mediaIndex,mediaBySlug,applyMedia:applyProjectMedia,validateMedia:validatePageMedia,hash,exists:p=>fs.existsSync(p),shell:read('development-72-park-residences.html'),render:renderDevelopmentMain,renderDraft:helpers.renderDraft,facts:Object.fromEntries(structured.records.map(r=>[r.route,r.facts]))};
const rows=entries.map(e=>auditProject(e,JSON.parse(read('data/new-developments/'+e.slug+'.json')),read(e.route),ctx));
const publicHtml=read('developments.html'),draftHtml=read('developments-draft.html');
const catalogue={publicCards:[...publicHtml.matchAll(/<article class="card"/g)].length,draftCards:[...draftHtml.matchAll(/<article class="card"/g)].length,regeneration:applyCatalogueMedia(helpers.renderCatalogue(publicHtml,model.draft_records),mediaBySlug).html===draftHtml,publicLinks:links(publicHtml,ctx.exists,'developments.html'),draftLinks:links(draftHtml,ctx.exists,'developments-draft.html')};
catalogue.publicFilters=auditCatalogueFilters(publicHtml); catalogue.draftFilters=auditCatalogueFilters(draftHtml);
const report={task:'ND-CATALOGUE-FINAL-AUDIT-001',classification:'LOCAL_NODE_STATIC',rows,catalogue,failed:rows.filter(r=>r.failed.length).length,limitations:['Browser interactions, external media and Google Maps are not tested by this script.']};
if(process.argv[2]){fs.mkdirSync(path.dirname(process.argv[2]),{recursive:true});fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n')}
console.log(JSON.stringify({routes:rows.length,failed:report.failed,catalogue,failures:rows.filter(r=>r.failed.length).map(r=>[r.slug,r.failed])},null,2));
process.exitCode=report.failed||!catalogue.regeneration||catalogue.publicLinks.missing.length||catalogue.draftLinks.missing.length||!catalogue.publicFilters.pass||!catalogue.draftFilters.pass?1:0;
