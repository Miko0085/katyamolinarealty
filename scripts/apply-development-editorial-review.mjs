// Regenerate media sections only; preserve all other page content.
import fs from 'node:fs';
import {loadDevelopmentMedia} from './templates/load-development-media.mjs';
import {applyProjectMedia,validatePageMedia} from './templates/development-media.mjs';
const {bySlug}=loadDevelopmentMedia();
const review=JSON.parse(fs.readFileSync('data/new-development-media/editorial-decisions.json','utf8'));
const changed=[];
for(const {slug} of review.stats){
 if(!bySlug[slug])continue;
 const route='development-'+slug+'.html';
 const original=fs.readFileSync(route,'utf8');
 const title=original.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<[^>]*>/g,'').replaceAll('&amp;','&');
 if(!title)throw Error('Missing title '+route);
 const html=applyProjectMedia(original,bySlug[slug],slug,title);
 const result=validatePageMedia(html,bySlug[slug],slug,title);
 if(!result.pass)throw Error('Validation failed '+route+' '+JSON.stringify(result));
 for(const d of review.decisions.filter(x=>x.action==='exclude'))if(html.includes(d.objectKey))throw Error('Excluded key remains '+route+' '+d.objectKey);
 changed.push({route,html});
}
for(const {route,html} of changed)fs.writeFileSync(route,html);
console.log(JSON.stringify({status:'PASS',routes:changed.map(x=>x.route)},null,2));
