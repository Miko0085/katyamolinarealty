import {test,expect} from '@playwright/test';
const base='http://127.0.0.1:4173/';
for(const width of [390,768,1440,1920])for(const route of ['index.html','real-estate.html','developments.html','property-details.html','development-viceroy-residences.html','yachting.html','yachts-for-sale.html','yacht-charter.html','yacht-details.html','yacht-charter-details.html','blog.html','articles.html','videos.html','partnerships.html','contact.html'])test(route+' '+width,async({page})=>{await page.setViewportSize({width,height:900});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+route,{waitUntil:'domcontentloaded'});await expect(page.locator('.mol-language')).toHaveCount(1);await expect(page.locator('main h1')).toHaveCount(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2);expect(errors).toEqual([]);});
test('property combined filters',async({page})=>{await page.goto(base+'real-estate.html');await page.locator('[name=kind]').selectOption('Rent');await page.locator('[name=propertyType]').selectOption('Commercial');await expect(page.locator('[data-property-type]:visible')).toHaveCount(1);await expect(page.locator('[data-property-type]:visible')).toContainText('Executive office concept');});
for(const route of ['yachts-for-sale.html','yacht-charter.html'])test(route+' search/reset',async({page})=>{await page.goto(base+route);await page.locator('[data-yacht-search]').fill('no-match-qa');await expect(page.locator('.idx-card:visible')).toHaveCount(0);await page.locator('[data-yacht-reset]').click();await expect(page.locator('.idx-card:visible')).toHaveCount(1);});
for(const route of ['yacht-details.html','yacht-charter-details.html'])test(route+' compact form and inquiry',async({page})=>{await page.goto(base+route);await expect(page.locator('[data-mol-lead-form] [data-lead-field]')).toHaveCount(4);await page.locator('[data-yv-availability]').click();await expect(page.locator('[data-lead-field=message]')).not.toHaveValue('');const f=page.locator('[data-mol-lead-form]');await f.locator('[data-lead-field=fullName]').fill('QA Test');await f.locator('[data-lead-field=email]').fill('qa@example.invalid');await f.locator('input[type=checkbox]').check();await f.locator('button[type=submit]').click();await expect(f.locator('.mol-lead-status')).toContainText('No information was collected or sent');});
for(const lang of ['es','ru'])test('language '+lang,async({page})=>{await page.goto(base+'real-estate.html?lang='+lang);await expect(page.locator('html')).toHaveAttribute('lang',lang==='es'?'es-419':'ru');await expect(page.locator('.mol-language-notice')).toBeVisible();await page.locator('[name=kind]').selectOption('Rent');await page.locator('[name=propertyType]').selectOption('Commercial');await expect(page.locator('[data-property-type]:visible')).toHaveCount(1);});

/* FILTER-001: assert actual geometry, not only lack of page overflow. */
for(const route of ["real-estate.html","developments.html","buy.html","rent.html","yachts-for-sale.html","yacht-charter.html","blog.html","articles.html","videos.html"])for(const width of [390,760,1440])test('filter geometry '+route+' '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto(base+route,{waitUntil:'domcontentloaded'});
  const panel=page.locator('main form.filters,main .idx-controls,main .journal-tools').first();
  await expect(panel).toBeVisible();
  const geometry=await panel.evaluate(el=>{
    const rect=el.getBoundingClientRect(),cs=getComputedStyle(el);
    const inner=rect.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-parseFloat(cs.borderLeftWidth)-parseFloat(cs.borderRightWidth);
    const children=el.matches('.idx-controls')?[...el.querySelectorAll('.idx-row > input,.idx-row > button,.idx-row > label,.idx-row > details')]:[...el.querySelectorAll(':scope > label,:scope > button,:scope > div > button')];
    const visible=children.filter(x=>x.getClientRects().length);
    return {inner,items:visible.map(x=>{const r=x.getBoundingClientRect();return {width:r.width,height:r.height,top:r.top,bottom:r.bottom,button:x.matches('button'),text:x.textContent.trim()}})};
  });
  expect(geometry.items.length).toBeGreaterThan(0);
  if(width<=760){
    for(const item of geometry.items)expect(Math.abs(item.width-geometry.inner),item.text).toBeLessThanOrEqual(3);
    for(let i=1;i<geometry.items.length;i++)expect(geometry.items[i].top).toBeGreaterThanOrEqual(geometry.items[i-1].bottom-1);
  }else{
    for(const item of geometry.items.filter(x=>x.button&&/^Search/.test(x.text)))expect(item.width/item.height).toBeGreaterThanOrEqual(1.7);
  }
});

for(const route of ['contact.html','development-details.html','development-urban.html'])test('static and rendered H1 '+route,async({page,request})=>{const response=await request.get(base+route);expect((await response.text()).match(/<h1\b/gi)?.length).toBe(1);await page.goto(base+route,{waitUntil:'domcontentloaded'});await expect(page.locator('main h1')).toHaveCount(1);});
for(const width of [390,1440])test('navigation and yacht routes '+width,async({page})=>{await page.setViewportSize({width,height:900});await page.goto(base+'index.html');const group=page.locator('.nav-group').filter({has:page.locator('#drop-2')});if(width===390){await page.locator('.menu').click();await group.locator('button.drop-toggle').click();}else{await group.locator('.desktop-hub-link').hover();}await expect(group.locator('#drop-2')).toBeVisible();await expect(group.locator('#drop-2 a[href="yachts-for-sale.html"]')).toBeVisible();await expect(group.locator('#drop-2 a[href="yacht-charter.html"]')).toBeVisible();await expect(page.locator('#nav a[href="aviation.html"]')).toHaveCount(0);await group.locator('#drop-2 a[href="yachts-for-sale.html"]').click();await expect(page).toHaveURL(/yachts-for-sale\.html/);});

/* HOME-H-DS: actual computed design-system values and geometry. */
for(const route of ['index.html','preview-home-h.html'])for(const [width,height] of [[320,568],[390,844],[768,1024],[1440,900],[1920,1080]])test('Home H design tokens '+route+' '+width,async({page},testInfo)=>{
 await page.setViewportSize({width,height});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+route,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);
 const result=await page.evaluate(()=>{
 const root=document.querySelector('main.hs-h'),hero=root.querySelector('.hs-hero'),copy=hero.querySelector('.hs-copy'),grid=root.querySelector('.hp-grid');
 const metrics=(el)=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return {size:parseFloat(s.fontSize),weight:s.fontWeight,leading:parseFloat(s.lineHeight),family:s.fontFamily,align:s.textAlign,radius:parseFloat(s.borderRadius),x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom}};
 const pairs=[['h1','h1',''],['.hs-copy p','p','mol-type-body-l'],['#directions h2','h2',''],['.hp-tile h3','h3','mol-type-subhead2'],['.hp-tile p','p','mol-type-body-m'],['.hh-business-grid h3','h3','mol-type-subhead'],['.hh-form-only h2','h2','']];
 const roles=pairs.map(([selector,tag,cls])=>{const el=root.querySelector(selector),ref=document.createElement(tag);ref.className=cls;ref.style.cssText='position:absolute;visibility:hidden';ref.textContent='Reference';root.append(ref);const a=metrics(el),b=metrics(ref);ref.remove();return {selector,actual:a,expected:b}});
 return {roles,hero:metrics(hero),heroMinHeight:parseFloat(getComputedStyle(hero).minHeight),heroOverlay:getComputedStyle(hero,'::after').backgroundImage,heroPadding:parseFloat(getComputedStyle(hero).paddingTop)+parseFloat(getComputedStyle(hero).paddingBottom),copy:metrics(copy),items:[...copy.children].map(metrics),gridColumns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,gridGap:getComputedStyle(grid).columnGap,card:metrics(grid.querySelector('.hp-tile')),field:metrics(root.querySelector('.mol-lead-form input')),button:metrics(root.querySelector('.mol-lead-submit')),pageWidth:document.documentElement.scrollWidth,viewport:innerWidth,viewportHeight:innerHeight,outfit:document.fonts.check('16px Outfit'),advisors:root.querySelectorAll('.mol-lead-advisor').length};
 });
 await testInfo.attach('computed-design-system.json',{body:JSON.stringify(result,null,2),contentType:'application/json'});
 for(const {selector,actual,expected} of result.roles){expect(actual.size,selector).toBeCloseTo(expected.size,1);expect(actual.weight,selector).toBe(expected.weight);expect(actual.leading,selector).toBeCloseTo(expected.leading,1);expect(actual.family,selector).toBe(expected.family);}
 expect(result.hero.h).toBeGreaterThanOrEqual(result.heroMinHeight-2);expect(result.copy.y).toBeGreaterThanOrEqual(result.hero.y);expect(result.copy.bottom).toBeLessThanOrEqual(result.hero.bottom+2);expect(Math.abs(result.hero.x)).toBeLessThanOrEqual(2);expect(Math.abs(result.hero.w-width)).toBeLessThanOrEqual(2);expect(result.copy.align).toBe('center');
 for(let i=1;i<result.items.length;i++)expect(result.items[i].y-result.items[i-1].bottom).toBeGreaterThanOrEqual(23);
 expect(result.gridColumns).toBe(width<=760?2:3);expect(result.card.radius).toBe(8);expect(result.field.radius).toBe(8);expect(result.button.radius).toBeGreaterThanOrEqual(100);expect(result.pageWidth).toBeLessThanOrEqual(width+2);expect(result.advisors).toBe(0);expect(result.outfit).toBe(true);expect(errors).toEqual([]);
 await page.screenshot({path:testInfo.outputPath('home-h.png'),fullPage:true});
 // HOME-H-039: compare shared hero geometry and overlay to the approved detail reference.
 await page.goto(base+'development-viceroy-residences.html',{waitUntil:'domcontentloaded'});
 await page.evaluate(()=>document.fonts.ready);
 const reference=await page.locator('main > .photo-hero').evaluate(el=>({minHeight:parseFloat(getComputedStyle(el).minHeight),height:el.getBoundingClientRect().height,overlay:getComputedStyle(el,'::after').backgroundImage}));
 expect(result.heroMinHeight).toBeCloseTo(reference.minHeight,0);
 expect(result.heroOverlay).toBe(reference.overlay);
 // Preserve readable service links at short viewports instead of clipping the hero.
 if(result.copy.h+result.heroPadding<=reference.minHeight+1&&Math.abs(reference.height-reference.minHeight)<=2)expect(Math.abs(result.hero.h-reference.height)).toBeLessThanOrEqual(2);
 else expect(result.hero.h).toBeGreaterThanOrEqual(reference.minHeight-2);
});

/* HOME-H-038: real cover assets and responsive art direction. */
for(const route of ['index.html','preview-home-h.html'])for(const [width,height,file] of [[390,844,'home-h-mobile-day.webp'],[768,1024,'home-h-mobile-day.webp'],[1440,900,'home-h-desktop-day.webp']])test('Home H cover '+route+' '+width,async({page})=>{await page.setViewportSize({width,height});await page.goto(base+route);const img=page.locator('[data-cover]');await expect(img).toBeVisible();await expect.poll(()=>img.evaluate(el=>({loaded:el.complete&&el.naturalWidth>0,file:el.currentSrc.split('/').pop()}))).toEqual({loaded:true,file});await expect(page.locator('.hs-copy h1')).toBeVisible();});

/* HOME-FINALIZATION-001: published root, link integrity and demo form safety. */
test('canonical Home H routes and assets',async({page,request})=>{
 await page.goto(base,{waitUntil:'domcontentloaded'});
 await expect(page.locator('main.hs-h h1')).toHaveText('Your Partner in Luxury & Business.');
 await expect(page.locator('.hs-copy .btn')).toHaveText('Explore our services');
 await expect(page.locator('.hh-review,[data-cover-file],script[src*="home-h-cover"]')).toHaveCount(0);
 await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/noindex/);
 const links=await page.locator('a[href],img[src],script[src],link[rel=stylesheet],source[srcset]').evaluateAll(els=>[...new Set(els.flatMap(e=>e.tagName==='SOURCE'?e.getAttribute('srcset').split(',').map(s=>s.trim().split(/\s+/)[0]):[e.getAttribute('href')||e.getAttribute('src')]).filter(Boolean))]);
 for(const raw of links){const url=new URL(raw,base);if(url.origin!==new URL(base).origin)continue;const hash=url.hash;url.hash='';const response=await request.get(url.href);expect(response.ok(),raw).toBe(true);if(hash){const body=await response.text();expect(body,raw).toMatch(new RegExp('id=["\\\']'+hash.slice(1)+'["\\\']'));}}
 await page.locator('.hs-copy .btn').click();await expect(page).toHaveURL(/#directions$/);
 for(const id of ['home','contact','quick-inquiry','final-enquiry'])await expect(page.locator('#'+id)).toHaveCount(1);
 const form=page.locator('[data-home-preview-form]');
 await form.locator('input[autocomplete=name]').fill('QA Test');
 await form.locator('input[type=email]').fill('qa@example.invalid');
 await form.locator('select').selectOption({label:'Real Estate'});
 await form.locator('input[type=checkbox]').check();
 await form.locator('button[type=submit]').click();
 await expect(form.locator('[role=status]')).toContainText('No information was collected or sent');
});
const homeLanguagePilots={
 es:{route:'es/index.html',htmlLang:'es-419',heading:'Su aliado en lujo y negocios.'},
 ru:{route:'ru/index.html',htmlLang:'ru-RU',heading:'Ваш партнёр в сфере роскоши и бизнеса.'},
};
for(const [lang,pilot] of Object.entries(homeLanguagePilots)){
 test('canonical Home H static localization '+lang,async({page})=>{
  await page.goto(base+pilot.route,{waitUntil:'domcontentloaded'});
  await expect(page).toHaveURL(base+pilot.route);
  await expect(page.locator('html')).toHaveAttribute('lang',pilot.htmlLang);
  await expect(page.locator('.mol-language-notice')).toHaveCount(0);
  await expect(page.locator('main.hs-h > .hs-hero')).toBeVisible();
  await expect(page.locator('main.hs-h h1')).toHaveText(pilot.heading);
 });
 test('legacy Home H language query routes to static '+lang,async({page})=>{
  await page.goto(base+'?lang='+lang,{waitUntil:'domcontentloaded'});
  await expect(page).toHaveURL(base+pilot.route);
  await expect(page.locator('html')).toHaveAttribute('lang',pilot.htmlLang);
  await expect(page.locator('main.hs-h h1')).toHaveText(pilot.heading);
 });
}

/* FULL-ROUTE-REMEDIATION-001 — shared inquiry section replaces legacy inline Quick Inquiry. */
for(const route of ['academy.html','buy.html','development-888-brickell.html','sell.html'])test('shared inquiry section '+route,async({page})=>{
 await page.goto(base+route,{waitUntil:'domcontentloaded'});
  const section=page.locator('main .mol-lead-section');
  await expect(section).toHaveCount(1);
  await expect(section.locator('[data-mol-lead-form]')).toBeVisible();
  await expect(section.locator('.mol-lead-status')).toContainText('No information is collected or sent');
  await expect(section).not.toHaveAttribute('style',/background/i);
});
test('Viceroy gallery initializes and opens first image',async({page})=>{
 await page.route('https://cdn.lofty.com/**',route=>route.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="gray"/></svg>'}));
 await page.goto(base+'development-viceroy-residences.html',{waitUntil:'domcontentloaded'});
 const gallery=page.locator('[data-project-gallery]');const first=gallery.locator('.pg-slide').first();const dialog=gallery.locator('.pg-dialog');const image=dialog.locator('img');
 await expect(image).toHaveAttribute('src',await first.getAttribute('href'));
 await first.click();await expect(dialog).toBeVisible();await expect.poll(()=>image.evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
 await dialog.locator('.pg-dialog-next').click();await expect(image).toHaveAttribute('src',await gallery.locator('.pg-slide').nth(1).getAttribute('href'));
 await dialog.locator('.pg-close').click();await expect(dialog).not.toBeVisible();
});

/* NAV-ACADEMY-001: Academy remains directly accessible but is not advertised. */
for(const route of ['index.html','about.html','development-viceroy-residences.html','videos.html','academy.html'])test('Academy hidden from navigation '+route,async({page})=>{
 await page.goto(base+route,{waitUntil:'domcontentloaded'});
 await expect(page.locator('header a[href="academy.html"],footer a[href="academy.html"]')).toHaveCount(0);
 if(route==='academy.html'){await expect(page.locator('main h1')).toHaveText('Academy');await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/noindex/);}
 else await expect(page.locator('a[href="academy.html"],a[href^="academy.html#"]')).toHaveCount(0);
});

/* SERVICE-CONSOLIDATION-001: canonical sections and retained legacy redirects. */
const serviceSections={'investments.html':['land','off-market','joint-ventures'],'partnerships.html':['developer-representation','development-marketing','sales-team-management','realtor-collaborations','luxury-brand-partnerships','content','media-kit'],'private-client.html':['consultations','curated']};
for(const [route,ids] of Object.entries(serviceSections))for(const width of [390,1440])test('Consolidated services '+route+' '+width,async({page})=>{await page.setViewportSize({width,height:900});await page.goto(base+route,{waitUntil:'domcontentloaded'});await expect(page.locator('main > .photo-hero')).toBeVisible();for(const id of ids)await expect(page.locator('main #'+id)).toBeVisible();await expect(page.locator('main h1')).toHaveCount(1);await expect(page.locator('main .mol-lead-section')).toHaveCount(1);await expect(page.locator('main .demo-label,main .hub-links,main .quick-inquiry')).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2);await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/noindex/);if(route==='partnerships.html'){await page.locator('[data-service-interest="Media Kit"]').click();await expect(page.locator('[data-lead-field=interest]')).toHaveValue('Media Kit');}});
for(const [old,id] of Object.entries({"developer-representation.html":"developer-representation","development-marketing.html":"development-marketing","sales-team-management.html":"sales-team-management","realtor-collaborations.html":"realtor-collaborations","luxury-brand-partnerships.html":"luxury-brand-partnerships"}))test('Retired service redirect '+old,async({page})=>{await page.goto(base+old);await expect(page).toHaveURL(base+'partnerships.html#'+id);await expect(page.locator('#'+id)).toBeVisible();});
