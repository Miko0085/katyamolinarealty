import fs from 'node:fs';
import path from 'node:path';
import { once } from 'node:events';
import { chromium } from 'playwright';
import server from './static-server.mjs';

const manifest = JSON.parse(fs.readFileSync('data/new-development-projects.json', 'utf8'));
const factsModel = JSON.parse(fs.readFileSync('data/new-development-project-facts.json', 'utf8'));
const factsByRoute = new Map(factsModel.records.map((record) => [record.route, record]));
const referenceRoute = 'development-viceroy-residences.html';
const targetRoutes = [
  'development-72-park-residences.html',
  'development-mercedes-benz-places.html',
  'development-888-brickell.html',
  'development-villa-miami.html',
];
const routes = [...manifest.records.map(({ route }) => route), referenceRoute];
const outDir = 'artifacts/qa/IMPLEMENTATION-COMPLETION/tpl05-component-fix-001';
const captureDir = path.join(outDir, 'components');
fs.mkdirSync(captureDir, { recursive: true });
if (!server.listening) await once(server, 'listening');
const address = server.address();
if (!address || typeof address === 'string') throw new Error('Static server did not bind to loopback.');
const origin = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ headless: true });
const evidence = { task: 'TPL-05-COMPONENT-FIX-001', status: 'PASS', classification: 'LOCAL_REAL_BROWSER_E2E_PASS', referenceRoute, routeCount: routes.length, viewports: [], routes: [], comparisons: [], failures: [] };
const viewports = [{ key: 'desktop', width: 1920, height: 1080 }, { key: 'mobile', width: 390, height: 844 }];

try {
  const referenceGeometry = {};
  for (const viewport of viewports) {
    const ref = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
    await ref.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
    await ref.goto(`${origin}/${referenceRoute}`, { waitUntil: 'domcontentloaded' });
    referenceGeometry[viewport.key] = await ref.locator('#information .project-info-facts').evaluate((element) => {
      const root = getComputedStyle(element);
      const row = getComputedStyle(element.querySelector(':scope > div'));
      const dt = getComputedStyle(element.querySelector('dt'));
      const dd = getComputedStyle(element.querySelector('dd'));
      const pick = (style, keys) => Object.fromEntries(keys.map((key) => [key, style[key]]));
      return {
        root: pick(root, ['display', 'gridTemplateColumns', 'columnGap', 'rowGap', 'marginTop', 'marginBottom']),
        row: pick(row, ['display', 'gridTemplateColumns', 'columnGap', 'paddingTop', 'paddingBottom', 'borderTopWidth', 'borderTopStyle', 'borderTopColor']),
        dt: pick(dt, ['color', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight']),
        dd: pick(dd, ['color', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'marginTop']),
      };
    });
    await ref.close();
  }

  const referenceComponentShots = {};
  for (const viewport of viewports) {
    for (const routeName of routes) {
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
      const response = await page.goto(`${origin}/${routeName}`, { waitUntil: 'domcontentloaded' });
      await page.locator('#final-enquiry .mol-lead-form').waitFor({ state: 'attached', timeout: 8000 });
      await page.evaluate(() => document.fonts?.ready);
      const isReference = routeName === referenceRoute;
      const facts = await page.locator('#information').evaluate((section) => {
        const dl = section.querySelector(':scope > dl.project-info-facts');
        const rows = dl ? [...dl.querySelectorAll(':scope > div')] : [];
        return {
          sectionClass: section.className,
          component: section.dataset.templateComponent,
          heading: section.querySelector(':scope > h2')?.textContent.trim(),
          hasDefinitionList: Boolean(dl),
          hasLegacyList: Boolean(section.querySelector(':scope > ul')),
          rowCount: rows.length,
          rowsValid: rows.every((row) => row.children.length === 2 && row.children[0].tagName === 'DT' && row.children[1].tagName === 'DD'),
          text: rows.map((row) => [row.querySelector('dt')?.textContent.trim(), row.querySelector('dd')?.textContent.trim()]),
        };
      });
      const expectedFacts = factsByRoute.get(routeName)?.facts || [];
      const factsGeometry = await page.locator('#information .project-info-facts').evaluate((element) => {
        const root = getComputedStyle(element);
        const row = getComputedStyle(element.querySelector(':scope > div'));
        const dt = getComputedStyle(element.querySelector('dt'));
        const dd = getComputedStyle(element.querySelector('dd'));
        const pick = (style, keys) => Object.fromEntries(keys.map((key) => [key, style[key]]));
        return {
          root: pick(root, ['display', 'gridTemplateColumns', 'columnGap', 'rowGap', 'marginTop', 'marginBottom']),
          row: pick(row, ['display', 'gridTemplateColumns', 'columnGap', 'paddingTop', 'paddingBottom', 'borderTopWidth', 'borderTopStyle', 'borderTopColor']),
          dt: pick(dt, ['color', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight']),
          dd: pick(dd, ['color', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'marginTop']),
        };
      });
      const gallery = await page.locator('#gallery').evaluate((section) => {
        const root = section.querySelector(':scope > .project-gallery[data-project-gallery]');
        const stage = root?.querySelector(':scope > .pg-stage');
        return {
          component: section.dataset.templateComponent,
          sectionClass: section.className,
          root: Boolean(root),
          stage: Boolean(stage),
          track: Boolean(stage?.querySelector(':scope > .pg-track')),
          previous: Boolean(stage?.querySelector(':scope > .pg-prev')),
          next: Boolean(stage?.querySelector(':scope > .pg-next')),
          controls: Boolean(root?.querySelector(':scope > .pg-controls')),
          thumbs: Boolean(root?.querySelector('.pg-thumbs')),
          count: Boolean(root?.querySelector('.pg-count')),
          dialog: Boolean(root?.querySelector(':scope > .pg-dialog')),
          emptyState: Boolean(root?.querySelector('.pg-empty-state:not([hidden])')),
          leakedDeveloperCopy: /authorized local import|source page|developer|licen[cs]e/i.test(section.textContent),
          leakedDocuments: /factsheet|floor\s*plans?|plans\b/i.test(section.textContent),
          stateText: root?.querySelector('.pg-empty-state')?.textContent.trim() || null,
        };
      });
      const overview = await page.locator('#overview').evaluate((section) => ({
        component: section.dataset.templateComponent,
        className: section.className,
        children: [...section.children].map((child) => child.tagName),
        noteClass: section.querySelector(':scope > p:last-child')?.className || '',
      }));
      const optional = await page.evaluate(() => {
        const get = (id, component, innerSelector) => {
          const section = document.querySelector(`#${id}`);
          return section ? { component: section.dataset.templateComponent, className: section.className, inner: Boolean(section.querySelector(innerSelector)) } : null;
        };
        const form = document.querySelector('#final-enquiry');
        return {
          features: get('features', 'residence-features', 'ul.project-info-list'),
          amenities: get('amenities', 'amenities', 'ul.project-info-list'),
          developerDesign: get('team', 'developer-design', 'dl.project-info-facts'),
          floorPlans: get('floor-plans', 'floor-plans', '.project-info-floor-plans'),
          location: get('location', 'location', ':scope > p'),
          related: get('similar-projects', 'related-developments', '.project-info-related'),
          leadForm: Boolean(form?.classList.contains('mol-lead-luxury') && form.querySelector('.mol-lead-form')),
        };
      });
      const issues = [];
      if (response?.status() !== 200) issues.push(`HTTP ${response?.status()}`);
      if (facts.component !== 'project-facts' || !facts.hasDefinitionList || facts.hasLegacyList || !facts.rowsValid) issues.push('Project Facts is not the shared Label/Value definition-list component');
      if (!isReference && (JSON.stringify(facts.text) !== JSON.stringify(expectedFacts.map(({ label, value }) => [label, value])) || expectedFacts.some((fact) => !fact.sourceText))) issues.push('Rendered Project Facts do not match the traceable structured source model');
      if (JSON.stringify(factsGeometry) !== JSON.stringify(referenceGeometry[viewport.key])) issues.push('Project Facts computed geometry differs from Viceroy');
      if (overview.component !== 'overview' || JSON.stringify(overview.children) !== JSON.stringify(['H2', 'P', 'P', 'P'])) issues.push('Overview structure differs from the Viceroy contract');
      if (!gallery.root || !gallery.stage || !gallery.track || !gallery.previous || !gallery.next || !gallery.controls || !gallery.thumbs || !gallery.count || !gallery.dialog) issues.push('Gallery does not expose the shared slider structure');
      if (!isReference && !gallery.emptyState) issues.push('Non-reference gallery empty state is missing');
      if (gallery.leakedDeveloperCopy || gallery.leakedDocuments) issues.push('Gallery contains developer commentary or substituted documents');
      if (optional.features && (optional.features.component !== 'residence-features' || !optional.features.inner)) issues.push('Residence Features differs from the shared list contract');
      if (optional.amenities && (optional.amenities.component !== 'amenities' || !optional.amenities.inner)) issues.push('Amenities differs from the shared list contract');
      if (optional.developerDesign && (optional.developerDesign.component !== 'developer-design' || !optional.developerDesign.inner)) issues.push('Developer & Design differs from the shared facts-grid contract');
      if (optional.floorPlans && (optional.floorPlans.component !== 'floor-plans' || !optional.floorPlans.inner)) issues.push('Floor Plans differs from its conditional shared contract');
      if (optional.related && (optional.related.component !== 'related-developments' || !optional.related.inner)) issues.push('Related Developments differs from the shared cards contract');
      if (!optional.location || optional.location.component !== 'location') issues.push('Location component missing');
      if (!optional.leadForm) issues.push('Luxury Portrait lead form missing');
      if (errors.length) issues.push(...errors.map((error) => `JS: ${error}`));

      const routeResult = { route: routeName, reference: isReference, viewport: viewport.key, httpStatus: response?.status(), facts, factsGeometry, geometryMatchesViceroy: JSON.stringify(factsGeometry) === JSON.stringify(referenceGeometry[viewport.key]), overview, gallery, optional, jsErrors: errors, issues };
      evidence.routes.push(routeResult);
      for (const issue of issues) evidence.failures.push(`${routeName} (${viewport.key}): ${issue}`);

      if (routeName === referenceRoute) referenceComponentShots[viewport.key] = routeResult;
      if (routeName === referenceRoute || targetRoutes.includes(routeName)) {
        const filename = `${routeName.replace('development-', '').replace('.html', '')}-${viewport.key}.png`;
        const componentRoot = page.locator('main.project-information');
        await componentRoot.screenshot({ path: path.join(captureDir, filename), animations: 'disabled', timeout: 20000 });
        routeResult.screenshot = `components/${filename}`;
      }
      await page.close();
    }
  }

  evidence.comparisons = targetRoutes.map((route) => ({
    project: route,
    desktop: { reference: `components/viceroy-residences-desktop.png`, project: `components/${route.replace('development-', '').replace('.html', '')}-desktop.png` },
    mobile: { reference: `components/viceroy-residences-mobile.png`, project: `components/${route.replace('development-', '').replace('.html', '')}-mobile.png` },
  }));
  for (const comparison of evidence.comparisons) {
    for (const viewport of viewports) {
      const screenshotName = `comparison-${comparison.project.replace('development-', '').replace('.html', '')}-${viewport.key}.jpg`;
      const screenshotWidth = viewport.width * 2;
      const page = await browser.newPage({ viewport: { width: screenshotWidth, height: viewport.height }, deviceScaleFactor: 1 });
      const referenceImage = `${origin}/artifacts/qa/IMPLEMENTATION-COMPLETION/tpl05-component-fix-001/${comparison[viewport.key].reference}`;
      const projectImage = `${origin}/artifacts/qa/IMPLEMENTATION-COMPLETION/tpl05-component-fix-001/${comparison[viewport.key].project}`;
      await page.setContent(`<main style="width:${screenshotWidth}px;display:grid;grid-template-columns:repeat(2,${viewport.width}px);align-items:start"><img src="${referenceImage}" width="${viewport.width}" alt="Viceroy reference"><img src="${projectImage}" width="${viewport.width}" alt="Project route"></main>`, { waitUntil: 'load' });
      await page.waitForFunction(() => [...document.images].length === 2 && [...document.images].every((image) => image.complete && image.naturalWidth > 0));
      await page.locator('main').screenshot({ path: path.join(outDir, screenshotName), type: 'jpeg', quality: 82, animations: 'disabled', timeout: 30000 });
      comparison[viewport.key].pairedScreenshot = screenshotName;
      await page.close();
    }
  }
  const cards = evidence.comparisons.map(({ project, desktop, mobile }) => `<article><h2>${project.replace('development-', '').replace('.html', '')}</h2><div class="pair"><figure><figcaption>Viceroy · Desktop</figcaption><a href="${desktop.reference}"><img src="${desktop.reference}" alt="Viceroy components at desktop width"></a></figure><figure><figcaption>Project · Desktop</figcaption><a href="${desktop.project}"><img src="${desktop.project}" alt="${project} components at desktop width"></a></figure></div><div class="pair"><figure><figcaption>Viceroy · Mobile</figcaption><a href="${mobile.reference}"><img src="${mobile.reference}" alt="Viceroy components at mobile width"></a></figure><figure><figcaption>Project · Mobile</figcaption><a href="${mobile.project}"><img src="${mobile.project}" alt="${project} components at mobile width"></a></figure></div></article>`).join('\n');
  fs.writeFileSync(path.join(outDir, 'comparison-dashboard.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>TPL-05 component comparisons</title><style>body{font:16px system-ui,sans-serif;margin:24px;color:#25232b}article{border-top:1px solid #ccc;padding:24px 0}h1{font-size:2rem}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:12px 0 28px}figure{margin:0;min-width:0}figcaption{font-weight:700;margin:8px 0}img{display:block;width:100%;height:auto;border:1px solid #ddd}a{color:inherit}@media(max-width:760px){body{margin:12px}.pair{gap:8px}}</style><h1>Component comparison · Viceroy and TPL-05 projects</h1><p>Each image is a capture of the actual local route at the labeled viewport. Remote project imagery is blocked in this local QA run; Viceroy’s known media-source failure fallback remains visible.</p>${cards}</html>`);
  evidence.status = evidence.failures.length ? 'FAIL' : 'PASS';
  evidence.routeViewportChecks = evidence.routes.length;
  evidence.componentRouteCaptureCount = targetRoutes.length * viewports.length + viewports.length;
  evidence.pairedComparisonScreenshotCount = targetRoutes.length * viewports.length;
  fs.writeFileSync(path.join(outDir, 'component-compliance.json'), `${JSON.stringify(evidence, null, 2)}\n`);
  console.log(JSON.stringify({ status: evidence.status, classification: evidence.classification, routeViewportChecks: evidence.routeViewportChecks, sourceCaptures: evidence.componentRouteCaptureCount, pairedComparisons: evidence.pairedComparisonScreenshotCount, failures: evidence.failures.length, report: path.join(outDir, 'component-compliance.json') }));
} finally {
  await browser.close();
}
