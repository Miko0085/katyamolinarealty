import fs from 'node:fs';
const links=/<a\b[^>]*\bhref\s*=\s*["'](?:\.\/)?academy\.html(?:[?#][^"']*)?["'][^>]*>[\s\S]*?<\/a>/gi;
const strip=(file,html)=>file==='academy.html'?html.replace(/<header\b[\s\S]*?<\/header>|<footer\b[\s\S]*?<\/footer>/gi,section=>section.replace(links,'')):html.replace(links,'');
const files=fs.readdirSync('.').filter(p=>p.endsWith('.html')).sort();
const changes=[];
for(const file of files){const original=fs.readFileSync(file,'utf8'),next=strip(file,original);if(next!==strip(file,next))throw Error(file+': not idempotent');if(file==='academy.html'&&(!/<h1>Academy<\/h1>/.test(next)||!next.includes('noindex')||!next.includes('academy.html#education')))throw Error('Academy content lost');if(next!==original)changes.push({file,next});}
if(process.argv.includes('--check')&&changes.length)throw Error('Academy links remain: '+changes.map(x=>x.file).join(', '));
if(!process.argv.includes('--check'))for(const {file,next} of changes)fs.writeFileSync(file,next);
console.log(JSON.stringify({routes:files.length,changed:changes.map(x=>x.file),academyRetained:true},null,2));
