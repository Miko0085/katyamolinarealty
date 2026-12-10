import fs from 'node:fs';
import {loadDevelopmentMedia} from '../templates/load-development-media.mjs';
import {validatePageMedia} from '../templates/development-media.mjs';
const {index,bySlug}=loadDevelopmentMedia();
const model=JSON.parse(fs.readFileSync('data/new-development-projects.json','utf8'));
const titles=new Map([...model.records,...model.draft_records].map(p=>[p.slug,p.title]));
const pub=fs.readFileSync('developments.html','utf8');
const cards=[...pub.matchAll(/<article class="card"[^>]*>[\s\S]*?<\/article>/g)].map(x=>x[0]);
const routes=cards.map(c=>c.match(/<a href="([^"]+)"/)?.[1]);
const assert=(x,m)=>{if(!x)throw Error(m)};
assert(cards.length===85&&new Set(routes).size===85&&index.projects.every(p=>routes.includes(p.route)),'Catalogue coverage');
for(const p of index.projects){
 const h=fs.readFileSync(p.route,'utf8');
 const title=titles.get(p.slug); assert(title,'Missing renderer title '+p.slug);
 const main=h.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0]||'';
 assert(!/Internal review only|Internal content review|No publication or commercial terms approved|developments-draft\.html/i.test(main),'Review copy '+p.route);
 assert(!h.includes('data-catalogue-draft="true"')&&/name="robots"[^>]*noindex/.test(h),'Release state '+p.route);
 assert((main.match(/id="final-enquiry"/g)||[]).length===1&&main.includes('href="contact.html"'),'CTA '+p.route);
 const media=validatePageMedia(h,bySlug[p.slug],p.slug,title); assert(media.pass,'Media '+p.route+' '+JSON.stringify(media));
}
assert(!cards.some(c=>/Content review|Review project|Identity review required/.test(c)),'Review card');
console.log('PASS: 85 release pages and 85 cards; verified media; noindex retained');
