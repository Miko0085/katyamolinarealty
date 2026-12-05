import fs from 'node:fs';
const map={"developer-representation.html":"developer-representation","development-marketing.html":"development-marketing","sales-team-management.html":"sales-team-management","realtor-collaborations.html":"realtor-collaborations","luxury-brand-partnerships.html":"luxury-brand-partnerships"};
const re=/\bhref=(["'])(?:\.\/)?(developer-representation|development-marketing|sales-team-management|realtor-collaborations|luxury-brand-partnerships)\.html(?:[?#][^"']*)?\1/g;
const files=fs.readdirSync('.').filter(p=>p.endsWith('.html')).sort();
const changed=[];for(const p of files){const s=fs.readFileSync(p,'utf8');const n=s.replace(re,(_,q,id)=>'href='+q+'partnerships.html#'+id+q);if(n!==s){changed.push(p);if(!process.argv.includes('--check'))fs.writeFileSync(p,n)}}
console.log(JSON.stringify({routes:files.length,changed},null,2));if(process.argv.includes('--check')&&changed.length)process.exitCode=1;
