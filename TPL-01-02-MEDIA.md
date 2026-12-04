# TPL-01 / TPL-02 — Blog, YouTube and Articles
Blog hub contains the same four draft articles and six video records as the respective catalogs. Shared cards, 16:9 thumbnails, format/topic/search filters and 4/3/2/1 grid. Canonical video details use video-*.html. No Shorts/Reels or transcript sections. TPL-01: heading, player, optional verified chapter sidebar (hidden for all current records because no verified timestamps), description, related contextual links, related videos, full Luxury Portrait lead form. TPL-02: heading, metadata pending if not supplied, cover, readable text, related articles and shared lead form. No fake authors, publication dates, durations, chapters, transcripts or video descriptions. Third-party player reference retained and labeled. All 13 hub/catalog/detail routes opt into Global Lead Forms, with article/video context stored as local data attributes for future CRM integration. Real video import from local WordPress and editorial approval pending. Browser QA pending.

## TPL-01 WordPress reference revision
Video detail only: violet H1, compact metadata and outlined Copy page link; 2:1 player/chapter columns when verified chapters exist, full-width player otherwise; left-aligned description at 50% width, horizontal section dividers, compact related video cards (category/title/verified date and duration when available, otherwise explicit preview status), existing Luxury Portrait at bottom. Original YouTube thumbnail for the external reference; demo placeholders retained. No transcripts. Articles and catalogs unchanged in this revision. Browser QA pending.

Owner correction: remove Explore related content, speculative project/property links and inline Request consultation CTA from all video detail pages. Keep Description, Related Videos and the shared Luxury Portrait form.

Owner correction: preserve WordPress 2:1 player/chapter composition even for demo records with no verified chapters. Show explicit empty state, never fabricate clickable timestamps. Stack on mobile.

Owner correction: remove the video detail category/status overline above H1; keep factual source disclosure in metadata/description. Force content header to normal block flow, left-align title, metadata and share control. Align chapter heading top with video frame, removing sidebar top padding. Global H1 role unchanged.

Owner correction: remove the visible click-to-load explanation, external Open on YouTube link and successful Player ready message below the player. Preserve the click-to-load button, chapter controls and meaningful error feedback.

## Real video import — 2026-12-04
143 published records from supplied Dec 3 fixture, cross-checked against 143 thumbnail manifest entries. Static detail files retain fixture slugs except encoded emoji removed for safe file names, title, source description, original dates, duration, categories and valid original chapter markers; 4 related videos in same category. Catalog and Blog share all 143 videos; four existing draft articles remain. Thumbnail URLs use manifest-listed hqdefault renditions for preview; exact bytes have not been independently recovered or verified for the HTML repository. Noindex and demo-only inquiry handling preserved. No transcript or speculative links. Browser and playback verification pending.

## TPL-02 Expert Editorial pilot — pending owner approval
Only journal-branded-residences-guide.html changed. Left-aligned global H1; truthful draft metadata; illustrative cover; static semantic article body, takeaway list, H2/H3 sections, project research table, optional native FAQ, sources/verification note; 2:1 sidebar with real anchor navigation and existing related video; mobile contents precede prose; related articles and shared Luxury Portrait preserved. Expanded sample copy requires editorial review. No invented author/date, pricing, statistics, citations or JSON-LD claiming a published article. Production canonical, verified author/date schema, hreflang and indexing remain launch gates. Other article routes unchanged. Browser QA pending.

## VIDEO-SEO-001
See VIDEO-SEO-001.md and artifacts/qa/video-seo-001.json. Supersedes click-only embed implementation for the noindex preview; production consent and final-domain indexing gates remain open.
