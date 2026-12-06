# MOLINA-GLOBAL-AUDIT-001 — audit report

Date: 2026-12-06  
Source: `Miko0085/katyamolinarealty`, GitHub `main`, HEAD `c76bbc3ef478d138940217459b6cb916dc6d4451` (`SERVICE-CONSOLIDATION-001: align static navigation with canonical sections`). The audited source was the release snapshot for this exact SHA; the snapshot contains no `.git` metadata. All changes described here are local to that isolated copy. The GitHub branch and published prototype were not modified.

## Outcome

Static link/resource checks and the local route-level browser smoke passed. One current design defect and one stale regression test were corrected in the isolated copy. The result is a technical audit checkpoint, not owner visual acceptance or production SEO readiness.

## Findings and remediation

| Priority | Finding | Evidence / disposition |
|---|---|---|
| P2 — design-system conflict | Global `.photo-hero` and campaign hero rules rendered transparent, white-outlined CTA buttons, contradicting the latest owner override for a light filled capsule with violet text. | Updated the common design-system override and campaign rule. Browser-computed styles pass for 20 CTAs across 33 relevant routes in normal, hover and keyboard `:focus-visible` states; capsule geometry remains unchanged across states. Local only. |
| P2 — regression test stale | Four regression cases expected legacy `.quick-inquiry[style*=background]` and a remote image background. Runtime pages now use the approved shared `.mol-lead-section` component with paper background, so the test no longer described the page contract. | Updated the four checks to assert the shared form exists and states that no information is collected/sent. Existing component was not reverted. Local only. |
| P2 — SEO production gaps | All 247 routes carry `noindex`; 71 content routes lack a meta description and 76 routes lack a canonical. No `sitemap.xml` is present. `robots.txt` says `Allow: /`; as a GitHub project subpath it is not site-wide origin policy. | Current noindex is appropriate for the unapproved prototype and remains intact. Do not add production canonicals/sitemap until the canonical production hostname and indexing authorization are decided. |
| P2 — exact display typography unavailable | Outfit is self-hosted; Aida Light is only declared through `local()` and was not found in the repo or checked Windows font locations. | No commercial font was copied. The CSS keeps Aida as the approved display face; local rendering falls back where Aida is unavailable. Pixel-perfect typography acceptance remains open. |
| P2 — asset provenance incomplete | Source snapshot does not document rights-holder/source for local photography, logo/graphic SVGs and yacht/demo illustrations. 143 unique YouTube thumbnail URLs are referenced remotely. | Created the register and SHA-256 inventory. No images were removed, copied, or altered; pending rights are a separate production gate. |
| P3 — external dependencies unverified | 2,481 external HTML references were inventoried. Their live HTTP status, destination content, tracking behavior, and terms were not exhaustively probed. YouTube thumbnails remain remote. | No claim of external-link availability. Follow-up can deduplicate by URL/host and verify destinations without crawling the same link per page. |

No confirmed broken local links, file references, anchors, or redirects were found. An initial draft checker briefly flagged three B2B redirect fragments because it evaluated IDs before parsing the target page; browser verification showed all three targets existed, and the corrected checker reports zero invalid redirects.

## Verification

- Static HTML QA on all 247 root routes: 220 content routes, 27 redirect routes; zero missing local files, broken anchors, duplicate IDs, missing alt text, incorrect H1 counts, missing `noindex`, or invalid redirect targets. The earlier baseline scanner counted 19,923 local `href`/`src` and 2,481 external references; the independent enhanced scan counted 19,815 local and 2,481 external references while also inspecting `srcset` and CSS `url()` (3 CSS URLs, all resolving). The counts differ because the scanners normalize/collect references differently; neither reported a missing local target. No root-absolute HTML resource paths were found.
- Chromium local route QA: 1,014 route/viewport inventory cases: 906 rendered-page cases and 108 redirect-source inventory cases. All 247 HTML routes were checked at 1920, 1440, 390, and 375 px; 13 representative routes were additionally checked at 759 and 761 px. There were zero confirmed HTTP, H1, horizontal-overflow, or JavaScript failures. The first run recorded 116 local request-failed events while rapidly navigating; replay isolated only five `net::ERR_ABORTED` navigation cancellations, with no missing files or HTTP errors. The audit classifies the result as `PASS_WITH_NAVIGATION_CANCELLATIONS`, not a zero-raw-event run. External requests were intentionally blocked in this deterministic route sweep.
- Functional smoke: 6/6 PASS — combined real-estate filters; yacht search/reset; Home preview form reports non-transmission and makes no POST/PUT request; mobile yacht submenu; Aviation absent from the global navigation; shared inquiry component regression on four routes.
- Photo Hero CTA computed-style check: 33 relevant source routes / 20 buttons; normal, hover and keyboard `:focus-visible` states use paper fill, violet text and capsule radius, with unchanged width/height/radius.
- Existing JS source syntax audit: 19/19 scripts PASS. New QA scripts pass `node --check`.
- Screenshots: full-page Home, Buy, Yachts for Sale, Viceroy project, and Contact at 390 and 1440 px (10 captures). In addition, 143 actual Video Details routes were captured at 390 and 1440 px (286 captures); eight `video-*.html` meta-refresh aliases were excluded. The prior `video-short-yacht.html` overflow was a redirect-capture race: it redirected to `videos.html`, whose actual 375/390/1440/1920 viewport checks report no overflow. Image decode and 4 Viceroy CDN image spot-checks passed. These are evidence captures, not pixel-diff comparisons against approved Figma screenshots.

Classification: `LOCAL_REAL_E2E_PASS` for the listed local paths and synthetic interactions only; `EXTERNAL_INTEGRATION_NOT_TESTED` for the full external-link inventory. The actual external availability check is limited to image responses recorded in screenshot runs and four Viceroy CDN URLs. The full test-runner workflow, all seven requested design breakpoints across every page, physical devices, and human visual approval are not certified by these checks.

## Open decisions / acceptance limits

1. Confirm the production canonical hostname and the explicit date/conditions for ending noindex. Until then keep every prototype route noindex and do not generate a production sitemap.
2. Confirm rights/source and allowed use for assets listed in `ASSET-LICENSING-REGISTER.md`; obtain Aida Light file and webfont license before packaging it.
3. Review the ten desktop/mobile screenshots manually. The audit did not claim exact visual parity for all 247 routes or all seven widths.
4. Decide whether to promote the local CSS/test/doc corrections into an actual checked-out HTML repository after reviewing the diff. No branch, commit, push, PR, or GitHub API write was performed.

## Evidence files

- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/static-audit.json`
- `artifacts/qa/global-static.json` (existing baseline scanner output)
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/static-audit-console.json` (enhanced scanner summary)
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/functional-smoke.json`
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/screenshots.json`
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/external-media-smoke.json`
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/browser-results.json`
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/browser-results-classification.json`
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/failed-request-diagnostic.json`
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/photo-hero-computed.json`
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/video-screenshot-manifest.json`
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/asset-licensing-inventory.json`
- `artifacts/qa/MOLINA-GLOBAL-AUDIT-001/screenshots/`
- `ASSET-LICENSING-REGISTER.md`

This prototype snapshot has no `docs/PROGRESS.md`, `docs/TASKS.json`, or `docs/BLOCKERS.md`; the existing `GLOBAL-QA-MATRIX.md` was updated. No files in the main `MOLINA GROUP` repository, WordPress, Frappe, OneChat, Docker, databases, or Redis were changed.
