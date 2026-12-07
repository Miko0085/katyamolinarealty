# L10N-001-C — Catalogs & Property Localization

Status: implemented locally and targeted QA passed; not published. No Git mutation was performed. The Spanish and Russian copy is a draft and needs owner/native-speaker review.

## B/C coverage summary

L10N-001-B is preserved at 11 source routes and 22 generated locale pages. L10N-001-C adds 41 source routes and 82 generated locale pages. Combined B+C coverage is 52 distinct English routes and 104 static ES/RU pages. L10N-001-A's three pilots are part of B and are not counted twice.

### Exact L10N-001-C route inventory

Buy/Rent catalogs (2):

- `buy.html`
- `rent.html`

Property Details (14):

- `property-details.html`
- `property-commercial.html`
- `property-commercial-office-lease.html`
- `property-commercial-retail.html`
- `property-garden.html`
- `property-oceanfront.html`
- `property-penthouse.html`
- `property-rent.html`
- `property-rent-bay.html`
- `property-rent-ocean.html`
- `property-rent-studio.html`
- `property-rent-town.html`
- `property-rent-villa.html`
- `property-villa.html`

New Developments hub (1):

- `developments.html`

Canonical New Development Details (20):

- `development-viceroy-residences.html`
- `development-72-park-residences.html`
- `development-888-brickell.html`
- `development-armani-casa.html`
- `development-bentley-residences.html`
- `development-domus-flats.html`
- `development-edge-house.html`
- `development-icon-beach-hollywood.html`
- `development-jem-residences.html`
- `development-mercedes-benz-places.html`
- `development-nomad-residences-wynwood.html`
- `development-ora-by-casa-tua.html`
- `development-pagani.html`
- `development-rivage-bal-harbour.html`
- `development-st-regis-brickell.html`
- `development-st-regis-sunny-isles.html`
- `development-the-residences-at-mandarin-oriental-miami.html`
- `development-the-rider.html`
- `development-the-well-bay-harbour-islands.html`
- `development-villa-miami.html`

Yacht routes (4):

- `yachts-for-sale.html`
- `yacht-charter.html`
- `yacht-details.html`
- `yacht-charter-details.html`

There is no standalone `property-search.html`; the Buy and Rent pages contain the property search/catalog experience. `development-details.html` and `development-urban.html` are older example/template pages, not additional members of the canonical 20-project TPL-05 set. `yacht-flybridge.html` and `yacht-sport.html` are legacy redirects to `yachts-for-sale.html`, not independent yacht-detail routes.

## Implementation

- Extended the existing shared translation catalog in `assets/i18n.js` and the existing static generator in `scripts/build-localized-pilots.mjs`. No page-specific translation subsystem was introduced.
- Generated all 82 C locale pages from their English sources. Root English pages remain the source of truth. Matching language links use `/es/` and `/ru/`; existing `?lang=` compatibility remains in the shared runtime.
- Kept the shared TPL-05 development markup and layouts unchanged. Localized project facts labels, amenity names, empty-gallery copy, property facts, listing descriptions, yacht information, filters and CTAs without adding unsupported facts.
- Kept underlying catalog filter values stable by rendering explicit `<option value="…">` values before translating the visible option text.
- Resolved dynamic listing images relative to the shared catalog script, so `assets/...` images load from nested locale routes. The generator also resolves `assets/...` URLs inside inline background styles.
- Corrected the shared New Developments card-image fallback to resolve its local fallback image relative to the script URL. This prevents `/es/assets/...` and `/ru/assets/...` 404s when remote reference images fail.
- Translated the composite property fact summaries and the remaining “Approx.” qualifier while preserving numeric values and the source `sq ft` unit.
- Kept empty development galleries empty. No arbitrary imagery was substituted. Brands, project names, addresses, locations, contact details, prices, currency and measurement values were preserved.
- Did not change PHONE-002 behavior. The external live IP-country provider was not retested in this phase; no new PHONE-002 external-integration claim is made.
- No Academy or Aviation links were added to global navigation.

## Verification

All checks used local Chromium through the Playwright API and a local in-process static server. No Playwright Test CLI or GitHub Actions workflow was run.

- `node --check assets/i18n.js` — PASS.
- `node --check assets/catalog.js` — PASS.
- `node --check scripts/build-localized-pilots.mjs` — PASS.
- `node scripts/build-localized-pilots.mjs` — PASS; generated pages from the shared sources/catalog.
- `node scripts/build-localized-pilots.mjs --check` — PASS; generated output is reproducible and current.
- Final browser matrix: all 104 ES/RU B+C locale pages at 1440 px and 390 px (208 viewport checks). Every route returned HTTP 200, had its expected `lang`, retained `noindex`, had an H1, and showed no partial-translation notice or JavaScript exception. Local 404s: 0. Mobile horizontal overflow: 0.
- Final static-HTML matrix: all 104 ES/RU B+C locale pages with JavaScript disabled retained localized HTML, expected `lang`, H1 and `noindex`. The 82 C locale pages are included in these totals.
- Targeted English-fragment scan: 104 static ES/RU pages checked for untranslated catalog, property and interface terms. After the fact-summary correction, remaining matches were proper names/brands, stable `DEMO-*` identifiers, and the intentionally preserved `sq ft` measurement unit; no additional English UI phrase required correction.
- Four catalog interaction runs: ES Buy, RU Buy, ES Rent and RU Rent. Each began with six sample cards; Brickell search returned one, a no-match search returned zero, the tested minimum-price filter returned one, and the translated Condo option retained internal value `Condo` (3 Buy / 4 Rent results). Reset restored six cards and cleared search. Grid/List/Map toggles, map zoom/reset, and local card images worked without console errors.
- Eight dynamic form checks: Buy, Property Details, Viceroy and Yacht Charter Details in ES/RU. Labels, options, consent, placeholders and status copy were localized; phone inputs remained available; forms had no `action`; no POST occurred. Forms remain previews, not lead submissions.
- Gallery check on `development-72-park-residences.html`: localized empty-state text was present; no project gallery image was inserted and no technical English empty-state message remained.
- New Developments Hub interactions in ES/RU: 20 cards initially; search for Viceroy returned one; Brickell returned five; combined Mercedes search + Brickell filter returned one. No JavaScript errors. The remote-image error path was forced in both locales; the shared script selected and loaded `/assets/image-4.jpg` with no local 404.
- Internal route/link scan: 6,448 local link references checked across the 82 generated pages. Missing local files: 0. Forty-eight `#final-enquiry` references are intentionally bound by the shared dynamic lead-form initializer; all 48 resolved to a real target across 44 runtime checks (20 development details plus two yacht details, both locales). Runtime unresolved fragments: 0.
- Language-switch spot check: ES Buy switched to the corresponding RU Buy route while preserving `?campaign=qa` and `#quick-inquiry`. The broader B switcher checks remain documented in `artifacts/qa/L10N-001-B/RESULTS.md`.
- No real inquiry was submitted. No external POST was sent.

- `node --check assets/development-card-images.js` — PASS.

## Limitations and boundaries

- ES-419/RU-RU wording is machine-authored draft copy, not final native-language editorial approval. Proper names, addresses, source facts, prices, currencies and measurement values remain as supplied.
- PHONE-002 was not modified. Live geolocation-provider operation remains subject to its separate previously documented external-service limitations.
- Third-party source imagery may depend on external hosts; this phase did not authorize media rights review or media recovery. Empty project galleries remain empty pending MEDIA-001.
- The browser matrix validates route/runtime/static behavior and responsive overflow, not pixel-level visual parity screenshots or final design acceptance.
- Production indexing, publication/push, SEO-002, MEDIA-001 and WordPress remain out of scope.

## Git

Git mutation: none. No stage, commit, push, branch operation or history change was performed. Existing B changes and unrelated worktree state were preserved.
