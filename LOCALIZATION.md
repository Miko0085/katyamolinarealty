# Prototype localization — initial rollout

Locales: en-US (default), es-419 (Latin American Spanish), ru.
The switch is shared across pages using assets/site.js and assets/i18n.js. Selection persists on the same origin in localStorage and can be requested by ?lang=en/es/ru. No external translation API is used. Existing URLs and assets remain in place.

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
