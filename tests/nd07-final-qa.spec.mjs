import fs from 'node:fs';
import {loadDevelopmentMedia} from '../scripts/templates/load-development-media.mjs';
const {bySlug:activeMedia}=loadDevelopmentMedia();
import {test,expect} from '@playwright/test';
const base='http://127.0.0.1:4173/';
const index=JSON.parse(fs.readFileSync('data/new-development-media/index.json','utf8'));
if(index.projects.length!==85||index.objects!==4660||index.status!=='R2_VERIFIED')throw Error('Unexpected media index');
const output='artifacts/qa/ND-07-FINAL-QA';
const mediaOrigin='https://media.molinagroup.co/';
async function setup(page,width){
 const errors=[],bad=[],failed=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push([r.status(),r.url()])});
 page.on('requestfailed',r=>{if(r.url().startsWith(base)&&!['net::ERR_ABORTED','NS_BINDING_ABORTED'].includes(r.failure()?.errorText))failed.push([r.url(),r.failure()?.errorText])});
 // No external analytics or maps; actual R2 media is allowed. No form submissions.
 await page.route('**/*',r=>r.request().url().startsWith(base)||r.request().url().startsWith(mediaOrigin)?r.continue():r.abort());
 await page.setViewportSize({width,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 return {errors,bad,failed};
}
async function loadImage(img,expected){
 await img.scrollIntoViewIfNeeded();
 await expect.poll(()=>img.evaluate(el=>el.complete&&el.naturalWidth>0),{timeout:15000,message:'Image failed to decode'}).toBe(true);
 if(expected)expect(await img.evaluate(el=>el.currentSrc)).toBe(expected);
}
async function gallery(root,count){
 await expect(root.locator('.pg-slide')).toHaveCount(count);
 await expect(root.locator('.pg-thumbs button')).toHaveCount(count);
 await expect(root.locator('.pg-controls')).toBeVisible();
 const slides=root.locator('.pg-slide');
 await loadImage(slides.first().locator('img'));
 const countLabel=root.locator('.pg-count');
 await expect(countLabel).toHaveText('01 / '+String(count).padStart(2,'0'));
 if(count>1){
  await root.locator('.pg-next').click();
  await expect(root.locator('.pg-thumbs button').nth(1)).toHaveAttribute('aria-pressed','true');
  await loadImage(slides.nth(1).locator('img'));
  await root.locator('.pg-prev').click();
  await expect(root.locator('.pg-thumbs button').first()).toHaveAttribute('aria-pressed','true');
 }else{
  await expect(root.locator('.pg-prev')).toBeHidden();
  await expect(root.locator('.pg-next')).toBeHidden();
 }
 await slides.first().click();
 const dialog=root.locator('dialog');
 await expect(dialog).toBeVisible();
 await loadImage(dialog.locator('img'),await slides.first().evaluate(a=>a.href));
 if(count>1){
  await dialog.locator('.pg-dialog-next').click();
  await loadImage(dialog.locator('img'),await slides.nth(1).evaluate(a=>a.href));
 }
 await pageClose(dialog);
}
async function pageClose(dialog){
 await dialog.locator('.pg-close').click();
 await expect(dialog).not.toBeVisible();
}
async function finish(page,logs){
 await expect(page.locator('main h1')).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'horizontal overflow').toBeLessThanOrEqual(2);
 expect(logs.errors,'page errors').toEqual([]);
 expect(logs.bad,'local HTTP failures').toEqual([]);
 expect(logs.failed,'local request failures').toEqual([]);
}
async function evidence(page,info,logs,extra){
 const dir=output+'/'+info.project.name.replace(/[^a-z0-9-]/gi,'-');
 fs.mkdirSync(dir,{recursive:true});
 const record={title:info.title,status:info.status,expectedStatus:info.expectedStatus,...extra,...logs};
 fs.writeFileSync(dir+'/'+info.title.replace(/[^a-z0-9-]/gi,'-')+'.json',JSON.stringify(record,null,2));
 if(info.status!==info.expectedStatus)await page.screenshot({path:dir+'/'+info.title.replace(/[^a-z0-9-]/gi,'-')+'.png',fullPage:false}).catch(()=>{});
}
for(const width of [1440,390]){
 for(const {slug,route} of index.projects)test('project '+width+' '+slug,async({page},info)=>{
  test.setTimeout(75000);
  const logs=await setup(page,width);
  const rows=activeMedia[slug];
  const by=role=>rows.filter(r=>(r.displayRole||r.role)===role);
  const hero=by('hero').find(r=>r.category===(width===390?'hero-mobile':'hero-desktop')||r.objectKey.includes(width===390?'-hero-mobile.':'-hero-desktop.'));
  const extra={slug,width,route,hero:hero?.publicUrl,gallery:by('gallery').length,floorplans:by('floorplans').length,brochures:by('brochures').length};
  try{
   expect(hero).toBeTruthy();
   const res=await page.goto(base+route,{waitUntil:'domcontentloaded'});
   expect(res?.ok()).toBe(true);
   await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/noindex/i);
   await loadImage(page.locator('main .project-info-hero picture img'),hero.publicUrl);
   // Preserve exactly one anchor target, hydrate the approved shared form in place.
   const heroCta=page.locator('main .project-info-hero a[href="#final-enquiry"]');
   await expect(heroCta).toHaveCount(1);
   await expect(page.locator('[id="final-enquiry"]')).toHaveCount(1);
   const enquiry=page.locator('main #final-enquiry[data-template-component="final-enquiry"]');
   await expect(enquiry).toHaveClass(/mol-lead-luxury/);
   await expect(enquiry).toHaveAttribute('data-component-state','preview-form');
   await expect(page.locator('main a[href="#final-enquiry"]')).toHaveCount(1);
   await expect(page.locator('main [data-mol-lead-form]')).toHaveCount(1);
   await expect(enquiry.locator('[data-lead-field="fullName"]')).toBeVisible();
   await expect(enquiry.locator('[data-lead-field="email"]')).toBeVisible();
   await expect(enquiry.locator('[data-lead-field="interest"]')).toBeVisible();
   await expect(enquiry.locator('[data-lead-field="budget"]')).toBeVisible();
   await expect(enquiry.locator('[data-lead-field="residence"]')).toBeVisible();
   await expect(enquiry.locator('.mol-lead-context')).toHaveText(await page.locator('main h1').innerText());
   await expect(enquiry.locator('.mol-lead-status')).toContainText('No information is collected or sent');
   await heroCta.click();
   await expect(page).toHaveURL(/#final-enquiry$/);
   await loadImage(enquiry.locator('.mol-lead-portrait'),'https://media.molinagroup.co/agents/katya-molina/katya-molina-portrait.d2b877ed10241791.jpg');
   if(slug==='palma-miami-beach'){
     const dir=output+'/lead-form-screenshots';
     fs.mkdirSync(dir,{recursive:true});
     await enquiry.screenshot({path:dir+'/'+info.project.name+'-palma-'+width+'.png',animations:'disabled'});
   }
   if(by('gallery').length)await gallery(page.locator('#gallery [data-project-gallery]'),by('gallery').length);
   else await expect(page.locator('#gallery')).toHaveCount(0);
   const plans=by('floorplans');
   if(plans.length){
    await expect(page.locator('#floorplans details')).toHaveCount(0);
    await gallery(page.locator('#floorplans [data-project-gallery]'),plans.length);
   }else await expect(page.locator('#floorplans')).toHaveCount(0);
   const brochures=by('brochures');
   if(brochures.length)expect(await page.locator('#brochures a').evaluateAll(a=>a.map(x=>x.href))).toEqual(brochures.map(x=>x.publicUrl));
   else await expect(page.locator('#brochures')).toHaveCount(0);
   await finish(page,logs);
  }finally{await evidence(page,info,logs,extra)}
 });
 for(const route of ['developments.html','developments-draft.html'])test('catalogue '+width+' '+route,async({page},info)=>{
  test.setTimeout(75000);const logs=await setup(page,width);
  const draft=route.includes('draft'),expected=draft?87:85,active=85;
  try{
   expect((await page.goto(base+route,{waitUntil:'domcontentloaded'}))?.ok()).toBe(true);
   const cards=page.locator('article.card');
   await expect(cards).toHaveCount(expected);
   await expect(cards.locator('img[data-project-reference-image]')).toHaveCount(active);
   await loadImage(cards.locator('img[data-project-reference-image]').first());
   const results=await page.evaluate(()=>{
    const form=document.querySelector('form.filters'),select=form.elements.kind,search=form.elements.search,cards=[...document.querySelectorAll('article.card[data-kind]')];
    const failures=[];const update=()=>form.dispatchEvent(new Event('input',{bubbles:true}));
    for(const o of select.options){select.value=o.value;update();const expected=cards.filter(c=>!o.value||c.dataset.kind===o.value);const visible=cards.filter(c=>!c.hidden);if(visible.length!==expected.length||!expected.every(c=>visible.includes(c)))failures.push(o.value)}
    select.value='';search.value='__nd07_nonexistent_project__';update();const none=cards.every(c=>c.hidden);
    search.value='';update();return {failures,none,restored:cards.filter(c=>!c.hidden).length};
   });
   expect(results).toEqual({failures:[],none:true,restored:expected});
   if(draft)await expect(cards.filter({hasText:'Claridge'}).locator('a')).toHaveCount(0);
   await finish(page,logs);
  }finally{await evidence(page,info,logs,{route,width,expected})}
 });
 test('historical '+width,async({page},info)=>{
  const logs=await setup(page,width);const route='development-viceroy-residences.html';
  try{expect((await page.goto(base+route,{waitUntil:'domcontentloaded'}))?.ok()).toBe(true);
   await expect(page.locator('main')).toHaveAttribute('data-project-status','historical-concept');
   await expect(page.locator('main [src*="/developments/viceroy-residences/"]')).toHaveCount(0);
   await finish(page,logs);
  }finally{await evidence(page,info,logs,{route,width})}
 });
}

for(const width of [1440,390])test('palma direct enquiry '+width,async({page},info)=>{
 const logs=await setup(page,width);
 await page.goto(base+'development-palma-miami-beach.html#final-enquiry',{waitUntil:'domcontentloaded'});
 const enquiry=page.locator('#final-enquiry');
 await expect(enquiry).toHaveCount(1);
 await expect(enquiry).toHaveClass(/mol-lead-luxury/);
 await expect.poll(()=>enquiry.evaluate(el=>{const b=el.getBoundingClientRect();return b.top<innerHeight&&b.bottom>0})).toBe(true);
 const form=enquiry.locator('form[data-mol-lead-form]');
 await expect(form.locator('button[type="submit"]')).toBeEnabled();
 // Synthetic preview submission must not cause any POST, navigation or storage.
 const posts=[];page.on('request',r=>{if(r.method()!=='GET'&&r.method()!=='HEAD')posts.push(r.url())});
 const storage=await page.evaluate(()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]));
 await form.locator('[data-lead-field="fullName"]').fill('QA Preview');
 await form.locator('[data-lead-field="email"]').fill('qa@example.invalid');
 await form.locator('[data-lead-field="interest"]').selectOption('Pricing and availability');
 await form.locator('input[type="checkbox"]').check();
 await form.locator('button[type="submit"]').click();
 await expect(form.locator('.mol-lead-status')).toHaveText('Preview complete. No information was collected or sent.');
 await expect(page).toHaveURL(/#final-enquiry$/);
 expect(posts).toEqual([]);
 expect(await page.evaluate(()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]))).toBe(storage);
 await finish(page,logs);
});
