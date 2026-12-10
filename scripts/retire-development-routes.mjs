import fs from 'node:fs';
const routes=JSON.parse(fs.readFileSync('data/retired-development-routes.json','utf8')).routes;
const retired=new Set(routes);
const isRetired=h=>{try{return retired.has(new URL(h,'https://example.invalid/').pathname.split('/').pop())}catch{return false}};
const anchor=/<a\\b[^>]*\\bhref\\s*=\\s*["']([^"']+)["'][^>]*>[\\s\\S]*?<\\/a>/gi;
function strip(h){return h.replace(/<article\\b[^>]*>[\\s\\S]*?<\\/article>/gi,c=>[...c.matchAll(anchor)].some(m=>isRetired(m[1]))&&/class=["'][^"']*\\bcard\\b/.test(c)?'':c).replace(anchor,(a,href)=>isRetired(href)?'':a)}
const check=process.argv.includes('--check');const changed=[];
for(const dir of ['.','es','ru']){if(!fs.existsSync(dir))continue;for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.html'))){const p=dir+'/'+f;if(retired.has(f)){if(!check)fs.unlinkSync(p);changed.push(p);continue}const h=fs.readFileSync(p,'utf8'),n=strip(h);if(h!==n){changed.push(p);if(!check)fs.writeFileSync(p,n)}}}
if(check&&changed.length)throw Error('Retired project links remain: '+changed.join(', '));console.log(JSON.stringify({changed:changed.length,check}));
