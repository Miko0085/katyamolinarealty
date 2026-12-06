# L10N-001-A — Pilot Publication Readiness

**Status:** `READY_FOR_OWNER_REVIEW`; pilot implementation and targeted local regression are complete. Publication and Git mutations have not occurred.

## Scope and architecture

- Three pages are available in English, Spanish (`es-419`) and Russian (`ru-RU`): Home, Investments and Contact.
- Root routes remain English. Static ES/RU HTML is generated from those sources by `scripts/build-localized-pilots.mjs` using the shared catalog in `assets/i18n.js`; the page body is therefore present without JavaScript.
- The legacy `?lang=` behavior remains. The language selector maps pilot routes to the same page in the selected locale and retains unrelated query parameters and fragments. The selected locale persists on the same origin when navigation reaches an untranslated route.
- Nested locale asset paths are rooted correctly. Shared hub links resolve to the corresponding root route rather than nonexistent `/es/<route>` or `/ru/<route>` paths.
- Dynamic form fields, labels, placeholders, options, consent, preview status and validation copy are localized. PHONE-002 is not changed to infer a phone country from the selected UI language.
- All localized pages retain `noindex, nofollow, noarchive`. Forms remain preview-only; synthetic browser submissions created no POST requests.

## Local review URLs

Preview server: `http://127.0.0.1:4174/` (loopback only).

| Page | English | Spanish | Russian |
|---|---|---|---|
| Home | [English](http://127.0.0.1:4174/) | [Español](http://127.0.0.1:4174/es/) | [Русский](http://127.0.0.1:4174/ru/) |
| Investments | [English](http://127.0.0.1:4174/investments.html) | [Español](http://127.0.0.1:4174/es/investments.html) | [Русский](http://127.0.0.1:4174/ru/investments.html) |
| Contact | [English](http://127.0.0.1:4174/contact.html) | [Español](http://127.0.0.1:4174/es/contact.html) | [Русский](http://127.0.0.1:4174/ru/contact.html) |

## Targeted verification

| Check | Result |
|---|---|
| Syntax: `assets/site.js`, `assets/i18n.js`, `assets/lead-forms.js`, generator | PASS (`node --check`) |
| Generator deterministic check | PASS (`node scripts/build-localized-pilots.mjs --check`) |
| All six locale pages, first-party assets and images | PASS locally; CSS, JS, images and font faces loaded, no first-party 4xx/failed requests, no broken image; URLs did not resolve under `/es/assets/` or `/ru/assets/` |
| Header, footer, language selector | PASS in ES/RU; shared navigation labels and footer content localized |
| Responsive mobile navigation | PASS at 390 px; menu opens and disclosure group expands in ES/RU |
| Dynamically inserted form | PASS in ES/RU for labels, placeholders, select options, consent, validation and updated preview status |
| Preview form workflow | PASS on Investments and Contact in ES/RU with synthetic values; completion copy localized and zero POST requests. Home preview remains disabled/design-only. |
| Language switcher | PASS; Contact ES → EN → RU retained `campaign` query and `#contact-inquiry` fragment and stayed on Contact |
| Untranslated route transition | PASS; RU Contact → Real Estate returned HTTP 200, retained Russian header and showed the existing translated-content notice |
| Legacy query compatibility | PASS for ES/RU pilot resolution; unrelated query parameters and fragments were preserved |
| noindex | PASS on all six ES/RU pages |
| PHONE-002 locale independence | PASS for library initialization on EN/ES/RU. Manual country selection (`CA`) remained selected in all three locales; the entered synthetic number was not sent to any request. `ipwho.is` returned HTTP 429 on all three attempts, so live automatic country detection is **NOT VERIFIED** in this run. |
| Browser JavaScript errors | PASS; none on tested pilot pages |

Detailed, sanitized local evidence: `artifacts/qa/L10N-001-A/browser-results.json` (not included in the Git candidate).

## Confirmed corrections in this continuation

- The dynamically inserted shared lead-form portrait used `assets/image-9.jpg`, which resolved under `/es/` and `/ru/` and returned 404. It now derives the image URL from the shared script location; all pilot portraits load.
- The Contact option `New developments` lacked a catalog key; it is now translated.
- The shared navigation script generated relative hub links that pointed at nonexistent localized copies. Those links now target the matching root routes from locale folders while preserving same-origin locale preference.
- The shared translator now localizes later-added form content, localized native validation messages, and updated preview feedback.

## Files in the proposed Git candidate

The exact 16-path list and current SHA-256 values are recorded in `L10N-001-A-GIT-PREAPPROVAL.md`. Existing unrelated DS-004/TPL-05 QA files under `artifacts/qa/IMPLEMENTATION-COMPLETION/` are excluded. The new browser-results JSON is also excluded.

## Limits and approval gates

- Spanish and Russian pilot copy is draft machine-authored content and requires owner/native-speaker visual and linguistic review. Legal/IDX wording is not approved legal language.
- `ipwho.is` rate-limited the live country lookup (`429`); PHONE-002 fallback and manual selection remain usable, but automatic country detection is not claimed as externally verified here.
- No pilot has been published. No mass rollout for L10N-001-B/C/D has started. MEDIA-001, production indexing and WordPress remain out of scope.
- The checkout is detached at the current main SHA. No staging, commit, branch operation or push has been performed. Commit and push require separate approvals; any push report must name the actual post-commit SHA.
- The original dirty AUDIT-002 checkout and WordPress were not changed.
