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
