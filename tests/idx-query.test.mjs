import test from 'node:test';
import assert from 'node:assert/strict';
import {handle,query} from '../server/idx/bridge.mjs';
const env={IDX_PUBLIC_ENABLED:'true',BRIDGE_SERVER_TOKEN:'synthetic-test-only'};
const call=(q,route='filters')=>handle(new Request('https://preview.example/api/idx/'+route+q),env,route);
test('filters accepts clean URL and known tracking parameters',async()=>{for(const q of ['?mode=buy','?mode=rent&utm_source=chatgpt.com','?mode=commercial']){const r=await call(q);assert.equal(r.status,200);assert.equal((await r.json()).availability,'lookup-only')}});
test('filters rejects unexpected, duplicate and invalid parameters',async()=>{for(const [q,code] of [['?mode=buy&x=1','UNKNOWN_PARAMETER'],['?mode=buy&mode=rent','DUPLICATE_PARAMETER'],['','MODE_MISSING'],['?mode=wrong','MODE_INVALID']]){const r=await call(q);assert.equal(r.status,400);assert.equal((await r.json()).code,code)}});
test('all catalogue modes construct bounded OData queries',()=>{for(const mode of ['buy','rent','commercial']){const q=query(new URLSearchParams({mode,page:'1',limit:'24',sort:'default'}));assert.equal(q.mode,mode);assert.equal(q.u.searchParams.get('$top'),'24');assert.equal(q.u.searchParams.get('$skip'),'0');assert.ok(q.u.searchParams.get('$filter').includes('IDXParticipationYN eq true'))}});
test('search accepts tracking but never forwards it; reports upstream status',async()=>{const old=globalThis.fetch;try{globalThis.fetch=async u=>{assert.equal(u.searchParams.has('utm_source'),false);return new Response('',{status:400})};const r=await call('?mode=buy&limit=1&utm_source=chatgpt.com','search');assert.equal(r.status,502);assert.equal((await r.json()).code,'BRIDGE_HTTP_400')}finally{globalThis.fetch=old}});
