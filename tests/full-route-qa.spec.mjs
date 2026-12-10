import fs from 'node:fs';
import {test,expect} from '@playwright/test';
const base='http://127.0.0.1:4173/';
const routes=fs.readdirSync('.').filter(p=>p.endsWith('.html')).sort();
async function brokenLocalImages(page){
 return page.evaluate(()=>{
  const same=u=>{try{return new URL(u,location.href).origin===location.origin}catch{return false}};
  return [...document.images].filter(image=>same(image.currentSrc||image.src)).map(image=>({src:image.currentSrc||image.src,loaded:image.complete&&image.naturalWidth>0})).filter(image=>!image.loaded);
 });
}
test('image audit still identifies a genuinely broken local image',async({page})=>{
 await page.goto(base+'index.html',{waitUntil:'domcontentloaded'});
 const src='/__qa_intentionally_missing_image__.png';
 await page.evaluate(source=>{const image=document.createElement('img');image.alt='Negative test fixture';image.src=source;document.body.append(image);},src);
 await page.waitForFunction(source=>{const image=[...document.images].find(item=>item.getAttribute('src')===source);return image?.complete&&image.naturalWidth===0;},src);
 const failures=await brokenLocalImages(page);
 const finding=failures.find(image=>image.src.includes(src));
 expect(finding?.loaded).toBe(false);
});
test('TPL-05 verified gallery contains real project media',async({page})=>{
 test.setTimeout(120000);
 const index=JSON.parse(fs.readFileSync('data/new-development-media/index.json','utf8'));
 for(const {route} of index.projects.slice(0,19)){
  await page.goto(base+route,{waitUntil:'domcontentloaded'});
  const gallery=page.locator('[data-template-component="gallery"] [data-project-gallery]');
  await expect(gallery.locator('.pg-empty-state')).toHaveCount(0);
  await expect(gallery.locator('.pg-slide img').first()).toHaveAttribute('src',/^https:\/\/media\.molinagroup\.co\/developments\//);
 }
});
for(const width of [390,1440]) for(const route of routes) test('route audit '+width+' '+route,async({page},info)=>{
 test.setTimeout(30000);
 const errors=[],failed=[],bad=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('requestfailed',q=>{if(q.url().startsWith(base)&&q.failure()?.errorText!=='net::ERR_ABORTED')failed.push({url:q.url(),error:q.failure()?.errorText});});
 page.on('response',q=>{if(q.url().startsWith(base)&&q.status()>=400)bad.push({url:q.url(),status:q.status()});});
 await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await page.setViewportSize({width,height:900});
 const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});
 // Redirects are inspected at source and allowed to settle at their local destination.
 const source=fs.readFileSync(route,'utf8');
 const redirect=/http-equiv=["']?refresh/i.test(source);
 if(redirect)await page.waitForURL(u=>u.pathname!=='/'+route,{timeout:5000}).catch(()=>{});
 await page.evaluate(async()=>{await document.fonts.ready; const imgs=[...document.images];for(const im of imgs)if(im.loading==='lazy')im.loading='eager';await Promise.race([Promise.all(imgs.filter(i=>i.currentSrc.startsWith(location.origin)||i.src.startsWith(location.origin)).map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,3500))]);});
 const result=await page.evaluate(()=>{
 const same=u=>{try{return new URL(u,location.href).origin===location.origin}catch{return false}};
 return {url:location.href,title:document.title,h1:document.querySelectorAll('main h1').length,overflow:document.documentElement.scrollWidth-innerWidth,anchors:[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(same),external:[...new Set([...document.querySelectorAll('a[href],img[src],iframe[src],script[src],link[href]')].map(e=>e.href||e.src).filter(u=>/^https?:/.test(u)&&!same(u)))],placeholderSignals:(document.querySelector('main')?.innerText||'').match(/(?:placeholder|demo listing|sample catalog|not live inventory|future direction|design preview only)/gi)||[]};
 });
 result.images=await brokenLocalImages(page);
 const record={route,width,redirect,status:response?.status(),...result,errors,failed,bad};
 fs.mkdirSync('artifacts/qa/routes',{recursive:true});fs.writeFileSync('artifacts/qa/routes/'+width+'-'+route+'.json',JSON.stringify(record,null,2));
 await info.attach('route-audit',{body:JSON.stringify(record),contentType:'application/json'});
 expect.soft(response?.ok(),'HTTP').toBe(true);
 expect.soft(result.url.startsWith(base),'local destination').toBe(true);
 if(redirect)expect.soft(new URL(result.url).pathname,'redirect resolves').not.toBe('/'+route);
 expect.soft(result.overflow,'horizontal overflow').toBeLessThanOrEqual(2);
 expect.soft(result.h1,'main H1').toBe(1);
 expect.soft(errors,'JavaScript errors').toEqual([]);
 expect.soft(bad,'local HTTP errors').toEqual([]);
 expect.soft(failed,'local request errors').toEqual([]);
 expect.soft(result.images,'local broken images').toEqual([]);
});
