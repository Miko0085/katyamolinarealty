// Release projection: only the verified active routes, no SEO/localization changes.
import fs from 'node:fs';
const index=JSON.parse(fs.readFileSync('data/new-development-media/index.json','utf8'));
const active=new Set(index.projects.map(p=>p.route));
if(active.size!==85||index.objects!==4660||index.status!=='R2_VERIFIED')throw Error('Invalid release input');
const cleanPage=h=>h.replace(/<html lang="en" data-catalogue-draft="true">/,'<html lang="en">')
 .replace(/href="developments-draft\.html">New Developments — review/g,'href="developments.html">New Developments')
 .replace(/Internal review only\. /g,'').replace(/ Internal review only\./g,'')
 .replace(/No publication or commercial terms approved\./g,'Availability and commercial terms require direct confirmation.')
 .replace(/Internal content review\. Project availability and commercial terms are not confirmed\./g,'Contact Molina Group to confirm project information, availability and next steps.')
 .replace(/(id="final-enquiry"[^>]*data-component-state=")review-only"/g,'$1contact-link"');
const retired=new Set(JSON.parse(fs.readFileSync('data/retired-development-routes.json','utf8')).routes);
for(const route of active){
 if(retired.has(route))continue;
 const h=fs.readFileSync(route,'utf8'),next=cleanPage(h);
 if(!next.includes('noindex')||!next.includes('data-template-version="2"')||!next.includes('id="final-enquiry"')||/href="developments-draft\.html"/.test(next))throw Error('Invalid release page '+route);
 fs.writeFileSync(route,next);
}

await import('./retire-development-routes.mjs');
