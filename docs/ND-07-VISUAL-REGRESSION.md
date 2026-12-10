# ND-07 Visual Regression

This read-only workflow compares actual Chromium screenshots from the pinned candidate reference 69868e2c8c732f6b8c0c7f5080931cc1e786ac58 and the current feature branch, in the same environment (Ubuntu 24.04, Playwright 1.51.1). It does not publish or modify the site.

Reference status: REVIEW_REQUIRED. A successful comparison does not imply design approval. Review the reference/candidate PNGs and index.html in the nd07-visual-review Actions artifact before an explicit approval changes the pinned reference and status. Never update the reference automatically to hide failures.

Coverage: all 85 active projects, the historical page and both catalogues at 1440x900 and 390x844, plus selected content sections. Viewport captures, not full-page screenshots. Actual R2 image loads, local resources; third-party maps/analytics blocked. Functional Chromium/WebKit coverage remains in ND-07 final catalogue QA. Visual comparisons use Chromium only for the initial stable reference. Pixelmatch color threshold 0.1, maximum changed pixel ratio 0.1%; anti-aliasing differences excluded. Differences and errors fail the run; all nonzero pixel differences have diff PNGs. Small accepted differences and masked third-party content still require review. No automatic release or baseline approval.

Artifact includes report.json, index.html, reference/, candidate/, diff/. Keep approved reference SHA and review artifact separately; artifact retention is 14 days. Recreate reference images from the same pinned revision to avoid cross-run OS/browser rendering differences.
