# Prototype localization — current status and history

## Current status — 2026-12-07

**L10N-001 is complete for its original scope.** All 209 source routes have static Spanish (`es-419`) and Russian (`ru-RU`) pages: 209 EN + 209 ES + 209 RU = **627 language variants**. Groups A/B/C and D1–D4 were regenerated cumulatively with `node scripts/build-localized-pilots.mjs`, and `--check` confirms the output is reproducible. Nothing was published, merged or pushed. SEO-002, MEDIA-001 and WordPress remain out of scope.

| Group | Routes | Source of the ES/RU content |
|---|---|---|
| B (incl. A pilots) | 11 | Shared catalog `assets/i18n.js` |
| C | 41 | Shared catalog `assets/i18n.js` |
| D1 articles | 4 | Native authored `mainHtml` in `assets/content-locales.json` |
| D2 agents and landings | 7 | Native authored `mainHtml` in `assets/content-locales.json` |
| D3 videos | 143 | Native drafts `translation-drafts/videos/*.json`, integrated by `scripts/l10n-d3-native.mjs` |
| D4 hubs (`blog.html`, `articles.html`, `videos.html`) | 3 | Shared catalog plus the native D1–D3 titles on their cards |

The remaining 38 root HTML routes are legacy redirects, review-only templates and hidden/internal routes, and are not localized. The LEGAL-001 pages `privacy-policy.html` and `terms-of-service.html` exist in `origin/main` and are English-only. They are outside this scope and must be preserved, together with the legal links in `assets/site.js`, during integration.

### L10N-001-D3 — video routes

- **Input validation.** 143 draft files, one per YouTube ID, were checked against `assets/videos-data.json`: 143 unique IDs, each mapped to the page carrying that `data-media-id`.
- **Encoding repair.** 112 drafts held emoji saved through a Windows-1251 mis-decoding ("рџ”Ґ" instead of "🔥"). These were repaired in memory: 1,875 byte sequences, plus 12 single-byte emoji shifts restored from the source. The draft files themselves were not modified.
- **Integration corrections.** Six corrections are recorded in `translation-drafts/integration-corrections.json`, so no content was re-translated:
  - one reused paragraph translation;
  - a chapter paragraph rebuilt from already translated chapter titles;
  - one contact label restored to match the source.
- **Page construction.** Each ES/RU `<main>` is built from the English `<main>`. Markup, IDs, links, timecodes, durations and `datetime` attributes are kept. Only text, title/alt attributes and the description block are replaced.
- **Description renderer.** `scripts/l10n-video-description.mjs` reproduces all 143 English descriptions byte for byte before rendering the translations, including the original anchors.
- **Dates and categories.** Visible dates are localized with fixed month forms, the same as D1. Each video category uses a single translation on all pages.

### L10N-001-D4 — content hubs

- **Shared catalog.** 11 hub strings were added to `assets/i18n.js`.
- **Generator rules.** New rules cover hub counters ("147 stories", "143 videos") and card dates with durations.
- **Card titles.** Hub cards use the native D1–D3 titles.

### Generator and runtime fixes made during cumulative generation

1. **Card localization was overwriting unrelated text.** It matched from any link to a localized route to the next `<h3>` anywhere on the page, which overwrote hero image `alt` text and headings with "Nuestro equipo" / "Наша команда" on D2 pages. A card match is now limited to one `<a>…</a>` element.
2. **Authored pages keep their own video-card text.** Pages whose `<main>` is authored in the catalog keep their video-card text, so D3 titles never overwrite earlier groups' translations.
3. **Root-level files from locale pages.** Links to root-level files (`agent-concepts.css`, `katya-molina.vcf`) now resolve from `/es/` and `/ru/`. They were broken on the D2 agent pages.
4. **Language switcher and English-content notice.** `assets/i18n.js` now treats every page that carries reciprocal `hreflang` alternates as statically localized. Previously, D pages fell back to `?lang=` and showed a "content still in English" notice.
5. **Retired machine drafts.** The unaccepted Google-Translate drafts for `blog.html` and `articles.html` were moved out of the catalog to `artifacts/qa/L10N-001-D/retired-machine-drafts.json`.

All previously generated B/C/D1/D2 pages changed only in links, apart from 12 D2 pages where the fixes above restored the text that defect 1 had overwritten.

### Checks (local, Node.js + playwright-core; no GitHub Actions)

- **Catalog and generator:** D3 draft validation, catalog source hashes and generator reproducibility pass.
- **Static QA** (`scripts/qa-l10n-final.mjs`):
  - route completeness 627/627;
  - `lang`, `noindex` and `hreflang` on all 418 locale pages;
  - 35,422 internal links resolve;
  - YouTube ID, player URL, chapter seek points, timecodes, dates, duration and description links identical to English on all 286 video pages.
- **Browser QA** (`scripts/qa-l10n-browser.mjs`):
  - 836 page loads (418 pages at 1440 and 390 px): HTTP 200, runtime `lang`, `noindex`, `main h1`, stylesheets, no overflow, no JavaScript errors, no local 404s, no English-content notice;
  - language-switcher round trips EN→ES→RU→EN on one route per group.
- **Residual-English scan** (`scripts/qa-l10n-residual-english.mjs`): only proper names, addresses, URLs, hashtags and the limitations listed below remain.

Evidence: `artifacts/qa/L10N-001-D/` (`d3-draft-validation.json`, `final-static-qa.json`, `final-browser-qa.json`, `native-translation-checkpoint.json`).

### INTEGRATION-001 (2026-12-07)

- **Development content delta.** The 19 updated existing projects (NEW-DEVELOPMENTS-BULK-UPDATE-001) introduced 132 new English strings. 98 have native ES/RU translations in `translation-drafts/integration-001-development-delta.json`, merged into `assets/i18n.js` by `scripts/l10n-integration-delta.mjs` (an idempotent marked block that never overrides existing keys). The generator rule "Map — <project>" covers the map titles. The remaining 18 are street addresses and place names, kept verbatim. No earlier translation was changed.
- **Filter fix.** `<option>` elements without a `value` now keep their English text as the value, with a translated label. Before this, the ES/RU property filters (e.g. Rent + Commercial on `real-estate.html`) returned no results.
- **Hash refresh.** The R2 media URL migration also rewrote the image URLs inside the authored `mainHtml`. For 8 D1/D2 routes, `scripts/r2/rehash-catalog-after-migration.mjs` proved that the only change to the English source was the migration, then refreshed their source hashes.

### Limitations

- Spanish and Russian copy is native-authored draft content and still needs owner or native-speaker review. Legal and MLS wording remains subject to approval.
- The static `<head>` title and meta description of D pages remain English, as in D1/D2. The visible document title is localized at runtime from the page `h1`.
- The global header's "… submenu" `aria-label` texts remain English on all locale pages, as on the accepted B/C pages.
- A few English image `alt` texts and `aria` labels remain in D1/D2 authored content.

## Historical stage notes

The following records preserve the prior A/B/C implementation history and evidence. Their stage-specific counts and limitations should be read in their original context.

---

### L10N-001-A — initial rollout

Locales: en-US (default), es-419 (Latin American Spanish), ru-RU.
The shared translation catalog and legacy switch are in assets/i18n.js (loaded by assets/site.js). Existing ?lang=en/es/ru links continue to work, and selection persists on the same origin. No external translation API is used.

L10N-001-A adds static locale routes for the three review pilots: existing root routes remain English, while /es/ and /ru/ contain Spanish and Russian HTML. The deterministic generator at scripts/build-localized-pilots.mjs uses the same catalog as the legacy runtime translator. Main page copy is therefore present in HTML without JavaScript; JavaScript remains responsible for existing interactions and the shared language switcher.

Initial translated content scope: index.html, real-estate.html, yachting.html, aviation.html, investments.html, partnerships.html, private-client.html, academy.html, about.html, contact.html, yacht-charter.html, private-jet-charter.html, sell.html, developments.html, blog.html, articles.html, videos.html, developer-representation.html, development-marketing.html, sales-team-management.html, realtor-collaborations.html, luxury-brand-partnerships.html.

Other pages retain English main content with a localized notice, including property search/detail, individual development detail pages, articles and video detail pages. Shared header/footer are localized where the shared script is used. Brand/project names, contact details, and addresses remain as supplied. Legal translations are draft translations, not approved MLS language.

Spanish uses neutral Latin American usage; no independent native-speaker review yet. English source is preserved, except the homepage CTA grammar fix. This is a prototype, not a production localization or SEO solution. Keep existing noindex and demo forms.

## Second rollout

Translated article bodies, video detail page interface and all three sample yacht detail pages into Spanish and Russian. No video audio or transcripts were generated. Pages: journal-miami-buyers-guide.html, journal-branded-residences-guide.html, journal-yacht-acquisition-guide.html, journal-investment-checklist.html, journal-miami-video-library.html, video-brickell.html, video-investment.html, video-market.html, video-miami-reference.html, video-waterfront.html, video-yachting.html, yacht-details.html, yacht-flybridge.html, yacht-sport.html. Language selector placed before the contact CTA on desktop and before the mobile menu. Remaining property and individual development pages still display the explicit English-content notice. Browser acceptance and native Spanish review remain pending.

## QA-004 — current navigation and catalogues
Added ES/RU interface terminology for yacht and property filters, menus and broker actions; updated canonical yacht route list. Partial translation notices remain on changed hubs and yacht pages. Full content translation and browser acceptance are not claimed.

## HOME-FINALIZATION-001
Canonical Home H replaces previous English homepage composition. Existing translated terms remain, but the new copy requires full ES/RU translation and review; index is marked partial with a notice after the hero. No other translation content changed.


## SERVICE-CONSOLIDATION-001
Investments, Media & Partnerships and Private Client rewritten in English. Marked partial for ES/RU; existing global translations retained. Five former standalone B2B routes now redirect to the relevant Partnerships section. Complete new service copy translations remain pending.

## L10N-001-A — shared architecture and three-page pilot

**Status:** implemented locally for owner review; no mass rollout and no publication.

- Canonical examples: `/es/index.html`, `/ru/index.html`, `/es/investments.html`, `/ru/investments.html`, `/es/contact.html`, `/ru/contact.html`.
- The English root versions link to their matching language routes with hreflang metadata. Locale pages set `lang="es-419"` / `lang="ru-RU"` and include reciprocal alternate-language links.
- The existing source-text dictionary remains the single translation catalog. `node scripts/build-localized-pilots.mjs` regenerates pilot HTML; `node scripts/build-localized-pilots.mjs --check` verifies generated output is current.
- The shared language selector routes these three pilots to static locale URLs; existing pilot links with `?lang=es|ru` resolve to the corresponding static route. Other routes retain their `?lang=` behavior. No page-specific translator or external translation service was added.
- All pilot variants retain `noindex, nofollow, noarchive`; forms remain design-only and do not collect or send submissions. Pilot form copy, dynamically inserted fields and validation/status messages use the shared locale catalog. PHONE-002 keeps its country selection independent of the UI locale; the live country provider was throttled during the latest verification, so automatic IP detection remains externally unverified.
- Navigation hub links created by the shared script resolve to root routes from nested locale folders. The selected locale continues through the existing same-origin language preference on routes not yet in the static pilot set.
- Spanish and Russian pilot text is machine-authored draft copy and requires owner/native-speaker review. Legal/IDX wording remains a draft translation, not approved MLS language.
- Scope deliberately excludes all other page families. MEDIA-001, production indexing and WordPress remain out of scope.

## L10N-001-B — main pages and service sections

**Status:** local implementation and targeted QA complete; not published. Copy remains a draft for owner/native-speaker review.

- The same generator and shared translation catalog now target Home, Real Estate overview, Sell, Yachts overview, Aviation, Investments, Media & Partnerships, Private Client, Academy, About and Contact.
- Localized route output is static HTML under `/es/` and `/ru/`; root routes remain the English source. The existing language switcher and legacy `?lang=` handling remain shared.
- Buy/Rent search catalogs, property search/detail pages, development catalogs/details and yacht catalogs/details are intentionally deferred to L10N-001-C. Article and video routes remain deferred to L10N-001-D.
- Proper names, brands, addresses, prices and source facts are preserved. Inquiry forms remain preview-only; all locale variants must retain noindex. PHONE-002 behavior is not changed and remains independent of UI language.
- Spanish and Russian copy is draft localization for owner review; legal/MLS language remains subject to the existing approval limitation.
- Targeted local Playwright API QA: 44 locale-route/browser checks across 11 pages at 1440 px and 390 px; 22 JavaScript-disabled static-HTML checks; 33 language-switch route checks; 22 mobile overflow checks; 8 dynamic-form locale checks. All passed. The shared dynamic hero asset resolver was corrected after the nested Aviation route exposed a root-relative URL issue.
- Evidence and exact limitations: `artifacts/qa/L10N-001-B/RESULTS.md`.

## L10N-001-C — catalogs and property localization

**Status:** implemented and locally verified; not published. L10N-001-B remains preserved. Spanish and Russian wording remains draft copy pending owner/native-speaker review.

- Added static ES/RU routes for Buy, Rent, 14 Property Details pages, the New Developments hub, all 20 canonical New Development Details, and four yacht catalogue/detail routes. A standalone `property-search.html` does not exist; the property search/catalog experience is on Buy and Rent.
- Total accepted B+C coverage is 52 distinct English source routes and 104 corresponding static ES/RU pages (B: 11 routes / 22 locale files; C: 41 routes / 82 locale files). The three L10N-001-A pilots are included in B, not counted again.
- Uses the existing shared `assets/i18n.js` catalog and `scripts/build-localized-pilots.mjs`; no per-project translator was added. The 20 development pages retain the existing shared TPL-05 markup and data. Display labels are localized while project/listing facts, names, IDs, locations, prices, currencies and measurement values are preserved.
- Buy/Rent filters retain their English internal option values while displaying translated labels. Catalog image URLs resolve from the shared script location on nested locale routes; inline asset backgrounds are rewritten by the static generator for `/es/` and `/ru/`.
- Empty project galleries remain empty with localized empty-state copy; no substitute imagery was introduced. Forms stay preview-only, have no submission action, and generated localized forms were verified to issue no POST. PHONE-002 was not changed; live IP-provider behavior was not retested in this phase.
- Targeted local Chromium/Playwright API QA: final B+C matrix covered all 104 ES/RU pages at 1440/390 px (208 viewport checks) and with JavaScript disabled (104 checks). Four Buy/Rent locale runs, New Developments Hub search/filter in both locales, eight dynamic-form checks, and 48 runtime form-anchor resolutions passed. Route checks reported no local 404s, overflow, JS errors, partial notices, or failed assertions.
- Fixed the shared New Developments image fallback to resolve its local asset from the script URL; ES/RU error-path tests confirmed the fallback loads without locale-relative 404s. A targeted static English-fragment scan found only preserved names/brands, `DEMO-*` IDs, and source `sq ft` units after copy corrections.
- Exact route inventory, procedures, evidence and limitations: `artifacts/qa/L10N-001-C/RESULTS.md`.
- No Git mutation, GitHub Actions, push, production indexing, SEO work, MEDIA-001 or WordPress work was performed.

## L10N-001-D — native translation continuation (2026-12-07)

D1 (4 articles) and D2 (7 agent/profile/landing routes) were authored first in `assets/content-locales.json`. D3 (143 videos) and D4 (3 hubs) completed the group. See "Current status" above for the final state, the fixes and the evidence.
