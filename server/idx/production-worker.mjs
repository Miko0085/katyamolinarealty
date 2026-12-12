// Production adapter. Retains the previously published site's routing worker.
import original from './baseline-worker.mjs';
import {handle} from './bridge.mjs';
const json=(status,error)=>new Response(JSON.stringify({error}),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}});
export default {async fetch(request,env,ctx){
 const u=new URL(request.url);
 if(!u.pathname.startsWith('/api/idx/'))return original.fetch(request,env,ctx);
 if(u.hostname!=='molinagroup.co'||env.IDX_PUBLIC_ENABLED!=='true'||env.IDX_PREVIEW_ENABLED==='true')return json(503,'IDX disabled');
 if(request.method!=='GET')return json(405,'Method not allowed');
 const m=u.pathname.match(/^\/api\/idx\/(search|listings|featured|filters)$/),p=u.pathname.match(/^\/api\/idx\/property\/([A-Za-z0-9_-]{1,255})$/);
 const response=m?await handle(request,env,m[1]):p?await handle(request,env,'property',p[1]):json(404,'Not found');
 const headers=new Headers(response.headers);headers.set('X-Robots-Tag','noindex, nofollow, noarchive');headers.set('Cache-Control','no-store');return new Response(response.body,{status:response.status,headers});
}};
