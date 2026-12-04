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

Outfit is self-hosted from the official Google Fonts repository, under SIL OFL 1.1. Upstream font blob: 466d6245f9582df39bf73da91a8b3c938fd061cd. License blob: 723cd447edee83ed3bb07c3343f478d352aa7440. The unmodified variable TTF is used in this pilot; WordPress uses WOFF2. Aida Light remains the approved H1 typeface; only local installed Aida is referenced until a licensed webfont is supplied and public distribution rights are confirmed. No Aida binary is committed or converted. The existing guideline fallback is Helvetica Neue / Helvetica / Arial / sans-serif. Russian uses that fallback for both roles; Spanish is intended to use brand fonts. Actual browser font rendering and language coverage have not been independently verified in this pilot.

## Palette / layout / shape

Violet #4105F2; red #F20540; paper #F5F5F5; ink #383838; gray #54565A. Full-width canvas; gutters clamp(25px, calc(4vw + 5px), 101px), 25px at <=760px (owner-approved update 2026-12-04); grid gap clamp(12px,1.5vw,24px). Local readable measures remain permitted. Navigation breakpoint 1100px and stacked hero CTA breakpoint 650px remain the target; existing component geometry is not fully remediated by this pilot. Buttons capsule; inputs/cards 8px; media/dropdowns 4px; mobile nav 8px; modal 12px; full-bleed bands 0px. Use shared tokens, not alternative palettes, local heading clamp sizes or negative tracking. Preserve existing layout and interaction decisions unless owner approves changes.

## Latest owner decisions

Hybrid agent profile; Information composition for separate Property Details and Development Details templates; Rent filters + grid (WordPress reference); full contextual lead forms; latest HTML SVG; Aviation unchanged; one Viceroy reference with authorized images/neutral placeholders; Yachts Hub + Sales + Charter + Brokerage + unified Sale/Charter detail, clearly marked demo records. These remain subsequent implementation items except the shared typography pilot. No production deployment or real lead submissions are authorized here.

## Verification status

This is a first implementation checkpoint, not a browser or visual acceptance report. Verify computed sizes, actual rendered fonts, overflow, responsive geometry, and EN/ES/RU before expanding to all routes. Font asset publication approval for Aida and any existing third-party photography rights remain separate launch gates.

### Full-bleed section rule (owner feedback 2026-12-04)
Photo hero covers, full-width Quick Inquiry and CTA background bands extend to both viewport edges; no white side strips. In a shared gutter wrapper cancel the same responsive gutter with negative inline margins and auto width. Do not use 100vw (scrollbar overflow risk). Keep internal text, forms and controls inset by the shared gutter or a larger component-local readable measure. Ordinary content and cards retain their gutters. Header and footer bands remain full width.

### Centered hero composition (owner feedback 2026-12-04)
Use Home as the reference for photo-cover heroes: centered overline, H1, subtitle and CTA; centered single-column message, balanced line breaks, full-bleed image and vertical dark overlay, outlined white hero buttons. Apply this principle to Information, Editorial and future public photo heroes. Conversion landing retains its separate lead-form column; its message is centered within its column. Ordinary body copy, specifications, tables and forms retain readable alignment. The shared campaign stylesheet implements this for existing campaign routes; remaining legacy templates must inherit the same rule during rollout. Do not change agent-profile identity composition or ordinary content alignment by this rule.

## Rollout checkpoint — 2026-12-04
- Static stylesheet links: 73 new, 3 existing; 4 redirect stubs unchanged; 2 Aviation routes unchanged.
- Full-bleed margins cancel the shared gutter only inside known gutter-bearing main wrappers.
- Catalogue, article, video and UI role mappings share the same type tokens.
- Source checks only: no rendered-browser or multilingual acceptance claimed. Property Details, Rent Search, full lead forms and yacht architecture are separate implementation steps.

## Global breadcrumb and heading consistency — owner correction
Direct page breadcrumb: 12px rule inset, 32px gap to first content block (24px on mobile). Photo hero to breadcrumb: 24px (20px mobile). Remove accumulated first-section top margin/padding, including nested intro/catalog/detail headers. Preserve later section spacing. Canonical main-content H1/H2/H3 use existing global tokens, with explicit card/advisor/utility exceptions. H2 in article/video prose and related sections now uses H2 instead of H3 unless explicitly assigned another role. CSS cascade guard is transitional; legacy declarations remain for rollback. Aviation routes still excluded per prior owner decision. Source-level review only; rendered geometry and font metrics require browser QA.
