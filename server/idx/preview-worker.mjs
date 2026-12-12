// Preview only. Standard JOSE validation of Cloudflare Access application JWT.
import {createRemoteJWKSet,jwtVerify} from 'jose';
import {handle} from './bridge.mjs';
const deny=()=>new Response('Access denied',{status:403,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
const disabled=()=>new Response('Preview disabled',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
let jwks,team;
export async function verifyAccess(token,issuer,aud){
 if(!token||token.length>16384)return 'JWT_MISSING_OR_INVALID';
 try{
  if(team!==issuer||!jwks){jwks=createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'),{timeoutDuration:5000});team=issuer;}
  await jwtVerify(token,jwks,{issuer,audience:aud,algorithms:['RS256'],requiredClaims:['exp']});
  return null;
 }catch(e){
  // Emit only an allowlisted error category, never credentials, claims or exception text.
  const allowed=['ERR_JWT_EXPIRED','ERR_JWT_CLAIM_VALIDATION_FAILED','ERR_JWS_SIGNATURE_VERIFICATION_FAILED','ERR_JWKS_TIMEOUT','ERR_JWKS_NO_MATCHING_KEY','ERR_JWS_INVALID','ERR_JWT_INVALID','ERR_JOSE_ALG_NOT_ALLOWED','ERR_JOSE_GENERIC'];
  return allowed.includes(e?.code)?e.code:'JWT_VERIFY_FAILED';
 }
}
export default {async fetch(request,env){
 const u=new URL(request.url);
 const domain=String(env.CF_ACCESS_TEAM_DOMAIN||'').trim().replace(/^https:\/\//,'').replace(/\/$/,'');
 const aud=String(env.CF_ACCESS_AUD||'').trim();
 if(!/^[a-z0-9-]+\.molina-public\.pages\.dev$/.test(u.hostname)||env.IDX_PREVIEW_ENABLED!=='true'||env.IDX_PUBLIC_ENABLED!=='false'||! /^[a-z0-9-]+\.cloudflareaccess\.com$/.test(domain)||!aud)return disabled();
 const error=await verifyAccess(request.headers.get('Cf-Access-Jwt-Assertion'),'https://'+domain,aud);
 if(error){console.warn('IDX_ACCESS_DENIED',error);const response=deny();response.headers.set('X-IDX-Access-Error',error);return response;}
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
