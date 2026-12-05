# Home H — owner review
Brand hero, compact linked services line before CTA, six visual categories, Business & Partnerships, About MOLINA Group, Luxury Portrait inquiry, shared Footer. No blog, no valuation teaser, no How can we help, no redundant anchor strip. Mobile two-column category grid. Review-only cover chooser below footer. Existing assets only: generated cover library not uploaded; default yacht photo placeholder. Aviation future only. Existing pages unchanged. Noindex. Static local targets checked; browser and Pages deployment pending.

Home H v36: full viewport minimum height (100svh with 100vh fallback), centered text and CTA, responsive vertical gaps. Existing cover fallback remains until clean approved binary artwork can be uploaded. Local cover chooser retained. Browser QA pending.

## v37 Design System audit
Removed local H1 and body size/leading overrides, mapped category titles to approved Second Subhead role (19–24px) for the approved two-column mobile grid, business cards retain Subhead, body descriptions use Body Medium, hero subtitle Body Large. Service line uses shared small body size with UI nav weight. Shared grid, radius, divider and spacing tokens. Full-height centered hero and form-only CTA retained. Added five computed-style/geometry cases per browser with screenshots. Aida licensed font and approved cover upload remain pending. No claim of browser PASS before CI results.

## v38 — daylight cover
Mobile/portrait uses the last approved clean artwork (941×1672); landscape desktop uses the earlier daylight companion artwork (1600×800) to avoid cropping out yacht, aircraft or villa. Both are generated editorial compositions, not verified documentary Miami photography. WebP blobs checked against local Git SHA-1; no embedded text/logos. Existing layout unchanged. Responsive image selection tests added; deployment/browser results pending.

## HOME-FINALIZATION-001 — owner approved
Home H promoted to canonical index.html. Approved composition, imagery, six service cards, seven hero links, B2B sections, founder and form retained. Removed only the review-only cover chooser and its JS from canonical Home; preview-home-h.html retained for reference. Old #home, #contact and #quick-inquiry fragments resolve to the main section or current inquiry. Noindex and demo no-transmission form remain, not a production launch. Existing EN copy unchanged; partial ES/RU notice is displayed below hero until new homepage translations are completed. Static preflight: 46 unique HTML destinations, 18 local resource paths, 10 explicit anchor targets, zero missing paths. External social/contact availability unverified. Browser QA and deployment pending at commit.


## HOME-H-039 — shared Photo Hero height and overlay
Owner correction: Home H now uses the same responsive minimum height and scrim as ordinary Photo Hero pages (desktop clamp 520px / 90svh / 1000px; mobile clamp 460px / 82svh / 760px). Existing daylight desktop/mobile artwork, copy, service links and CTA retained. Content may extend beyond the shared minimum on short viewports to prevent clipping. Shared tokens preserve the other pages' existing appearance. Canonical and review pages use v39 stylesheet URLs; browser tests compare computed height and overlay with Viceroy. Browser QA and deployment not yet verified.
