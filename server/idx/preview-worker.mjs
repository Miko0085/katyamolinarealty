// Staged only by the IDX preview builder; never installed in production.
import {handle} from './bridge.mjs';
const deny=()=>new Response('Authentication required',{status:401,headers:{'WWW-Authenticate':'Basic realm="Molina IDX Preview", charset="UTF-8"','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
const disabled=()=>new Response('Preview disabled',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
async function equal(a,b){
 const enc=new TextEncoder(),[x,y]=await Promise.all([a,b].map(v=>crypto.subtle.digest('SHA-256',enc.encode(v))));
 const p=new Uint8Array(x),q=new Uint8Array(y);let diff=0;for(let i=0;i<p.length;i++)diff|=p[i]^q[i];return diff===0;
}
export default {async fetch(request,env){
 const u=new URL(request.url);
 // Restrict to actual preview subdomains of this existing project, not its apex.
 if(!/^[a-z0-9-]+\.molina-public\.pages\.dev$/.test(u.hostname)||env.IDX_PREVIEW_ENABLED!=='true'||env.IDX_PUBLIC_ENABLED!=='false'||!env.IDX_PREVIEW_PASSWORD||env.IDX_PREVIEW_PASSWORD.length<24)return disabled();
 const auth=request.headers.get('Authorization')||'';let supplied='';
 try{if(auth.startsWith('Basic ')&&auth.length<4096)supplied=atob(auth.slice(6));}catch{}
 if(!await equal(supplied,'review:'+env.IDX_PREVIEW_PASSWORD))return deny();
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
 let response;
 if(u.pathname.startsWith('/api/')){
  const m=u.pathname.match(/^\/api\/idx\/(search|listings|featured|filters)$/),p=u.pathname.match(/^\/api\/idx\/property\/([A-Za-z0-9_-]{1,255})$/);
  // Public gate is overridden only inside the authenticated preview adapter.
  const scoped={BRIDGE_SERVER_TOKEN:env.BRIDGE_SERVER_TOKEN,IDX_PUBLIC_ENABLED:'true'};
  response=m?await handle(request,scoped,m[1]):p?await handle(request,scoped,'property',p[1]):new Response('Not found',{status:404});
 }else{
  const headers=new Headers(request.headers);headers.delete('Authorization');response=await env.ASSETS.fetch(new Request(request,{headers}));
 }
 const headers=new Headers(response.headers);headers.set('Cache-Control','private, no-store');headers.set('X-Robots-Tag','noindex, nofollow, noarchive');headers.set('Referrer-Policy','no-referrer');return new Response(response.body,{status:response.status,headers});
}};
