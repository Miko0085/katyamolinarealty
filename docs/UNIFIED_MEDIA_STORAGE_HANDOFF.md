# Unified Media Storage Integration — primary handoff

Date: 2026-12-07  
Task: `NEW-DEVELOPMENTS-BULK-UPDATE-001` / Unified Media Storage Integration  
Workspace: `D:\Katya Molina\ND-BULK-workspace`  
Branch: `feature/new-developments-bulk-update-001`  
Status: **READY_FOR_INTEGRATION**. Accepted by the owner on 2026-12-07, and active development has stopped.

- All 20 existing projects are verified; 18 were updated in the last round.
- 13 R2 objects are uploaded and verified.
- The integration package is in `artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/integration/` (see `INTEGRATION.md` there for the agreed integration order and the open media blockers).
- Do not research or create new projects. New project data will follow `docs/NEW_PROJECT_INPUT_FORMAT.md`.

The sections below are earlier history.

## Current state (2026-12-07, latest)

Credentials: `D:\Katya Molina\.secrets\r2.env` (shared by all worktrees, outside every repository). All names are set; `node scripts/r2/r2-env.mjs` prints set/empty only.

Bucket: `molina-public-media`, jurisdiction **US** (location ENAM, Standard), S3 endpoint `https://<account>.us.r2.cloudflarestorage.com`. Use `wrangler ... --jurisdiction us` and REST header `cf-r2-jurisdiction: us`. The earlier 403s came from the default endpoint, where this bucket does not exist. `config/r2-storage.json` holds `jurisdiction: "us"`; `r2-env.mjs` derives the endpoint from it.

Live checks (`node scripts/r2/check-r2-connection.mjs [--test-upload]`, evidence `media-pipeline/r2-connection.json`):

- S3: HEAD bucket 200, listing 200.
- Custom domain `media.molinagroup.co`: active, serves the bucket.
- Account metrics: queried separately for the `default`, `eu` and `us` jurisdictions and summed. Every query must succeed, and missing metric groups or sizes block instead of counting as 0. Usage can never fall below the bucket's S3 listing total, so metrics lag cannot under-count.
- Test upload: PASS. Unique test object, HTTP 200, `image/svg+xml`, immutable Cache-Control, size and SHA-256 match; deleted (204, then 404).

Uploads: 13 objects, 2,311,831 bytes, all `VERIFIED` (`media-pipeline/public-verification.json`). A rerun uploads 0 bytes. Usage after upload: 2,311,831 bytes (from the listing floor while metrics lag), 9,497,688,169 bytes left before BLOCKED.

URL migration: `apply-media-urls.mjs --write` changed 234 files (882 replacements); a rerun changes nothing.

- The 8 protected files (es/index, es/contact, es/investments, ru/index, ru/contact, ru/investments, assets/site.js, assets/site.css) are unchanged in this worktree. Their 45 replacements are in `media-pipeline/R2-MEDIA-INTEGRATION-protected.patch` (`git apply --check` passes). Alternatively run `apply-media-urls.mjs --write --scope integration` on the merged repository after L10N-001.
- Browser QA against the real `media.molinagroup.co` (22 routes, 1440 and 390):
  - Fully integrated copy: 44/44 PASS (`migration-render-qa-real-r2-integration.json`).
  - Task scope in this worktree: 32/44. The 12 failures are exactly the routes whose protected files still request local files; images and layout are identical (`migration-render-qa-real-r2.json`).
- TPL-05 regeneration is idempotent and keeps the R2 URLs.

Implemented:

- `scripts/r2/r2-env.mjs`: shared loader with name aliases.
- `scripts/r2/r2-s3.mjs`: dependency-free SigV4 client. PUT sends `If-None-Match: *`, so a published key cannot be overwritten.
- `scripts/r2/storage-quota-guard.mjs`: adds `evaluateSessionUpload` (metrics + session uploads + reservations).
- `scripts/r2/media-lib.mjs`, `scripts/r2/media-pipeline.mjs`: `inventory`, `plan`, `upload [--dry-run]`, `verify`.
- `scripts/r2/apply-media-urls.mjs`: deterministic, idempotent migration. Task scope skips protected files; `--scope integration` is for the merged repository after L10N-001.
- `data/media-rights.json` (rights and entity rules), `data/media-registry.json` (schema `molina-media-registry/1`), `data/media-url-map.json`.
- `scripts/qa/test-media-migration.mjs`: browser rendering QA with the R2 host emulated from registry bytes.

Inventory: 22 local files and 737 remote media URLs, all identical to the DEPLOY-001 release package.

- 13 APPROVED_FOR_PUBLIC_UPLOAD, 2,311,831 bytes.
- 2 DUPLICATE: `image-11.svg` → `image-0.svg`, `image-10.svg` → `image-1.svg`.
- 6 INTERNAL_OR_REVIEW_ONLY: hero-aviation, the unused emblem, the original logo master, three yacht concepts.
- 1 NOT_MEDIA (font).
- 715 EXTERNAL_EMBED: YouTube thumbnail URLs for 143 videos.
- 22 RIGHTS_CONFIRMATION_REQUIRED: 21 Lofty MLS photos, 1 Burgess Yachts image.

Project queue (owner-restored priority): `artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/project-queue.json`.

1. St. Regis Brickell: READY_FOR_INTEGRATION.
2. Viceroy Aventura: facts on the page match the developer press release (Business Wire, 2025-01-17), so no text change. The official site `viceroyresidencesaventura.com` does not resolve. Media is blocked: no documented reuse permission, and the current Lofty MLS photos need rights confirmation.
3. Next: JEM Residences, then Mandarin Oriental, Rivage Bal Harbour, St. Regis Sunny Isles, The Rider.
4. Viceroy Brickell, Continuum 12000, Continuum North Bay Village and Viceroy Fort Lauderdale have no page or data record yet; each needs a new TPL-05 record from official sources.

## Do not repeat

1. The isolated worktree already exists and is the only workspace for this task.
2. `origin/main` was fetched and the feature branch was safely fast-forwarded from `48115cdd3c30` to `ba46486ed20edfd646741d494a88bb732165d325`.
3. Before the fast-forward, SHA-256 was captured for all 65 locally changed/untracked files. Every checksum matched after the operation; no local task work was overwritten.
4. The existing Storage Quota Guard is implemented in `scripts/r2/`; do not create another guard.
5. St. Regis Brickell source research, structured EN data, TPL-05 page/catalog updates, content hash, media-rights blocker, manifests, and browser QA are already complete.
6. Do not repeat the full TPL-05 browser sweep. The targeted St. Regis browser QA already passed. A broader sweep exposed only an unrelated pre-existing Viceroy remote-media issue.

## Git and workspace state

- Feature HEAD: `ba46486ed20edfd646741d494a88bb732165d325`
- `origin/main`: `ba46486ed20edfd646741d494a88bb732165d325`
- TPL-05-publication remains at detached `616ebe49deb461925f73b4153fc519b82038acc0` with its independent changes.
- AUDIT-002 remains at `308e5f84e68fdf9eca6d5177e1da154914f9e116`.
- No commit or push of this task has been made.
- No production deployment, main merge, DNS change, WordPress/Frappe change, Bucket Lock, or R2 upload has been performed.
- Free disk on D: at last check: 44.58 GiB.

The 13 integrated upstream commits added/updated English legal pages and shared runtime/legal links. They did not overlap the local task files.

## Completed Storage Quota Guard

Existing implementation:

- `scripts/r2/storage-quota-guard.mjs`
- `scripts/r2/check-upload-quota.mjs`
- `config/r2-storage.json`
- `config/r2.env.example`
- `tests/r2-storage-quota-guard.test.mjs`
- `docs/R2_STORAGE_QUOTA_GUARD.md`

Implemented policy:

- 8,000,000,000 bytes: `WARNING`
- 9,000,000,000 bytes: `CRITICAL`
- 9,500,000,000 bytes: `BLOCKED`
- unknown/incomplete/non-account usage: `BLOCKED`
- unknown/invalid upload size: `BLOCKED`
- no force/bypass option
- account-wide Cloudflare metrics parser sums payload plus metadata across returned storage classes/states
- Bucket Lock disabled
- real uploads disabled in configuration

Latest test result after upstream synchronization: 17/17 tests passed. TPL-05 renderer idempotency: 20/20 routes unchanged, `PASS`.

## R2 credentials blocker

Credentials location (owner change, 2026-12-07): the shared file `D:\Katya Molina\.secrets\r2.env`, used by every project worktree. It is outside all Git repositories and release artifacts. The former location `C:\Users\MIKHAIL\.molina-secrets\r2.env` is superseded.

The shared file holds the bucket name and public URL. The account ID, endpoint, S3 key pair and metrics token are still empty. Until they are filled, none of the following have been attempted or claimed:

- S3 authentication
- access to `molina-public-media`
- custom-domain verification for `https://media.molinagroup.co`
- account-level live metrics
- technical test-object upload
- bulk upload

Do not ask for or print secret values. Once the file exists, validate only the presence of these names before loading values into the process:

- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_NAME`
- `R2_ENDPOINT`
- `R2_PUBLIC_BASE_URL`

Name compatibility `R2_ACCOUNT_ID` → `CLOUDFLARE_ACCOUNT_ID` and `R2_BUCKET_NAME` → `R2_BUCKET` is implemented in `config/r2-storage.json` (`environmentAliases`) and `scripts/r2/r2-env.mjs`. Presence check without values: `node scripts/r2/r2-env.mjs`.

The S3 token must not be elevated to Admin Read & Write. Account metrics require a separate Cloudflare bearer API token; the current S3 variables alone do not provide `CLOUDFLARE_API_TOKEN`.

## Completed St. Regis Brickell work

- Project ID: `nd-st-regis-brickell`
- Slug: `st-regis-brickell`
- Content hash: `771a82e62334880e2b46228fb4ce97674f8e3d59289138c37f907a3dc835f6cc`
- Status: `READY_FOR_INTEGRATION`
- Browser classification: `LOCAL_REAL_BROWSER_E2E_PASS`
- Desktop 1920 and mobile 390: HTTP 200, zero page errors, zero horizontal overflow.
- Legacy William/Astor two-tower facts removed from current data/page/catalog.
- Current facts: 1809 Brickell Avenue; 48 stories; 154 residences; RAMSA; Rockwell Group; Related Group and Integra Investments.
- EN source updated; ES/RU remain `pending_l10n_integration`.

Primary files:

- `data/new-developments/st-regis-brickell.json`
- `data/new-development-projects.json`
- `data/new-development-project-facts.json`
- `assets/developments-data.json`
- `development-st-regis-brickell.html`
- `developments.html`
- `tests/st-regis-brickell-update.test.mjs`
- `scripts/qa/test-st-regis-brickell-update.mjs`

Evidence:

- `artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/r2-storage-quota-guard.json`
- `artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/st-regis-brickell/checkpoint.json`
- `artifacts/qa/NEW-DEVELOPMENTS-BULK-UPDATE-001/st-regis-brickell/browser-qa.json`

External project media was not downloaded. The official legal notice reserves copyright and no documented reuse authorization was found. Project-level manifest:

`D:\Katya Molina\Developments\st-regis-brickell\media-manifest.json`

It records 0 downloaded and 0 optimized files with status `BLOCKED_PENDING_DOCUMENTED_REUSE_AUTHORIZATION`.

## Unified media work not yet performed

The following work remains and should start from this state:

1. Restore/provide the specified secret file, then run read-only/authentication checks without exposing values.
2. Add environment-name compatibility to the existing R2 config and CLI.
3. Extend the existing guard with session-upload accounting and reserved bytes for incomplete sequential uploads.
4. Implement one shared sequential upload pipeline around the existing guard: inventory → rights/MIME validation → optional optimization → SHA-256 → global dedupe → immutable key → quota reservation → upload → public verification → registry/checkpoint.
5. Create stable `data/media-registry.json` schema and automated integrity/dedupe/key tests.
6. Inventory current prototype media plus the DEPLOY-001 release artifact read-only. The attempted broad filesystem inventory was intentionally stopped when the owner requested this handoff; do not treat inventory counts as complete.
7. Classify every discovered item as `APPROVED_FOR_PUBLIC_UPLOAD`, `RIGHTS_CONFIRMATION_REQUIRED`, `EXTERNAL_EMBED`, `INTERNAL_OR_REVIEW_ONLY`, `DUPLICATE`, or `NOT_MEDIA`.
8. Only after credentials, account metrics, quota preflight, rights, and custom-domain checks pass: upload one unique temporary test object, verify HTTP/Content-Type/size/integrity, then remove only that self-created test object.
9. Begin approved bulk migration sequentially. Preserve local assets until integration and QA are complete.
10. Continue the project queue after St. Regis; skip rights-blocked packages without stopping the rest of the queue.

## Protected scope

Do not modify:

- `assets/i18n.js`
- `assets/content-locales.json`
- localization build/runtime scripts
- `LOCALIZATION.md`
- existing ES/RU pages
- shared Header/Footer and Design System
- TPL-05-publication, PRODUCTION-DEPLOYMENT, AUDIT-002-workspace, or MOLINA GROUP WordPress/Frappe

The current public site must remain unchanged until a separately approved release.
