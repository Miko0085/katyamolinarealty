// Preview only. Verify Cloudflare Access JWT before serving assets or MLS data.
import {handle} from './bridge.mjs';
const deny=()=>new Response('Access denied',{status:403,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
const disabled=()=>new Response('Preview disabled',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
const bytes=s=>{if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error('Invalid JWT');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));};
const json=s=>JSON.parse(new TextDecoder().decode(bytes(s)));
let cache;
export async function verifyAccess(token,issuer,aud){
 try{
  if(!token||token.length>16384)return false;
  const parts=token.split('.');if(parts.length!==3)return false;
  const [h,p,s]=parts,header=json(h),claims=json(p),now=Math.floor(Date.now()/1000);
  if(header.alg!=='RS256'||typeof header.kid!=='string'||claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(aud)||!Number.isFinite(claims.exp)||claims.exp<=now||!Number.isFinite(claims.iat)||claims.iat>now+60||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now+60))||typeof claims.sub!=='string'||!claims.sub||claims.type!=='app')return false;
  if(!cache||cache.issuer!==issuer||cache.expires<=now||!cache.keys.some(k=>k.kid===header.kid)){
   const res=await fetch(issuer+'/cdn-cgi/access/certs',{redirect:'error',signal:AbortSignal.timeout(5000)});if(!res.ok)return false;
   const body=await res.json();if(!Array.isArray(body.keys))return false;
   cache={issuer,expires:now+300,keys:body.keys};
  }
  const jwk=cache.keys.find(k=>k.kid===header.kid&&k.kty==='RSA');if(!jwk)return false;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(s),new TextEncoder().encode(h+'.'+p));
 }catch{return false;}
}
export default {async fetch(request,env){
 const u=new URL(request.url);
 const domain=String(env.CF_ACCESS_TEAM_DOMAIN||'').trim().replace(/^https:\/\//,'').replace(/\/$/,'');
 const aud=String(env.CF_ACCESS_AUD||'').trim();
 if(!/^[a-z0-9-]+\.molina-public\.pages\.dev$/.test(u.hostname)||env.IDX_PREVIEW_ENABLED!=='true'||env.IDX_PUBLIC_ENABLED!=='false'||! /^[a-z0-9-]+\.cloudflareaccess\.com$/.test(domain)||!aud)return disabled();
 if(!await verifyAccess(request.headers.get('Cf-Access-Jwt-Assertion'),'https://'+domain,aud))return deny();
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
 let response;
 if(u.pathname.startsWith('/api/')){
  const m=u.pathname.match(/^\/api\/idx\/(search|listings|featured|filters)$/),p=u.pathname.match(/^\/api\/idx\/property\/([A-Za-z0-9_-]{1,255})$/);
  // Public gate is overridden only inside the authenticated preview adapter.
  const scoped={BRIDGE_SERVER_TOKEN:env.BRIDGE_SERVER_TOKEN,IDX_PUBLIC_ENABLED:'true'};
  response=m?await handle(request,scoped,m[1]):p?await handle(request,scoped,'property',p[1]):new Response('Not found',{status:404});
 }else{
  const headers=new Headers(request.headers);headers.delete('Authorization');headers.delete('Cf-Access-Jwt-Assertion');headers.delete('Cookie');response=await env.ASSETS.fetch(new Request(request,{headers}));
 }
 const headers=new Headers(response.headers);headers.set('Cache-Control','private, no-store');headers.set('X-Robots-Tag','noindex, nofollow, noarchive');headers.set('Referrer-Policy','no-referrer');return new Response(response.body,{status:response.status,headers});
}};
