import fs from 'node:fs';
const dir='artifacts/qa/routes';
const records=fs.existsSync(dir)?fs.readdirSync(dir).filter(p=>p.endsWith('.json')).map(p=>JSON.parse(fs.readFileSync(dir+'/'+p,'utf8'))):[];
const routes=fs.readdirSync('.').filter(p=>p.endsWith('.html')).sort();
const expected=routes.length*2;
const issues=records.filter(r=>r.status>=400||!r.url.startsWith('http://127.0.0.1:4173/')||r.h1!==1||r.overflow>2||r.errors.length||r.failed.length||r.bad.length||r.images.length||(r.redirect&&new URL(r.url).pathname==='/'+r.route));
const incoming=new Map(routes.map(p=>[p,0]));
for(const r of records.filter(r=>r.width===390))for(const a of new Set(r.anchors)){const p=new URL(a).pathname.slice(1)||'index.html';if(p!==r.route&&incoming.has(p))incoming.set(p,incoming.get(p)+1);}
const external=[...new Set(records.flatMap(r=>r.external))].sort();
const missing=routes.flatMap(route=>[390,1440].filter(width=>!records.some(r=>r.route===route&&r.width===width)).map(width=>({route,width})));
const summary={expected,completed:records.length,missing,issues,external,unlinked:[...incoming].filter(([p,n])=>!n).map(([p])=>p),contentReview:records.filter(r=>r.width===390&&r.placeholderSignals.length).map(r=>({route:r.route,signals:[...new Set(r.placeholderSignals)]}))};
fs.mkdirSync('artifacts/qa',{recursive:true});fs.writeFileSync('artifacts/qa/route-summary.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify({expected,completed:records.length,issues:issues.map(r=>({route:r.route,width:r.width,h1:r.h1,overflow:r.overflow,errors:r.errors,bad:r.bad,failed:r.failed,images:r.images})),missing,externalCount:external.length,unlinked:summary.unlinked,contentReviewCount:summary.contentReview.length},null,2));
if(missing.length||issues.length)process.exitCode=1;
