# MOLINA Design System — prototype rollout

Date: 2026-12-04. Source: existing WordPress MOLINA Design System, original guideline hierarchy as transcribed in that document, ADR-019/034/035/036 and WF004. Owner authorized starting without a new independent verification of the original PDF or local WordPress runtime.

## Scope

`assets/molina-design-system.css` is the shared public presentation implementation. The shared stylesheet is now linked after page-specific styles on 76 content routes, following owner feedback on the three reference pages. The four redirect stubs and Aviation / Private Jet Charter are excluded. Existing content, navigation, SVG logos and noindex remain intact. No PHP, Gutenberg, database settings or WordPress infrastructure are transferred. The original three reference pages remain the design baseline. Further template-specific visual review is required.

## Typography

| Role | Family | Weight | Size | Leading | Tracking |
|---|---|---:|---|---:|---|
| H1 | Aida Light | 300 | clamp(44px,28px + 3.2vw,96px) | 1 | 0 |
| H2 | Outfit | 500 | clamp(32px,22px + 2vw,60px) | 1.1 | 0 |
| H3 | Outfit | 500 | clamp(26px,18px + 1.4vw,48px) | 1.2 | 0 |
| Subhead | Outfit | 400 | clamp(22px,16px + .9vw,34px) | 1.3 | 0 |
| Second Subhead | Outfit | 400 | clamp(19px,15px + .45vw,24px) | 1.3 | 0 |
| Body Large | Outfit | 300 | clamp(17px,15px + .25vw,20px) | 1.5 | 0 |
| Body Medium | Outfit | 300 | 16px | 1.5 | 0 |
| Body Small | Outfit | 300 | clamp(12px,11px + .1vw,13px) | 1.5 | 0 |
| Overline | Outfit | 400 | clamp(12px,11px + .25vw,16px) | 1 | .1em |
| Caption | Outfit | 700 | 12px | 1.5 | .1em |

Overline and Caption uppercase; heading roles are distinct from semantic tags. UI roles retain component sizes; navigation/input/label/control weight 400, button/price 500, emphasis 600. Compact property-card titles are 16px by documented exception.

## Fonts and languages

Outfit is self-hosted from the official Google Fonts repository, under SIL OFL 1.1. Upstream font blob: 466d6245f9582df39bf73da91a8b3c938fd061cd. License blob: 723cd447edee83ed3bb07c3343f478d352aa7440. The unmodified variable TTF is used in this pilot; WordPress uses WOFF2. Aida Light remains the approved H1 typeface. HTML-FONT-001: the owner confirmed permission from the rights holder for public repository distribution and website use; the original OTF files are stored in `assets/fonts/`. The normal 300 face is self-hosted via `url("fonts/Aida-Light.otf") format("opentype")`. The supplied `Aida-LightItalic.otf` is retained unmodified and is not newly activated by this normal-face hotfix. No font conversion or typography token changes. The existing guideline fallback is Helvetica Neue / Helvetica / Arial / sans-serif. Russian uses that fallback for both roles; Spanish is intended to use brand fonts. Actual browser font rendering and language coverage have not been independently verified in this pilot.

## Palette / layout / shape

Violet #4105F2; red #F20540; paper #F5F5F5; ink #383838; gray #54565A. Full-width canvas; gutters clamp(25px, calc(4vw + 5px), 101px), 25px at <=760px (owner-approved update 2026-12-04); grid gap clamp(12px,1.5vw,24px). Local readable measures remain permitted. Navigation breakpoint 1100px and stacked hero CTA breakpoint 650px remain the target; existing component geometry is not fully remediated by this pilot. Buttons capsule; inputs/cards 8px; media/dropdowns 4px; mobile nav 8px; modal 12px; full-bleed bands 0px. Use shared tokens, not alternative palettes, local heading clamp sizes or negative tracking. Preserve existing layout and interaction decisions unless owner approves changes.

## Latest owner decisions

Hybrid agent profile; Information composition for separate Property Details and Development Details templates; Rent filters + grid (WordPress reference); full contextual lead forms; latest HTML SVG; Aviation unchanged; one Viceroy reference with authorized images/neutral placeholders; Yachts Hub + Sales + Charter + Brokerage + unified Sale/Charter detail, clearly marked demo records. These remain subsequent implementation items except the shared typography pilot. No production deployment or real lead submissions are authorized here.

## Verification status

This is a first implementation checkpoint, not a browser or visual acceptance report. Verify computed sizes, actual rendered fonts, overflow, responsive geometry, and EN/ES/RU before expanding to all routes. Aida publication permission was confirmed by the owner for HTML-FONT-001; browser verification and any existing third-party photography rights remain separate launch gates.

### Full-bleed section rule (owner feedback 2026-12-04)
Photo hero covers, full-width Quick Inquiry and CTA background bands extend to both viewport edges; no white side strips. In a shared gutter wrapper cancel the same responsive gutter with negative inline margins and auto width. Do not use 100vw (scrollbar overflow risk). Keep internal text, forms and controls inset by the shared gutter or a larger component-local readable measure. Ordinary content and cards retain their gutters. Header and footer bands remain full width.

### Centered hero composition (owner feedback 2026-12-04)
Use Home as the reference for photo-cover heroes: centered overline, H1, subtitle and CTA; centered single-column message, balanced line breaks, full-bleed image and vertical dark overlay. Photo Hero CTA uses a light filled capsule with violet text in every state; transparent/outlined Photo Hero CTAs are not allowed per the latest owner override. Apply this principle to Information, Editorial and future public photo heroes. Conversion landing retains its separate lead-form column; its message is centered within its column. Ordinary body copy, specifications, tables and forms retain readable alignment. The shared campaign stylesheet implements this for existing campaign routes; remaining legacy templates must inherit the same rule during rollout. Do not change agent-profile identity composition or ordinary content alignment by this rule.

## Rollout checkpoint — 2026-12-04
- Static stylesheet links: 73 new, 3 existing; 4 redirect stubs unchanged; 2 Aviation routes unchanged.
- Full-bleed margins cancel the shared gutter only inside known gutter-bearing main wrappers.
- Catalogue, article, video and UI role mappings share the same type tokens.
- Source checks only: no rendered-browser or multilingual acceptance claimed. Property Details, Rent Search, full lead forms and yacht architecture are separate implementation steps.

## Global breadcrumb and heading consistency — owner correction
Direct page breadcrumb: 12px rule inset, 32px gap to first content block (24px on mobile). Photo hero to breadcrumb: 24px (20px mobile). Remove accumulated first-section top margin/padding, including nested intro/catalog/detail headers. Preserve later section spacing. Canonical main-content H1/H2/H3 use existing global tokens, with explicit card/advisor/utility exceptions. H2 in article/video prose and related sections now uses H2 instead of H3 unless explicitly assigned another role. CSS cascade guard is transitional; legacy declarations remain for rollback. Aviation routes still excluded per prior owner decision. Source-level review only; rendered geometry and font metrics require browser QA.

## DS-002 — Global Design System Consolidation (2026-12-04)

**Status:** source-level consolidation; no redesign or visual approval implied. Existing typography, palette, global gutters, breadcrumb rhythm, header/hero behavior and responsive breakpoints remain unchanged. The earlier route count (76) predates the 143 real video pages and is historical.

### Shared spacing and layout contract

- Use the existing spacing vocabulary: 4, 5, 7, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40 and 48 px, exposed as `--mol-space-N`. This is a migration inventory, not a newly imposed uniform scale; do not round existing values. Component-specific fluid geometry remains permissible.
- Breadcrumb: existing 32/24 px content gap, 24/20 px hero inset, 12 px rule inset. No compounded first-section padding. Hero headings retain centered composition; informational Video Details and the Expert Editorial pilot use left-aligned content headers, normal block flow and violet H1. Navigation header remains a separate component.
- Layout primitives: `--mol-columns-content-aside` (2:1), `--mol-columns-equal` (1:1), four/three/two/single card columns, `--mol-columns-align` (start). Apply by component; never impose a universal two-column layout.
- Preserve different fluid column gaps: video `clamp(20px,2.4vw,48px)`; editorial `clamp(24px,4vw,80px)`; lead base `clamp(24px,5vw,80px)`; Luxury Portrait `clamp(24px,4vw,64px)`. Sidebar and form/portrait align to the top, not vertical center.
- Responsive rules stay at the existing values: media/editorial and property List collapse at 900px; lead form at 760px; card grid 4/3/2/1 at 1100/760/520px. CSS custom properties are not used in media query conditions.
- Shared readable widths: editorial 76ch, video description 86ch with 50% desktop width; both expand at their existing mobile breakpoint. Video and media cards use 16:9, editorial cover 16:7, portrait 4:5, mobile article cover 4:3.
- Section divider `--mol-divider` = 1px solid #d6d6d6; soft divider #ddd; existing field border #ccc. Keep existing borders where different. Outline button padding 10px 18px; chapter control padding 12px 16px. Existing colors, corner radii and interaction states preserved.
- Video title-to-meta spacing 24px, metadata row spacing 8px, header bottom 24px, chapter heading bottom 16px. Expert Editorial retains pilot-specific title margins 12/18px and header bottom 28px. These are distinct template recipes, not interchangeable global margins.
- Luxury Portrait remains the shared lead component: equal columns, form first, advisor portrait second, top-aligned, 12px form radius, 8px fields, violet capsule submit, mobile stack; no social icons or profile button. Do not copy its CSS into individual pages.
- Media cards, property cards and Agent Directory retain their existing typography and dimensions, including the documented compact property-card exception. TPL-02 remains a pilot awaiting owner approval; no rollout or content changes in DS-002.

### Implementation ownership

`assets/molina-design-system.css` owns shared values and global rules. `media-library.css`, `video-detail.css`, `expert-editorial.css`, `lead-forms.css`, `property-information.css`, `property-catalog.css`, and `agents.css` consume shared tokens while retaining their existing selectors and cascade positions. Do not move scoped selectors to an earlier stylesheet just to deduplicate them; the resulting priority change can alter rendering. New shared components should consume this contract. Other legacy templates are deferred to final visual/responsive QA.

### Validation

All migrated CSS compared against the pre-change version after recursively expanding the new tokens and normalizing whitespace. Declaration values, selectors, order and media queries remain equivalent. No HTML, JS, SEO, font binaries, content, or WordPress changes. Aviation excluded. Browser computed-style comparison and visual regression remain outstanding; source equivalence does not replace rendered QA. See `artifacts/qa/ds-002.json`.

### Article hero — owner correction
TPL-02 uses the shared full-bleed photographic hero (same geometry, overlay and responsive behavior as Investments). Unique H1 centered in white with original category and lead; no duplicate article title or cover in body. Breadcrumb follows hero; body text and sidebar remain left aligned. No required hero CTA for editorial pages. Video Details remains unchanged with left-aligned H1 and no photographic hero. Article body recipe remains pending final approval.

## DS-003 — Global Layout Components
Shared static header/footer source templates and deterministic build-time generator introduced. Preserve existing layout variants and JS interactions. See DS-003-GLOBAL-LAYOUT.md for scope and pending full sweep.

### TPL-02 rollout
Expert Editorial body and approved Photo Hero are now shared across all four article details. Optional editorial blocks depend on real available content; no empty side-video, sources or FAQ components. Short articles use the same content/aside layout with section anchors. See TPL-01-02-MEDIA.md.

### TPL-05 pilot — project information and Gallery Slider
Reusable project-information and project-gallery assets introduced. Existing global photo hero and Luxury Portrait retained. Gallery uses static image markup, scroll snap, thumbnails, arrows, counter and native dialog. Floor plans and other optional blocks require actual content. Viceroy original concept only; no current offer. See TPL-05-NEW-DEVELOPMENT.md.

### Yachts Hub pilot
Shared hero and lead form, service cards and illustrative featured yacht cards. See YACHTS-ARCHITECTURE.md.
