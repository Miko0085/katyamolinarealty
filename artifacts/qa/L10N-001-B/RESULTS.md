# L10N-001-B — Local implementation and targeted QA

Status: **PASS for the implemented local scope; not published.** Spanish and Russian wording is draft copy and still needs owner/native-speaker review.

## Routes implemented

The shared static-route generator now builds these 11 root pages into both `/es/` and `/ru/`:

- Home (`index.html`)
- Real Estate overview
- Sell
- Yachts overview
- Aviation
- Investments
- Media & Partnerships
- Private Client
- Academy
- About
- Contact

The English root routes remain the sources. Locale routes contain translated text in their HTML and retain reciprocal `hreflang` links. Buy/Rent catalogues, property/search details, new-development and yacht catalogues/details remain L10N-001-C; editorial and video routes remain L10N-001-D.

## Verification

All checks below used local Chromium through the Playwright API; no Playwright Test CLI or GitHub Actions run was needed.

- `node scripts/build-localized-pilots.mjs` generated the ES/RU pages.
- `node scripts/build-localized-pilots.mjs --check` — PASS; outputs reproducible and current.
- `node --check assets/i18n.js`, `node --check assets/site.js`, `node --check scripts/build-localized-pilots.mjs` — PASS.
- `git diff --check` — PASS.
- 44 real-browser checks: 11 pages × 2 locales × desktop 1440 px/mobile 390 px. HTTP 200, expected `lang`, noindex metadata, shared header/footer, page H1, no partial notice on completed routes, no page JavaScript errors, no broken local images, and preview forms without submission actions — PASS.
- 22 JavaScript-disabled checks: all locale routes still had translated titles/H1 and substantial main content in static HTML, with correct language metadata and noindex — PASS.
- 33 language-switch checks: each Spanish route switched to its matching Russian and English route, and each English route switched to its matching Spanish route rather than Home. An unrelated query parameter was preserved — PASS.
- 22 mobile overflow checks at 390 px — PASS.
- 2 navigation checks from localized Real Estate into the not-yet-localized Buy route preserved the chosen locale and displayed the expected partial-localization notice — PASS.
- 8 dynamic form checks across Sell, Partnerships, Private Client and Contact in ES/RU. Labels/options and preview messages were localized; forms had no `action`, and no form was submitted — PASS.

## Corrective fix discovered during QA

The shared `site.js` hero initializer used page-relative asset paths. That broke the dynamically created Aviation hero image under nested locale URLs. It now resolves these assets against the loaded shared script URL, so the same root asset path works from `/`, `/es/`, and `/ru/`. No imagery or visual design was changed.

## Limitations

- No publication or Git operation was performed for L10N-001-B.
- Translation copy is not yet reviewed by a native-language editor. Names, brands, source facts, addresses and prices remain unchanged; MLS/legal wording is still subject to approval.
- Browser checks establish route/runtime behavior, not visual parity screenshots or final design acceptance.
- PHONE-002 implementation was not changed; live external country detection was not re-tested as part of this phase.
- `MEDIA-001`, WordPress and L10N-001-C/D remain untouched.

## Git

The separately approved L10N-001-A correction commit is `616ebe49deb461925f73b4153fc519b82038acc0` (22 files, parent `48115cdd3c30bb41c85eaf76cda0821bc3318716`). No push occurred. L10N-001-B changes remain local and unstaged. Pre-existing unrelated QA artifacts and the temporary `node_modules/` directory remain untracked and excluded.
