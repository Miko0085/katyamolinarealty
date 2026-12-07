# L10N-001-A/B/C/D — Combined Localization Report

As of 2026-12-07. Overall status: **INCOMPLETE** because L10N-001-D did not produce localized route pages.

## Stage status

| Stage | Scope | Status and evidence |
| --- | --- | --- |
| A | Shared EN/ES/RU static-route architecture and three pilot routes | Published previously; pilot acceptance and deployment evidence remain in `artifacts/qa/L10N-001-A/`. |
| B | Main pages and service sections | Implemented locally for 11 source routes / 22 ES/RU pages; targeted local QA retained in `artifacts/qa/L10N-001-B/RESULTS.md`. |
| C | Catalogs, property, development and yacht routes | Implemented locally for 41 source routes / 82 ES/RU pages; evidence in `artifacts/qa/L10N-001-C/RESULTS.md`. |
| D | Editorial, video, agents, landing and remaining routes | **Incomplete**. 157 routes deferred; external bulk translation returned repeated HTTP 429. No D locale pages were generated. |

The three A pilot routes are included within B and are not counted twice. B+C currently provide 52 distinct source routes, 52 Spanish files and 52 Russian files. Root English sources remain present.

## Current repository inventory

The root has 247 HTML routes: 52 fully translated B/C routes, 157 deferred D routes, 18 legacy redirects, 17 review-only templates and 3 hidden/internal routes. There are no standalone demo routes and no dedicated Legal/Privacy page routes. See `ROUTE-REGISTRY.csv` for the exact per-route classifications.

L10N-D source scope is 157 routes: three hubs, four Article Details, 143 unique Video Details, Agent Directory, three Agent Profiles and three conversion landing pages. All 143 video records map to unique existing video pages. A static source scan counted 11,309 non-empty main-content text fragments, 3,882 exact unique fragments; this is an inventory baseline, not a count of phrases that should all be translated, because proper names, brands, dates and source facts must stay intact.

The full A-D goal would be 209 active source routes, 209 ES routes and 209 RU routes (627 language variants). Current complete locale outputs are 52 ES + 52 RU. D contributes zero generated locale pages at this time. The incomplete cache has 11 draft route records (8 with both locale fragments, 3 partial); these do not count toward coverage.

## Architecture, QA and integrity

The shared `assets/i18n.js` catalog, static generator, `/es/` and `/ru/` route convention, and `?lang=` compatibility are retained. The D generator gate will not add any D page until both locale fragments exist for all 154 content routes. Original video/article source models were not modified; YouTube IDs, original descriptions, durations, dates, chapters, timestamps and external links remain in their source files. No transcripts or inferred video contents were created.

Latest checks:

- `node --check scripts/translate-localized-content.mjs` — PASS.
- `node --check scripts/build-localized-pilots.mjs` — PASS.
- `node --check scripts/build-l10n-route-registry.mjs` — PASS.
- `node scripts/build-l10n-route-registry.mjs` — PASS, all 247 routes classified.
- `node scripts/build-localized-pilots.mjs --check` — PASS, existing B/C generated output remains reproducible.
- D Playwright, no-JS, desktop/mobile, language switching, article navigation, player, chapters, forms, resource links and noindex checks — NOT RUN because there are no generated D pages.

Prior B/C Playwright API evidence remains as recorded in the stage reports: 104 ES/RU page outputs tested at 1440/390 px and without JavaScript, with the recorded catalog, form and resource checks. Those tests were not repeated unnecessarily in D.

The public Google Translate endpoint returned HTTP 200 for a short probe but repeated HTTP 429 during bulk processing, including backoff retries. Processing was stopped rather than circumventing rate controls. Native-speaker review has not happened. Preserve noindex and preview-only forms. No Git mutation, GitHub Actions, push, production indexing, SEO-002, MEDIA-001 or WordPress work occurred.

## Remaining work

Resume the translation script after rate limits clear or an approved translation source is available. Complete and quality-review all 154 content route records in both languages; generate the hubs from that catalog; then run the requested D local browser and static-HTML checks. Do not treat D or full-site localization as PASS until these tasks finish.
