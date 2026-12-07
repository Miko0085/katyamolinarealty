# L10N-001-A — CI Regression Fix Candidate

## Proposed Git operation

Prepare one consolidated local commit after separate owner approval. No Git operation has been performed for this candidate.

- Repository: `Miko0085/katyamolinarealty`
- Worktree: `D:\Katya Molina\TPL-05-publication`
- Current checkout: detached HEAD
- HEAD / expected parent: `48115cdd3c30bb41c85eaf76cda0821bc3318716`
- Read-only `origin/main`: `48115cdd3c30bb41c85eaf76cda0821bc3318716`
- Candidate: exactly 22 tracked paths listed below; all other files excluded.
- Proposed commit message: `Fix L10N pilot QA and TPL-05 empty gallery`
- Push is not included and would require separate approval.

## Implementation

- Updated the Global Browser QA assertions to use `ru-RU`, verify the static `/es/index.html` and `/ru/index.html` pilot content and URLs, and retain legacy `?lang=` route checks. Partial-localization notice assertions remain on the untranslated Real Estate route.
- Removed the unused, source-less `<img>` from the shared TPL-05 empty Gallery dialog. Updated the 19 rendered project pages from the shared renderer. No photographs or substitutes were introduced.
- Kept the full-route broken-image assertion enabled, factored its image collector for reuse, and added tests for the intentional Gallery empty state and a genuinely broken local image.

## Verification

- `node --check` passed for both updated Playwright specs, the TPL-05 renderer, its build script, and `assets/project-gallery.js`.
- `node scripts/build-new-development-pages.mjs` passed twice; second generation was stable. It reports 19 adapted routes and the existing Viceroy reference.
- `git diff --check` passed.
- Targeted local Chromium run through the Playwright API: all 19 adapted routes at 390 px and 1440 px (38/38) showed the Gallery empty state, contained no Gallery `<img>` or blank image source, and had no broken local images.
- Negative image test: injected a genuinely missing local PNG; the same local-image audit detected it (`naturalWidth === 0`).
- Home localization: ES/RU static routes returned the correct `lang`, translated H1, no partial notice, and canonical locale path. Legacy Home `?lang=es/ru` navigated to the matching static route. The partial notice remained on untranslated Real Estate in RU.
- Contact forms were exercised in EN/ES/RU after allowing the dynamic-localization observer to settle. Labels and confirmation text matched each language; all three retained `noindex`, had no `action`, showed preview-only completion, and produced zero POST requests. No page JavaScript errors were observed.
- Evidence: `artifacts/qa/L10N-001-A/ci-regression-fix-browser.json`.

The Playwright Test CLI did not complete test discovery in this local shell, so the targeted real-browser assertions were run directly with the installed Playwright Chromium API. No new full-site audit was run. GitHub Actions must be checked after a separately approved publication; the prior failed runs have not been rerun.

## Exact candidate manifest (SHA-256)

| Path | SHA-256 |
|---|---|
| `development-72-park-residences.html` | `EA745086F8B62BD0A90AA41A72ECFA4AF9B11C4DD1A1B4606DF648C613850896` |
| `development-888-brickell.html` | `695038A6528C24D1122FA303BF8B2FC2167291A5D799F0CCFE6C235D8146D767` |
| `development-armani-casa.html` | `24A507EDFA3159B3967B182F0B943D57D04DA79CF6FD01E8B066F345338DADDA` |
| `development-bentley-residences.html` | `1C2185417E7E6A04B15F11195B1B631FB51C7AE58D33631D4984F1AB1A2A6965` |
| `development-domus-flats.html` | `34F6E76504154545F1E8AA650C1A2FD5C4BF282AD370BD25A37F0BD49FE96F55` |
| `development-edge-house.html` | `1733E61346ABCB538C582AB51E40FAFC3AEE6B409BBE585CE220767F327A289A` |
| `development-icon-beach-hollywood.html` | `6C314E2CD6D2906B64562EAAA0EABD3B111844499764455DA65486CD8115A564` |
| `development-jem-residences.html` | `729AAB1228A0EF5EE01DCB2B7003D1B640E157D4C1344D7FC6F4C696E1D69DE8` |
| `development-mercedes-benz-places.html` | `4D62DE5CFBFEC12B6FF814E0026792764C52471FE33B0DFEA6D0FD29EEC609F5` |
| `development-nomad-residences-wynwood.html` | `DCD8A6B4A7C3A319124A0DF1C13DB89502C666C5D075B940FB65C776946B4CED` |
| `development-ora-by-casa-tua.html` | `AB88A763B70BFD7834AF1A40DF31966FC0913A38AD62A5879C0499E6E0DCD21E` |
| `development-pagani.html` | `75D0747D5B34E4E0E32563703497F90B9EFED5A0D7AE67B602CB0D09970EE06E` |
| `development-rivage-bal-harbour.html` | `29F9A88B2CE9D7DD77BA4B56F86F8C5E77CCD82F0FED05A40644961D8FA340E6` |
| `development-st-regis-brickell.html` | `A7F56093A27CE17A257DEED7BC1E82B954795B5239CEAEB0A7E81FDBD2600E75` |
| `development-st-regis-sunny-isles.html` | `D2D1502E7B097CA4236E542306D9F2FDCCB9EFFEB0E95AF1EEA3E6E89CDBDFAA` |
| `development-the-residences-at-mandarin-oriental-miami.html` | `F766A457A4F66D85309B5F759E4A9C7B9B4C221026A3B47F6322426FE37A3D31` |
| `development-the-rider.html` | `12E470A1959901DEFA031169FE4D3B981AB00E5527CEA729CF4B91EFF916A23C` |
| `development-the-well-bay-harbour-islands.html` | `1F49266DA52A215E583A050CBE73CD757755346963C03B9ACF642AADF5B0892F` |
| `development-villa-miami.html` | `CAAB7359F251DB7B1E3ADC5D000F806098571C3AD19C2DFDA01BF9E5FFAD340F` |
| `scripts/templates/development-viceroy-information.mjs` | `F549A40D320D43D2363981D25519D546E12AB95B0770BDC4F172AF438F24F3AE` |
| `tests/full-route-qa.spec.mjs` | `A52403338410659600A4A28C57B587C99C144D7C1CD91AF29B6B33553F732431` |
| `tests/global-qa.spec.mjs` | `28E91656EFD4D31F18757E4E3D6E5896DE25035904B376E5D3F3A4AB5BC73DCC` |

## Exclusions, limitations, and risks

- Excludes all screenshots, generated QA JSON, report files, `node_modules`, pre-existing QA evidence, and unrelated untracked work.
- The generator created `artifacts/qa/IMPLEMENTATION-COMPLETION/TPL-05-IMPLEMENTATION-RESULTS.json`; it is local QA output, not part of the candidate.
- `node_modules/` was absent initially; temporary Playwright packages were installed for browser verification and remain untracked because the environment blocked recursive cleanup. They are excluded from the candidate and must not be staged.
- The candidate corrects the reported outdated assertions and empty Gallery markup; it does not claim that the full-route or global workflows have passed. Their post-publication status remains pending.
- `noindex`, preview-only form behavior, translations, WordPress, and the original dirty checkout were not changed.

## Git state

- Staging: none.
- Commit: none.
- Push: none.
- The checkout remains detached at `48115cdd3c30bb41c85eaf76cda0821bc3318716`; unrelated untracked QA evidence is preserved.
