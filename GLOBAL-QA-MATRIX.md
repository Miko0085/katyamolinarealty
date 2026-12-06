# Global QA matrix — autonomous pass

- QA-001/002: yacht menu and shared layout: rerun on full checkout.
- QA-003: all 14 Property Details checked; 13 additional map buttons removed; embedded maps retained.
- QA-004: 54 ES/RU UI dictionary entries added. QA-005: full content translation and native review pending.
- QA-006: Aviation hidden in global header/footer templates and home cards; routes retained noindex, no design changes.
- QA-007: local link/asset/anchor, duplicate ID, H1, alt, JS syntax, noindex audit; dynamic anchors are explicitly excluded from static anchor check and require runtime tests. External links counted, not availability-tested.
- QA-008/009: Chromium viewport, JS errors, filters, compact demo forms, language regression suite; results are separate Actions artifact, not assumed PASS.
- QA-010: 19 development routes still need TPL-05 content rollout. No unsupported media, floor plans, developer facts or pricing may be fabricated.
- QA-011: current scope documented. QA-012: production SEO deferred until canonical domain and index authorization.
- Launch gates: image/font permissions, verified commercial data, privacy, MLS/IDX, WordPress sync, production delivery. No production changes.

## FILTER-001
Owner correction: all catalog filter fields and actions stack full-width at <=760px; desktop Search is a horizontal capsule, aligned at control bottom, not stretched to label height. Shared CSS covers form.filters, idx-controls, journal-tools and mobile filter popovers; Grid/List/Map remain view controls. Added 27 browser geometry checks across nine routes at 390/760/1440px. Visual acceptance pending.

## Browser CI remediation
Both prior runs failed before any test executed: ubuntu-latest resolved to Ubuntu 26.04, unsupported by Playwright 1.51.1. Pin Ubuntu 24.04; run all 94 scenarios separately on Chromium and WebKit (188 executions), with independent artifacts and failure traces. Runtime results pending. WebKit desktop runner is not a physical iPhone test.

## Verified browser checkpoint
Run 47419007722: Chromium 94/94 PASS; WebKit 94/94 PASS. Both completed; no failures reported. Includes FILTER-001. Static audit at earlier baseline: 239 routes, 19,887 local references, zero missing files/anchors/duplicate IDs/noindex/map/menu issues; three missing source H1. Contact hero now materialized in HTML using identical existing runtime markup; legacy demo development H2 titles promoted to H1. Added five regression cases per browser for source/rendered H1 and mobile/desktop navigation. New run pending. Physical iPhone and editorial visual acceptance still outstanding.

## QA-013–020 — full-route inventory
Dedicated CI workflow audits every root HTML route at 390 and 1440 in Chromium and WebKit, including redirects and review-only routes. Records local HTTP errors, broken local images, JavaScript exceptions, main H1, horizontal overflow, external URL inventory, incoming links and preview-content signals. External requests are blocked intentionally during browser audit to isolate local defects; external availability is NOT verified. Unlinked routes and content signals are review-only, not automatic failures. Static missing files/anchors/H1/IDs/alt now fail CI; dynamic anchor exceptions retained. Reports separate missing executions from passes. No content or visual changes. Real-device and external availability review remain separate. Results pending.

## FULL-ROUTE-REMEDIATION-001 — 2026-12-05
Run 47544773600: static inventory PASS; Chromium 424/494 PASS, 70 failures. 34 routes referenced assets/assets/image-N.jpg through relative custom property --inquiry-image consumed in assets/site.css. Moved the identical background shorthand into the originating HTML style on all 34 affected routes; image choices, gradient and geometry preserved. Viceroy closed gallery dialog now initializes its image from the existing first slide rather than an empty source. Full route QA remains unchanged. Added focused regression tests for computed background URL and gallery behavior with intercepted external imagery. No changes to canonical Home H or noindex. Browser and deployment results pending; external media rights and availability remain unverified.


## NAV-ACADEMY-001 — deferred Academy
Owner decision: remove public links to Academy from shared navigation, footer and other routes. Keep academy.html, its own content and section links, localization and noindex; direct access is retained. Shared layout templates, key routes and fallback navigation code updated. Full static cleanup workflow removes Academy anchors only; browser QA/deployment pending.


## SERVICE-CONSOLIDATION-001
Three canonical service pages replace sample/example layouts with original service descriptions, shared editorial CSS and one Luxury Portrait form. Five separate B2B pages become redirects to matching sections. Main navigation destinations updated; global static link synchronization and browser QA pending. Existing noindex and no-transmission status retained. English content and service scope are draft for owner review.

## MOLINA-GLOBAL-AUDIT-001 — local acceptance snapshot (2026-12-06)
Audited immutable GitHub `main` source snapshot `c76bbc3ef478d138940217459b6cb916dc6d4451` in an isolated local copy; no Git metadata or remote writes. Static inventory: 247 root routes (220 content pages, 27 redirects); baseline href/src scanner counted 19,923 local and 2,481 external references, while the enhanced scan counted 19,815 local and 2,481 external references and also checked srcset/CSS URLs. The scanners differ in collection/normalization, but both found zero missing local files. Zero invalid redirect targets, broken anchors, duplicate IDs, missing alt attributes, missing H1, or missing noindex metadata. Chromium inventory: 1,014 route/viewport cases (906 rendered routes plus 108 redirect-source cases); all routes at 1920/1440/390/375 px and 13 key routes at 759/761 px. Zero confirmed HTTP/H1/overflow/JavaScript failures. The raw run had 116 local request-failed observations; replay isolated five `net::ERR_ABORTED` navigation cancellations and no actual missing asset/HTTP defect. Functional smoke: filters, yacht search/reset, Home preview form non-transmission, mobile yacht submenu, Aviation omission, shared inquiry forms on four routes: 6/6 PASS. Photo Hero CTA override: 20 CTAs across 33 relevant HTML routes verified paper fill, violet text, capsule radius and unchanged geometry in normal, hover and keyboard focus-visible states; 0 failures. Ten full-page representative screenshots (Home/Buy/Yachts/Viceroy/Contact at 390/1440) plus 286 Video Detail screenshots (143 actual detail routes at 390/1440; redirect aliases excluded) are under `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/`. The old `video-short-yacht.html` overflow was a redirect race; the real `videos.html` route has no overflow at the checked widths. Local CSS and regression-test corrections are not on GitHub. SEO staging remains intentional noindex; 71 content routes lack descriptions, 76 routes lack canonicals and no sitemap exists. Canonical domain/index authorization, exhaustive external link availability, exact Aida Light availability/license, asset rights, pixel-diff design acceptance and human visual acceptance remain open. No commercial font or image was copied.
