# Prototype localization — initial rollout

Locales: en-US (default), es-419 (Latin American Spanish), ru.
The switch is shared across pages using assets/site.js and assets/i18n.js. Selection persists on the same origin in localStorage and can be requested by ?lang=en/es/ru. No external translation API is used. Existing URLs and assets remain in place.

Initial translated content scope: index.html, real-estate.html, yachting.html, aviation.html, investments.html, partnerships.html, private-client.html, academy.html, about.html, contact.html, yacht-charter.html, private-jet-charter.html, sell.html, developments.html, blog.html, articles.html, videos.html, developer-representation.html, development-marketing.html, sales-team-management.html, realtor-collaborations.html, luxury-brand-partnerships.html.

Other pages retain English main content with a localized notice, including property search/detail, individual development detail pages, articles and video detail pages. Shared header/footer are localized where the shared script is used. Brand/project names, contact details, and addresses remain as supplied. Legal translations are draft translations, not approved MLS language.

Spanish uses neutral Latin American usage; no independent native-speaker review yet. English source is preserved, except the homepage CTA grammar fix. This is a prototype, not a production localization or SEO solution. Keep existing noindex and demo forms.
