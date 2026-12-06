import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { once } from 'node:events';
import server from './static-server.mjs';

const manifest = JSON.parse(fs.readFileSync('data/new-development-projects.json', 'utf8'));
const factsModel = JSON.parse(fs.readFileSync('data/new-development-project-facts.json', 'utf8'));
const factsByRoute = new Map(factsModel.records.map((record) => [record.route, record]));
const implementation = JSON.parse(fs.readFileSync('artifacts/qa/IMPLEMENTATION-COMPLETION/TPL-05-IMPLEMENTATION-RESULTS.json', 'utf8'));
const expectedByRoute = new Map(implementation.results.map((result) => [result.route, result]));
const referenceRoute = 'development-viceroy-residences.html';
const routes = [...manifest.records.map((record) => record.route), referenceRoute];
const baseOut = 'artifacts/qa/IMPLEMENTATION-COMPLETION';
const shotDir = path.join(baseOut, 'tpl05-implementation-screenshots');
fs.mkdirSync(shotDir, { recursive: true });
if (!server.listening) await once(server, 'listening');
const address = server.address();
if (!address || typeof address === 'string') throw new Error('Local static server did not bind a loopback HTTP port.');
const origin = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ headless: true });
const results = [];
let syntheticMediaGallery = null;
const expectedRank = new Map([
  ['overview', 0], ['information', 1], ['gallery', 2], ['features', 3], ['amenities', 4],
  ['team', 5], ['location', 6], ['similar-projects', 7],
]);

try {
  const fixturePage = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const fixtureErrors = [];
  fixturePage.on('pageerror', (error) => fixtureErrors.push(error.message));
  await fixturePage.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (url.hostname === 'cdn.lofty.com') {
      return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="9" viewBox="0 0 16 9"><rect width="16" height="9" fill="#383838"/></svg>' });
    }
    return route.abort();
  });
  await fixturePage.goto(`${origin}/${referenceRoute}`, { waitUntil: 'domcontentloaded' });
  await fixturePage.locator('#gallery').scrollIntoViewIfNeeded();
  await fixturePage.waitForFunction(() => [...document.querySelectorAll('#gallery .pg-slide img')].length === 3 && [...document.querySelectorAll('#gallery .pg-slide img')].every((image) => image.complete && image.naturalWidth > 0), null, { timeout: 5000 }).catch(() => {});
  const fixtureSlider = fixturePage.locator('[data-project-gallery]');
  const fixtureBefore = await fixtureSlider.locator('.pg-count').innerText();
  await fixtureSlider.locator('.pg-next').click();
  await fixturePage.waitForFunction((previous) => document.querySelector('[data-project-gallery] .pg-count')?.textContent !== previous, fixtureBefore, { timeout: 2500 }).catch(() => {});
  const fixtureAfter = await fixtureSlider.locator('.pg-count').innerText();
  syntheticMediaGallery = { status: fixtureErrors.length === 0 && fixtureBefore !== fixtureAfter ? 'MOCK_INTEGRATION_PASS' : 'FAIL', source: 'same Viceroy route and slider DOM; synthetic local SVG responses only for interaction test', imageFixtureCount: await fixturePage.locator('#gallery .pg-slide img').count(), before: fixtureBefore, after: fixtureAfter, pageErrors: fixtureErrors };
  await fixturePage.close();

  for (const routeName of routes) {
    const isReference = routeName === referenceRoute;
    const record = manifest.records.find((item) => item.route === routeName);
    const item = { route: routeName, reference: isReference, status: 'PASS', captures: [], errors: [], functional: {} };

    for (const width of [1920, 390]) {
      const page = await browser.newPage({ viewport: { width, height: width < 500 ? 844 : 1080 }, deviceScaleFactor: 1 });
      const localErrors = [];
      const posts = [];
      page.on('pageerror', (error) => localErrors.push(`pageerror:${error.message}`));
      page.on('request', (request) => { if (request.method() !== 'GET' && request.method() !== 'HEAD') posts.push(`${request.method()} ${request.url()}`); });
      page.on('response', (response) => {
        const url = response.url();
        if (url.startsWith(origin) && /\.(?:css|js)(?:\?|$)/i.test(url) && response.status() >= 400) localErrors.push(`asset:${response.status()}:${url}`);
      });
      await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (request) => request.abort());
      const response = await page.goto(`${origin}/${routeName}`, { waitUntil: 'domcontentloaded' });
      await page.locator('#final-enquiry form[data-mol-lead-form]').waitFor({ state: 'attached', timeout: 10000 });
      if (isReference) {
        await page.waitForFunction(() => document.querySelector('.project-info-hero > img')?.complete === true, null, { timeout: 4000 }).catch(() => {});
        await page.locator('#gallery').scrollIntoViewIfNeeded();
        await page.waitForFunction(() => [...document.querySelectorAll('#gallery .pg-slide img')].every((image) => image.complete), null, { timeout: 4000 }).catch(() => {});
      }
      await page.evaluate(() => document.fonts?.ready);

      const audit = await page.evaluate(({ reference, expectedComponents }) => {
        const main = document.querySelector('main.project-information');
        const hero = main?.querySelector('.project-info-hero');
        const image = hero?.querySelector(':scope > img');
        const placeholder = hero?.querySelector('.project-hero-placeholder');
        const sections = [...main.querySelectorAll(':scope > .project-info-section')];
        const info = main.querySelector('#information') || main.querySelector('#overview');
        const rect = (element) => {
          if (!element) return null;
          const value = element.getBoundingClientRect();
          return { x: value.x + scrollX, y: value.y + scrollY, width: value.width, height: value.height };
        };
        const signature = (element) => {
          const value = (element?.innerHTML || '').replace(/\s+aria-current="page"/g, '').replace(/\s+/g, ' ').trim();
          let hash = 2166136261;
          for (let index = 0; index < value.length; index++) hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
          return (hash >>> 0).toString(16).padStart(8, '0');
        };
        return {
          title: main?.querySelector('h1')?.textContent.trim(),
          templateId: main?.dataset.templateId,
          templateVersion: main?.dataset.templateVersion,
          hero: Boolean(hero),
          heroImage: Boolean(image),
          heroImageLoaded: image ? image.complete && image.naturalWidth > 0 : false,
          heroImageHidden: image?.hidden ?? false,
          heroMediaState: hero?.dataset.mediaState || null,
          neutralPlaceholder: Boolean(placeholder),
          sections: sections.map((section) => ({ id: section.id, component: section.dataset.templateComponent || null, state: section.dataset.componentState || null })),
          componentOrder: sections.map((section) => section.id),
          components: [hero?.dataset.templateComponent, ...sections.map((section) => section.dataset.templateComponent).filter(Boolean)],
          form: Boolean(document.querySelector('#final-enquiry form[data-mol-lead-form].mol-lead-form')),
          formStatus: document.querySelector('#final-enquiry .mol-lead-status')?.textContent.trim(),
          header: Boolean(document.querySelector('.site-header header nav#nav')),
          footer: Boolean(document.querySelector('footer.mol-footer')),
          headerSignature: signature(document.querySelector('.site-header header')),
          footerSignature: signature(document.querySelector('footer.mol-footer')),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          noQuickJumpBar: !main?.querySelector('.project-section-nav, .dev-section-nav, .quick-project-facts'),
          noVideoReview: !main?.querySelector('[data-video-review], .video-review'),
          noOpenMaps: !main?.querySelector('a[href*="maps.google"], a[href*="maps.apple"]'),
          gallery: Boolean(main?.querySelector('[data-project-gallery]')),
          galleryHidden: main?.querySelector('[data-project-gallery]')?.hidden ?? false,
          galleryFallback: Boolean(main?.querySelector('.project-info-gallery-unavailable')),
          heroRect: rect(hero),
          infoRect: rect(info),
          reference,
        };
      }, { reference: isReference, expectedComponents: expectedByRoute.get(routeName)?.components || [] });

      if (response?.status() !== 200) item.errors.push(`HTTP ${response?.status()}`);
      const expectedTemplateVersion = isReference ? '1' : '2';
      if (!audit.templateId || audit.templateId !== 'TPL-05-VICEROY-INFORMATION' || audit.templateVersion !== expectedTemplateVersion) item.errors.push('common Viceroy template contract missing');
      if (!audit.hero || !audit.form || !audit.header || !audit.footer) item.errors.push('shared page shell or Luxury Portrait form missing');
      if (!audit.noQuickJumpBar || !audit.noVideoReview || !audit.noOpenMaps) item.errors.push('prohibited page feature present');
      if (!isReference && !audit.neutralPlaceholder) item.errors.push('missing-photo hero has no neutral placeholder');
      if (isReference) {
        const fallbackPassed = audit.heroImage && audit.heroImageHidden && audit.heroMediaState === 'neutral-placeholder' && audit.galleryHidden && audit.galleryFallback;
        item.functional.referenceMediaFallback = { status: fallbackPassed ? 'PASS' : 'FAIL', heroState: audit.heroMediaState, galleryHidden: audit.galleryHidden, galleryFallback: audit.galleryFallback };
        if (!fallbackPassed) item.errors.push('Viceroy unavailable-media fallback failed');
      }
      if (!isReference && JSON.stringify(audit.components) !== JSON.stringify(expectedByRoute.get(routeName)?.components || [])) item.errors.push('rendered component set differs from the reproducible source manifest');
      if (audit.overflow !== 0) item.errors.push(`horizontal overflow ${audit.overflow}px`);
      const ranks = audit.componentOrder.map((id) => expectedRank.get(id)).filter((rank) => rank !== undefined);
      if (ranks.some((rank, index) => index > 0 && rank < ranks[index - 1])) item.errors.push('section order diverges from Viceroy Information template');
      if (!isReference && record?.panels.length) {
        const listAudit = await page.evaluate(({ panels, structuredFacts }) => {
          const normalize = (value) => value.replace(/\s+/g, ' ').trim();
          const mainText = normalize(document.querySelector('main.project-information')?.innerText || '');
          const template = document.createElement('template');
          const exactItems = [];
          const structuredItems = [];
          const withheldItems = [];
          for (const panel of panels) {
            template.innerHTML = panel.html;
            for (const li of template.content.querySelectorAll('li')) {
              const text = normalize(li.innerText || li.textContent || '');
              if (!text) continue;
              if (/project facts/i.test(panel.heading)) {
                const mapped = structuredFacts.some((fact) => normalize(fact.sourceText || '') === text);
                structuredItems.push({ heading: panel.heading, text, mapped });
              } else if (/photography|documents|gallery/i.test(panel.heading)) {
                withheldItems.push({ heading: panel.heading, text, intentionallyNotRendered: true });
              } else {
                exactItems.push({ heading: panel.heading, text, preserved: mainText.includes(text) });
              }
            }
          }
          const missing = [...exactItems.filter((entry) => !entry.preserved), ...structuredItems.filter((entry) => !entry.mapped)];
          return { total: exactItems.length + structuredItems.length + withheldItems.length, exactPreserved: exactItems.filter((entry) => entry.preserved).length, structured: structuredItems.length, intentionallyWithheld: withheldItems.length, missing };
        }, { panels: record.panels, structuredFacts: factsByRoute.get(routeName)?.facts || [] });
        item.functional.sourceLists = listAudit;
        if (listAudit.missing.length) item.errors.push(`unmapped source content: ${listAudit.missing.map((x) => x.text).join('; ')}`);
      }

      if (width > 500) {
        const toggle = page.locator('.nav-group .desktop-hub-link').nth(1);
        await toggle.hover();
        const routeLink = page.locator(`#drop-1 a[href="${routeName}"]`);
        await routeLink.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
        const navPassed = await page.locator('#drop-1').isVisible() && await routeLink.isVisible();
        item.functional.desktopProjectNavigation = navPassed;
        if (!navPassed) item.errors.push('desktop project navigation did not expose the current route');
        await page.keyboard.press('Escape');
      }

      if (width < 500) {
        const menu = page.locator('.site-header .menu');
        await menu.click();
        if (!(await page.locator('#nav.open').count())) item.errors.push('mobile navigation did not open');
        const toggle = page.locator('.nav-group .drop-toggle').nth(1);
        await toggle.click();
        const expanded = await toggle.getAttribute('aria-expanded');
        const dropdownVisible = await page.locator('#drop-1').isVisible();
        const routeLink = page.locator(`#drop-1 a[href="${routeName}"]`);
        const routeVisible = await routeLink.isVisible();
        item.functional.mobileNavigation = { menuOpen: Boolean(await page.locator('#nav.open').count()), dropdownExpanded: expanded === 'true', dropdownVisible };
        item.functional.mobileNavigation.routeVisible = routeVisible;
        if (expanded !== 'true' || !dropdownVisible || !routeVisible) item.errors.push('mobile project navigation dropdown or current route failed');
        await page.keyboard.press('Escape');
        await menu.click();

        const form = page.locator('#final-enquiry form[data-mol-lead-form]');
        await form.locator('[data-lead-field="fullName"]').fill('Synthetic TPL QA');
        await form.locator('[data-lead-field="email"]').fill('tpl-qa@example.invalid');
        const interest = form.locator('[data-lead-field="interest"]');
        if (await interest.count()) await interest.selectOption({ index: 1 });
        await form.locator('input[type="checkbox"]').check();
        await form.locator('button[type="submit"]').click();
        const status = await form.locator('.mol-lead-status').innerText();
        item.functional.form = { status, noSend: /No information was collected and sent|No information was collected or sent|No information is collected or sent|Preview complete/i.test(status), requestMethods: posts };
        if (!item.functional.form.noSend || posts.length) item.errors.push('lead form failed safe local-only behavior');
      }

      const shot = path.join(shotDir, `${path.basename(routeName, '.html')}-${width}.png`);
      await page.screenshot({ path: shot, fullPage: true, animations: 'disabled' });
      item.captures.push({ width, http: response?.status(), screenshot: path.basename(shot), ...audit });
      item.errors.push(...localErrors);
      await page.close();
    }
    if (item.errors.length) item.status = 'FAIL';
    results.push(item);
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

const sharedShell = [1920, 390].map((width) => {
  const captures = results.map((item) => item.captures.find((capture) => capture.width === width));
  return {
    width,
    headerSignatures: [...new Set(captures.map((capture) => capture?.headerSignature))],
    footerSignatures: [...new Set(captures.map((capture) => capture?.footerSignature))],
  };
});
for (const check of sharedShell) {
  if (check.headerSignatures.length !== 1 || check.footerSignatures.length !== 1) {
    for (const item of results) {
      item.errors.push(`shared header/footer DOM differs at ${check.width}px`);
      item.status = 'FAIL';
    }
  }
}
const failures = results.filter((item) => item.status !== 'PASS');
const report = {
  task: 'TPL-05-IMPLEMENTATION',
  status: failures.length ? 'FAIL' : 'TECHNICAL_PASS_HUMAN_VISUAL_REVIEW_PENDING',
  environment: 'local loopback HTTP server; Chromium; external network blocked; synthetic form data only',
  routes: routes.length,
  viewports: [1920, 390],
  captures: results.reduce((count, item) => count + item.captures.length, 0),
  failures: failures.length,
  syntheticMediaGallery,
  sharedShell,
  results,
};
fs.writeFileSync(`${baseOut}/tpl05-implementation-browser-qa.json`, `${JSON.stringify(report, null, 2)}\n`);
const buildReportPath = `${baseOut}/TPL-05-IMPLEMENTATION-RESULTS.json`;
const buildReport = JSON.parse(fs.readFileSync(buildReportPath, 'utf8'));
buildReport.status = report.status;
buildReport.browserQA = { routes: report.routes, viewports: report.viewports, captures: report.captures, failures: report.failures, sharedShell: report.sharedShell, syntheticMediaGallery: report.syntheticMediaGallery };
for (const result of buildReport.results) {
  const qa = results.find((item) => item.route === result.route);
  if (!qa) continue;
  result.status = qa.status;
  result.captures = qa.captures.map((capture) => ({ width: capture.width, screenshot: capture.screenshot }));
  result.sourceLists = qa.functional.sourceLists || null;
  result.functional = qa.functional;
  result.errors = qa.errors;
}
fs.writeFileSync(buildReportPath, `${JSON.stringify(buildReport, null, 2)}\n`);
console.log(JSON.stringify({ status: report.status, routes: report.routes, captures: report.captures, failures: report.failures, output: `${baseOut}/tpl05-implementation-browser-qa.json`, screenshots: shotDir }));
if (failures.length) process.exitCode = 1;
