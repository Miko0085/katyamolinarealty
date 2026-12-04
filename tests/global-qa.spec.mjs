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
