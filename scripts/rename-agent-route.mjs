// AGENT-URL-001: operate only on a fresh copy of the accepted production artifact.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const origin='https://molinagroup.co';
const qr='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALkAAAC5AQAAAABc1qPxAAAB2ElEQVR4nO2XO27cMBRFzxsJoDoqK5C6rCKWvZNsIWWAsaXxFG6yJ49mJdQOyCoSMJqbwnGKwHblYYDAryHAWxySF+9DEy/GbvPyPnwI/4GQzGwDE0d2Vo1mVmU8VS8dkrXLHVswSRdgvCqsVuEV3GNdhJlkbU44AGu33MS1uyjj7yh/r+nHBKm+CONNodCM3we3q/tQ4RVywndm1+m2qyyuHTKzXPASvADc2OjTN2b07ow38/y2rY7QVDbtQ0UapoxwinG+Soula2DZ+LLJWWTWtjpSBHfP95YvtmTzHCluG0nSbJEG6IOkIdPNfYmZWese62LEVJK1tge62I9YXLsZaC7AeDmkWMgd2DJ3ktwYi+AyPTuSBriCxp39PkixyOk5oL1OQBqaZeOHbJ6XAE31s47BbuKPdjKeWlsmeDqRNhjuHpirOn79nAn+5LmT9gEAN2b0HCn2QQdo3IFCQK+cRWZonvMcnOKac4BMZrbxJcudX4wjD+H9Ga8LvXQAdEhlw1XGCvc8vabbtlINi9XbSzDeFPyJdBP74M6s2Vrqs5CcOPphStc8ZP00FJrxA+7RrK1Mp2nOBEeKgMVC7kwR3NkrW1f7M72engbXmUiT6+Yfwj8RfgGGjOccs8brdwAAAABJRU5ErkJggg==';
export function rewriteLinks(html){
 return html.replace(/(\b(?:href|content)\s*=\s*["'])([^"']*)(["'])/gi,(all,a,v,b)=>{
  if(!/^(?:(?:https:\/\/molinagroup\.co|https:\/\/miko0085\.github\.io\/katyamolinarealty)?\/|(?:\.\.\/|\.\/)*)(?:(?:es|ru)\/)?agent-hybrid(?:\.html)?\/?(?:[?#].*)?$/i.test(v))return all;
  return a+v.replace(/agent-hybrid(?:\.html)?\/?(?=[?#]|$)/i,'katya-molina')+b;
 });
}
export function profileHtml(html,locale=''){
 const url=origin+'/'+locale+'katya-molina';
 const original=html;
 html=rewriteLinks(html);
 if(!/<link\b[^>]*rel=["']canonical["']/i.test(html))throw Error('Missing canonical');
 if(!html.includes(url))throw Error('Canonical not updated');
 const share=/const url=new URL\(\(\(p\)=>\{[\s\S]*?\}\)\(location\.pathname\),\s*['"][^'"]+['"]\)\.href;/;
 if(!share.test(html))throw Error('Unknown profile share implementation');
 html=html.replace(share,'const url='+JSON.stringify(url)+';');
 if(!/\bdata-profile="data:image\/png;base64,[^"]+"/.test(html))throw Error('Missing profile QR');
 // One stable English public business card QR, localized share links.
 html=html.replace(/\bdata-profile="data:image\/png;base64,[^"]+"/,'data-profile="'+qr+'"');
 if(!original.includes('katya-molina.vcf'))throw Error('Missing vCard');
 return html;
}
export function redirectPath(pathname){
 const m=pathname.match(/^\/((?:es|ru)\/)?agent-hybrid(?:\.html)?\/?$/);
 return m?'/'+(m[1]||'')+'katya-molina':null;
}
export function apply(root){
 root=path.resolve(root);
 if(fs.existsSync(path.join(root,'.git'))||!fs.existsSync(path.join(root,'assets'))||!fs.existsSync(path.join(root,'index.html')))throw Error('Expected staged site');
 const profiles=['','es/','ru/'];
 const prepared=profiles.map(locale=>{
  const from=path.join(root,locale+'agent-hybrid.html'),to=path.join(root,locale+'katya-molina.html');
  if(fs.existsSync(to))throw Error('Destination exists '+to);
  return {from,to,html:profileHtml(fs.readFileSync(from,'utf8'),locale)};
 });
 const worker=path.join(root,'_worker.js/index.js');
 let w=fs.readFileSync(worker,'utf8');
 const marker=" const u=new URL(request.url);";
 if(!w.includes(marker)||w.includes('AGENT-URL-001'))throw Error('Unexpected production worker');
 w=w.replace(marker,marker+'\n // AGENT-URL-001: preserve old profile bookmarks and QR URLs.\n const agentRedirect=('+redirectPath.toString()+')(u.pathname);\n if(agentRedirect){u.pathname=agentRedirect;return new Response(null,{status:301,headers:{Location:u.href,"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow, noarchive"}});}\n');
 let changed=0;
 function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isSymbolicLink())throw Error('Symlink '+p);if(e.isDirectory()){if(e.name!=='_worker.js')walk(p);}else if(e.name.endsWith('.html')&&!prepared.some(x=>x.from===p)){const h=fs.readFileSync(p,'utf8'),n=rewriteLinks(h);if(h!==n){fs.writeFileSync(p,n);changed++;}}}}
 walk(root);
 for(const p of prepared){fs.writeFileSync(p.to,p.html);fs.unlinkSync(p.from);}
 fs.writeFileSync(worker,w);
 return {renamed:3,linkedPages:changed,worker:'301 aliases',profile:origin+'/katya-molina'};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){if(!process.argv[2])throw Error('Staged site required');console.log(JSON.stringify(apply(process.argv[2]),null,2));}
