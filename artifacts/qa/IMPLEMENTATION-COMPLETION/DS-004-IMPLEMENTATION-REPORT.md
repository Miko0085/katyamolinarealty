# DS-004 — Global Design System Remediation

Date: 2026-12-06  
Repository: `Miko0085/katyamolinarealty`  
Base: published `main` `75dc15a3456f477bd5c885f66fcb67583be61fea`  
Status: **TARGETED REMEDIATION CANDIDATE READY; technical limits are recorded below.**

## Implemented changes

The shared stylesheet retains the accepted filter-border and breadcrumb corrections:

- Catalog controls in `.filters` now use `--mol-field-border` (`1px solid #ccc`) rather than the legacy lighter border. Ten controls on `developments.html` and `real-estate.html` were checked at 1440px and 390px; radius and layout did not change.
- Photo Hero breadcrumbs now use the shared 32px desktop / 24px mobile content gap despite the older, more-specific page rule. Seven routes were measured at both widths; the 24px / 20px Hero inset and 12px rule inset remain unchanged. No breadcrumb was invented for `property-details.html`.

PHONE-002 replaces the failed `ipapi.co/country/` request in `assets/site.js` with the country-only endpoint `https://ipwho.is/?fields=success,country_code`. The request sends no explicit visitor IP, phone, form value, API key, or credentials. The client accepts only a successful two-letter ISO country code, retains the existing sessionStorage cache, aborts after three seconds, and falls back to the existing US / +1 initial selection on network, provider, timeout, or response errors. Manual selection or phone entry still marks the field as touched, preventing a later lookup response from overriding the user's choice. No phone-field design was changed.

## PHONE-002 provider verification

The previous `ipapi.co/country/` endpoint failed when called from the published GitHub Pages page in a real browser (`TypeError: Failed to fetch`); an earlier direct probe also returned HTTP 403. From the same published Pages origin, a real Chromium browser request to `https://ipwho.is/?fields=success,country_code` returned HTTP 200 and `{"success":true,"country_code":"GE"}`. This was an unmocked provider response; it confirms browser CORS access and successful country-code lookup from the test connection, not geolocation accuracy for all visitors.

Provider terms/docs reviewed on 2026-12-06:

- The free endpoint requires no API key and allows commercial use; its quota is 1,000 requests/day. Browser CORS requests are counted per domain and share that domain's daily quota. The free tier has no uptime guarantee/SLA. [Official API documentation](https://ipwhois.io/documentation), [official pricing](https://ipwhois.io/pricing), [official terms](https://ipwhois.io/terms).
- The endpoint supports response-field selection; the implementation requests only `success,country_code`. [Field selection documentation](https://ipwhois.io/documentation).
- No API key was introduced or placed in public JavaScript.

After a real successful lookup from Pages, subsequent test calls were throttled with HTTP 429 in the local test environment. A local integrated rerun also encountered HTTP 429 from the existing cdnjs `intl-tel-input` asset endpoint. The app's 429/error fallback was verified with a controlled response, and the manual-selection race and session cache were tested with controlled browser fixtures; these fixtures are behavior checks only, not evidence of live provider availability. Existing PHONE-001 evidence remains valid for actual CDN-loaded formatting, manual country selection, full international paste, dynamic fields, reset, and layouts. The current candidate was not promoted or deployed, so the published site still contains the old provider until a separately approved publication.

## Cards and spacing

Same-family card components were inspected at 1440px and 390px using the local candidate, without changing card CSS:

| Family | Result | Evidence / retained distinction |
|---|---|---|
| Property | VERIFIED | Buy `.idx-card`: 8px card radius, 4px image radius, 16px compact title, 4-column desktop / single-column mobile; 21.6px / 12px grid gap. |
| New Development | VERIFIED | 20 `.card` entries share the card family; 8px shell, shared 4px media treatment, common title role and responsive grid. 3-column desktop / single-column mobile retained. |
| Yacht | VERIFIED | Sale/Charter catalogs use `.idx-card`; same measured geometry, compact title role and breakpoints as property catalogs. |
| Article | VERIFIED | `.journal-card.media-card` uses 8px shell, 16:9 media, shared title role and 21.6px / 12px grid gap. |
| Video | VERIFIED | `videos.html` has 143 records using the same Article `.journal-card.media-card` structure and measured geometry. |
| Agent | APPROVED VARIANT | Directory card uses the 8px shell with 4:5 portrait and distinct identity title role; this is not flattened into a catalogue card. |
| Home Service | APPROVED VARIANT | Six Home `.hp-tile` cards use the approved 3-column desktop / 2-column mobile composition and consistent media treatment; the Home H grid is preserved. |

Targeted spacing checks covered Home section/title/grid rhythm, catalog heading and controls, lead-form fields, and New Development information sections at desktop/mobile widths. Values follow their existing page/component recipes; fluid grid gaps measured 21.6px desktop and 12px mobile, form field gap 16px, and the shared breadcrumb correction is in place. No additional spacing defect was confirmed, so no cosmetic normalization was applied. The inventory in the Design System is explicitly a migration vocabulary, not a rule to round every valid fluid/page-specific value.

Typography tokens and approved `font-family` / `font-weight` definitions were preserved. Outfit computed styles were present in the browser. Aida Light remains referenced only as the approved display face with the guideline fallback; no distributable licensed Aida webfont was available, so exact Aida rendering remains a separately recorded dependency and does not block this technical remediation.

## Consolidated component status

The complete per-component status matrix is `DS-004-VISUAL-REMEDIATION-MATRIX.csv`. It preserves historical results and separates `VERIFIED`, `FIXED`, `APPROVED VARIANT`, and `NOT VERIFIED`. The key limits are: exact Aida Light rendering is not verified; card checks are targeted computed-style/component checks, not a human pixel-diff acceptance; the live provider was successful once on the published origin but is not guaranteed and may throttle; and the changed provider integration has not yet been published.

## Regression and candidate scope

- The dirty source checkout `D:\Katya Molina\AUDIT-002-workspace\checkout` was not accessed for editing. Work remained in the separate `D:\Katya Molina\TPL-05-publication` worktree.
- No WordPress, Frappe, OneChat, MLS, SEO, localization, or MEDIA-001 changes were made.
- No screenshot, JSON measurement, generated asset, credential, database dump, upload, or font binary is included in the candidate.
- No Git mutation, staging, commit, push, merge, branch operation, or deployment was performed.
- Current proposed runtime and report candidate: `assets/site.js`, `assets/molina-design-system.css`, `artifacts/qa/IMPLEMENTATION-COMPLETION/DS-004-IMPLEMENTATION-REPORT.md`, and `artifacts/qa/IMPLEMENTATION-COMPLETION/DS-004-VISUAL-REMEDIATION-MATRIX.csv` — exactly four paths. The Git pre-approval report is governance-only and is excluded from this candidate. Local screenshots/JSON remain excluded.

The remaining external dependency is the licensed Aida Light webfont. The remaining publication risk is the free provider's shared 1,000/day quota and lack of SLA; the safe fallback and manual country selection remain available if it is throttled or unavailable.
