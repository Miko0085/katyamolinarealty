# Prototype localization — initial rollout

Locales: en-US (default), es-419 (Latin American Spanish), ru-RU.
The shared translation catalog and legacy switch are in assets/i18n.js (loaded by assets/site.js). Existing ?lang=en/es/ru links continue to work, and selection persists on the same origin. No external translation API is used.

L10N-001-A adds static locale routes for the three review pilots: existing root routes remain English, while /es/ and /ru/ contain Spanish and Russian HTML. The deterministic generator at scripts/build-localized-pilots.mjs uses the same catalog as the legacy runtime translator. Main page copy is therefore present in HTML without JavaScript; JavaScript remains responsible for existing interactions and the shared language switcher. Do not expand the static route set until the owner approves the Home, Investments and Contact examples.

Initial translated content scope: index.html, real-estate.html, yachting.html, aviation.html, investments.html, partnerships.html, private-client.html, academy.html, about.html, contact.html, yacht-charter.html, private-jet-charter.html, sell.html, developments.html, blog.html, articles.html, videos.html, developer-representation.html, development-marketing.html, sales-team-management.html, realtor-collaborations.html, luxury-brand-partnerships.html.

Other pages retain English main content with a localized notice, including property search/detail, individual development detail pages, articles and video detail pages. Shared header/footer are localized where the shared script is used. Brand/project names, contact details, and addresses remain as supplied. Legal translations are draft translations, not approved MLS language.

Spanish uses neutral Latin American usage; no independent native-speaker review yet. English source is preserved, except the homepage CTA grammar fix. This is a prototype, not a production localization or SEO solution. Keep existing noindex and demo forms.

## Second rollout

Translated article bodies, video detail page interface and all three sample yacht detail pages into Spanish and Russian. No video audio or transcripts were generated. Pages: journal-miami-buyers-guide.html, journal-branded-residences-guide.html, journal-yacht-acquisition-guide.html, journal-investment-checklist.html, journal-miami-video-library.html, video-brickell.html, video-investment.html, video-market.html, video-miami-reference.html, video-waterfront.html, video-yachting.html, yacht-details.html, yacht-flybridge.html, yacht-sport.html. Language selector placed before the contact CTA on desktop and before the mobile menu. Remaining property and individual development pages still display the explicit English-content notice. Browser acceptance and native Spanish review remain pending.

## QA-004 — current navigation and catalogues
Added ES/RU interface terminology for yacht and property filters, menus and broker actions; updated canonical yacht route list. Partial translation notices remain on changed hubs and yacht pages. Full content translation and browser acceptance are not claimed.

## HOME-FINALIZATION-001
Canonical Home H replaces previous English homepage composition. Existing translated terms remain, but the new copy requires full ES/RU translation and review; index is marked partial with a notice after the hero. No other translation content changed.


## SERVICE-CONSOLIDATION-001
Investments, Media & Partnerships and Private Client rewritten in English. Marked partial for ES/RU; existing global translations retained. Five former standalone B2B routes now redirect to the relevant Partnerships section. Complete new service copy translations remain pending.

## L10N-001-A — shared architecture and three-page pilot

**Status:** implemented locally for owner review; no mass rollout and no publication.

- Canonical examples: `/es/index.html`, `/ru/index.html`, `/es/investments.html`, `/ru/investments.html`, `/es/contact.html`, `/ru/contact.html`.
- The English root versions link to their matching language routes with hreflang metadata. Locale pages set `lang="es-419"` / `lang="ru-RU"` and include reciprocal alternate-language links.
- The existing source-text dictionary remains the single translation catalog. `node scripts/build-localized-pilots.mjs` regenerates pilot HTML; `node scripts/build-localized-pilots.mjs --check` verifies generated output is current.
- The shared language selector routes these three pilots to static locale URLs; existing pilot links with `?lang=es|ru` resolve to the corresponding static route. Other routes retain their `?lang=` behavior. No page-specific translator or external translation service was added.
- All pilot variants retain `noindex, nofollow, noarchive`; forms remain design-only and do not collect or send submissions. Pilot form copy, dynamically inserted fields and validation/status messages use the shared locale catalog. PHONE-002 keeps its country selection independent of the UI locale; the live country provider was throttled during the latest verification, so automatic IP detection remains externally unverified.
- Navigation hub links created by the shared script resolve to root routes from nested locale folders. The selected locale continues through the existing same-origin language preference on routes not yet in the static pilot set.
- Spanish and Russian pilot text is machine-authored draft copy and requires owner/native-speaker review. Legal/IDX wording remains a draft translation, not approved MLS language.
- Scope deliberately excludes all other page families. MEDIA-001, production indexing and WordPress remain out of scope.
