// Read-only loader. The verified registry is separate from historical research snapshots.
import fs from 'node:fs';
import { mediaForProject } from './development-media.mjs';
export function loadDevelopmentMedia(){
 const index=JSON.parse(fs.readFileSync('data/new-development-media/index.json','utf8'));
 if(index.status!=='R2_VERIFIED'||index.objects!==4660||index.projects.length!==85||index.held!==63||index.rightsEvidence!=='ND-07-AGENCY-CONFIRMATION-2026-12-09')throw Error('Invalid ND-07 media index');
 const bySlug=Object.create(null),hashes=new Set(),keys=new Set();let bytes=0;
 for(const p of index.projects){
  if(!/^[a-z0-9-]+$/.test(p.slug)||bySlug[p.slug]||p.route!=='development-'+p.slug+'.html')throw Error('Invalid media project');
  const rows=JSON.parse(fs.readFileSync('data/new-development-media/'+p.slug+'.json','utf8'));
  mediaForProject(rows,p.slug);
  if(rows.length!==p.objects)throw Error('Media count mismatch '+p.slug);
  for(const x of rows){if(hashes.has(x.sha256)||keys.has(x.objectKey))throw Error('Duplicate media');hashes.add(x.sha256);keys.add(x.objectKey);bytes+=x.bytes}
  bySlug[p.slug]=rows;
 }
 if(hashes.size!==index.objects||bytes!==index.bytes)throw Error('Media totals mismatch');
 const review=JSON.parse(fs.readFileSync('data/new-development-media/editorial-decisions.json','utf8'));
 const decisions=new Map();
 for(const d of review.decisions){if(decisions.has(d.objectKey)||!keys.has(d.objectKey)||!['exclude','display-in-gallery'].includes(d.action))throw Error('Invalid editorial decision '+d.objectKey);decisions.set(d.objectKey,d)}
 for(const [slug,rows] of Object.entries(bySlug)){
   bySlug[slug]=rows.filter(x=>{const d=decisions.get(x.objectKey);if(d&&d.sha256!==x.sha256)throw Error('Editorial hash mismatch '+x.objectKey);return d?.action!=='exclude'}).map(x=>{const d=decisions.get(x.objectKey);if(d?.action==='display-in-gallery'){if(x.role!=='floorplans')throw Error('Invalid display override '+x.objectKey);return {...x,displayRole:'gallery'}}return x});
   mediaForProject(bySlug[slug],slug);
 }
 const retired=new Set(JSON.parse(fs.readFileSync('data/retired-development-routes.json','utf8')).routes);
 for(const p of index.projects)if(retired.has(p.route))delete bySlug[p.slug];
 return {index:{...index,projects:index.projects.filter(p=>!retired.has(p.route))},bySlug};
}
