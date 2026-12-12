# Bridge Miami REALTORS IDX — HTML pilot (manual deploy)

Status: implementation on feature branch only. NOT deployed or connected to production. Requires Cloudflare Pages Functions and secret configuration.

## Architecture
- Existing HTML Buy/Rent pages and demo catalogue remain unchanged by default.
- `functions/api/idx/listings.js` runs on Cloudflare Pages and calls the Bridge RESO API using a **server-side secret**.
- `assets/bridge-idx-live.js` replaces demo cards with live MLS cards only after successful same-origin response.
- The pilot displays the **first 12 active residential sale or lease listings**; it does **not** yet provide full IDX search, map, paging, property-detail pages or lead capture.
- Live mode suppresses the prototype map and demo filters to avoid showing misleading or fictitious listing information.
- If the endpoint is not enabled, demo listings remain clearly labelled as sample inventory. No secret is ever sent to the browser.

## Required safety check BEFORE publicly enabling live MLS cards
1. Confirm the approved Miami REALTORS IDX agreement permits the intended public display, images, broker attribution and URL/domain.
2. Verify official required MLS disclosures, attribution format/logo, update frequency, media display and advertising restrictions. Current pilot copy/attribution is preliminary, NOT a certification of compliance.
3. Confirm handling of `MIAMIRE_OkToAdvertiseList` versus IDX flags with MLS rules; the default proxy filters `StandardStatus=Active`, `IDXParticipationYN=true` and `InternetEntireListingDisplayYN=true`, but those fields alone do not prove every display rule.
4. Only then enable `IDX_PUBLIC_ENABLED=true`. Do not enable this for `molinagroup.co` until the compliance check is complete.

## Local Pages test (Mac)
```bash
git switch feat/bridge-idx-html-poc
# Create .dev.vars locally (gitignored; DO NOT COMMIT):
# BRIDGE_SERVER_TOKEN=...
# IDX_PUBLIC_ENABLED=true
npx wrangler pages dev .
```
Then inspect `http://localhost:8788/api/idx/listings?mode=buy` and `?mode=rent` and open `/buy.html` and `/rent.html`. Use temporary local tokens only; don't paste them into logs or tickets. When finished, unset/delete local secrets as appropriate.

## Manual Cloudflare Pages deployment
Cloudflare Pages **Direct Upload with Wrangler** supports Pages Functions in `functions/` when that folder exists next to the uploaded folder. Browser drag-and-drop Direct Upload does NOT support Functions. See:
https://developers.cloudflare.com/pages/get-started/direct-upload/
https://developers.cloudflare.com/pages/functions/get-started/

With the correct Pages project selected:
```bash
npx wrangler pages secret put BRIDGE_SERVER_TOKEN --project-name YOUR_PAGES_PROJECT
# Enable ONLY AFTER IDX publication compliance is signed off:
npx wrangler pages secret put IDX_PUBLIC_ENABLED --project-name YOUR_PAGES_PROJECT
# Enter 'true' when prompted, only after clearance.
bash scripts/build-idx-pages.sh
npx wrangler pages deploy dist --project-name YOUR_PAGES_PROJECT
```
Use `IDX_PUBLIC_ENABLED=false` (or leave unset) until approval. Keep automated GitHub deployment disabled; run the manual deployment command only for a selected, reviewed commit. The build script creates the public-only `dist/` folder and excludes project documentation, raw data, repository files, and any local secrets. Pages Functions remain in the root `functions/` directory and are picked up by Wrangler.

## Expected smoke tests
- Without `IDX_PUBLIC_ENABLED=true`, `GET /api/idx/listings?mode=buy` returns 503 and Buy/Rent remain labelled **Sample inventory**.
- With valid secrets and approved display, endpoint returns JSON `source`, `mode`, `listings`, no `BRIDGE_SERVER_TOKEN`.
- Listed results have `StandardStatus=Active`, `IDXParticipationYN=true` and `InternetEntireListingDisplayYN=true` from provider filter.
- No archived/Closed/Rented record is shown as Active.
- Source listing IDs and broker names appear in live cards.
- Live cards link to contact inquiry, NOT to fabricated demo property pages.
- Original GitHub Pages prototype remains on demo data; adding a commit does not publish it to the official Cloudflare site.

## Known limitations / follow-up
- Filters and sorting currently apply only to static demo mode; live mode intentionally hides them.
- No live geographic map, detail pages, pagination, caching policy or advanced metadata.
- Initial fetch may have high latency and is a small proof-of-connection, not a fully optimized production IDX integration.
- Bridge token and Cloudflare project access were not available in the code-review environment, so no live endpoint test or deployment was performed.
