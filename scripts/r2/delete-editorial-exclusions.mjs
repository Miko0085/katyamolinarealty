// ND-MEDIA-REVIEW-001: guarded deletion, dry run by default.
// Run from repository root; no credentials printed.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {loadDevelopmentMedia} from '../templates/load-development-media.mjs';
import {loadR2Config,loadCredentials} from './r2-env.mjs';
import {clientFromCredentials} from './r2-s3.mjs';
const args=process.argv.slice(2);
if(args.some(x=>x!=='--apply')||args.length>1)throw Error('Usage: node scripts/r2/delete-editorial-exclusions.mjs [--apply]');
const apply=args.includes('--apply');
const review=JSON.parse(fs.readFileSync('data/new-development-media/editorial-decisions.json','utf8'));
const excluded=review.decisions.filter(x=>x.action==='exclude');
const keys=new Set(excluded.map(x=>x.objectKey));
if(keys.size!==excluded.length||[...keys].some(k=>!/^developments\/[a-z0-9-]+\/(gallery|floorplans|thumbnails)\/[a-z0-9-]+\.[a-f0-9]{16}\.webp$/.test(k)))throw Error('Unsafe deletion manifest');
const {bySlug}=loadDevelopmentMedia();
for(const rows of Object.values(bySlug))for(const x of rows)if(keys.has(x.objectKey))throw Error('Active media reference '+x.objectKey);
const tracked=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const runtime=tracked.filter(p=>/\.html?$/i.test(p)||(/^assets\//.test(p)&&/\.(js|mjs|css|json|svg)$/i.test(p))||(/^data\//.test(p)&&/\.json$/i.test(p)&&!p.startsWith('data/new-development-media/')));
const hits=[];
for(const p of runtime){const content=fs.readFileSync(p,'utf8');for(const k of keys)if(content.includes(k))hits.push({path:p,key:k});}
if(hits.length){console.log(JSON.stringify({status:'BLOCKED_LOCAL_REFERENCES',hits},null,2));process.exit(1);}
const config=loadR2Config();
console.log(JSON.stringify({status:'LOCAL_REFERENCE_CHECK_PASS',bucket:config.bucket,objects:keys.size,filesScanned:runtime.length,mode:apply?'APPLY':'DRY_RUN',keys:[...keys]},null,2));
if(!apply)process.exit(0);
// Before deleting, require affected published pages and catalogues to reflect exclusions.
const retiredRoutes=new Set(JSON.parse(fs.readFileSync('data/retired-development-routes.json','utf8')).routes);
const routes=[...review.stats.map(x=>'development-'+x.slug+'.html').filter(r=>!retiredRoutes.has(r)),'developments.html','developments-draft.html',...runtime.filter(p=>/^(es|ru)\/(development-.*|developments)\.html$/.test(p)&&(/\/developments\.html$/.test(p)||review.stats.some(x=>p.endsWith('/development-'+x.slug+'.html'))))];
for(const route of new Set(routes)){
 const url='https://miko0085.github.io/katyamolinarealty/'+route+'?editorial-review='+Date.now();
 const res=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error('Published route unavailable '+route+' '+res.status);
 const html=await res.text();
 for(const k of keys)if(html.includes(k))throw Error('Published reference remains '+route+' '+k);
}
const credentials=loadCredentials({config});
if(!credentials.s3Ready)throw Error('R2 credentials incomplete');
if((credentials.values.R2_BUCKET||config.bucket)!==config.bucket)throw Error('Unexpected bucket');
const client=clientFromCredentials(credentials.values,config);
const bucket=await client.headBucket();if(!bucket.ok)throw Error('R2 bucket check failed '+bucket.status);
const report=[];
for(const key of keys){
 const before=await client.headObject(key);
 if(before.status===404){report.push({key,status:'ALREADY_ABSENT'});continue;}
 if(!before.ok)throw Error('HEAD failed '+before.status+' '+key);
 const response=await client.deleteObject(key);
 if(!response.ok)throw Error('DELETE failed '+response.status+' '+key);
 const after=await client.headObject(key);
 if(after.status!==404)throw Error('Object absence not confirmed '+after.status+' '+key);
 report.push({key,status:'DELETED'});
 console.log('DELETED '+key);
}
console.log(JSON.stringify({status:'R2_DELETE_PASS',objects:report.length,report},null,2));
