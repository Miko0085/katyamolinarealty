# New development project: minimal input format

Use this format to prepare the data for a development project that will be added to, or updated in, the MOLINA GROUP site catalogue. It works with the existing site components only: the project data schema, the TPL-05 page renderer, the catalogue generator, the media registry, project-level media manifests and the shared R2 upload pipeline. There is no import service or admin panel.

Each project needs two files:

1. **Project source file**: `data/new-developments/<slug>.json` (schema version 1). It holds the facts and text.
2. **Project media manifest**: `D:\Katya Molina\Developments\<slug>\media-manifest.json`. It lists the media files and their usage rights. The media files themselves stay next to the manifest, outside the repository.

`<slug>` uses lowercase letters, digits and hyphens. The page is always `development-<slug>.html`.

## 1. Project source file

```json
{
  "schema_version": 1,
  "project_id": "nd-<slug>",
  "slug": "<slug>",
  "route": "development-<slug>.html",
  "language": "en",
  "content_status": "sources-verified",
  "verified_at": "YYYY-MM-DD",
  "source_facts": {
    "name": "Official project name",
    "location": "Neighbourhood or city shown on the page (required)",
    "address": "Street address; the page shows a map only when this is present",
    "status": "e.g. Under construction",
    "configuration": "e.g. Two towers on a 4.7-acre site",
    "stories": 38,
    "residences": 350,
    "residence_types": "e.g. One to three bedrooms",
    "developers": ["Developer A", "Developer B"],
    "architect": "Architecture firm",
    "interior_architect": "Interior design firm",
    "landscape_architect": "Landscape firm"
  },
  "source_urls": ["https://developer-site.example/project", "https://press-release.example/..."],
  "content_hash": "<sha256 of JSON.stringify({ source_facts, translatable_fields })>",
  "translatable_fields": {
    "title": "Title shown on the page",
    "summary": "One or two sentences. Used in the page hero, overview, catalogue card and SEO description.",
    "source_notice": "When and against which sources the facts were checked.",
    "amenities": ["Optional list of verified amenities"]
  },
  "verification": { "corrected": [], "removed": [], "missing_data": ["facts that could not be confirmed"] },
  "media_rights": { "status": "BLOCKED_PENDING_DOCUMENTED_REUSE_AUTHORIZATION | APPROVED", "note": "Shown on the page" },
  "translation_status": { "en": "source_updated", "es": "pending_l10n_integration", "ru": "pending_l10n_integration" }
}
```

What `scripts/apply-project-source-updates.mjs` (`validateSource`) checks:

- Required fields are present.
- `route` equals `development-<slug>.html`.
- `location` and at least one developer are present.
- `stories` and `residences` are positive whole numbers.
- Every source URL starts with `https://`.

Content rules:

- Include only facts you have confirmed in the sources. If sources disagree on a figure, leave it out and add it to `verification.missing_data`. Do not pick one.
- Use `official-sources-verified` only when every fact was confirmed on the developer's own website. Use `sources-verified` for developer press releases, the architect's portfolio, trade press or a mix of these.
- Write English only. Spanish and Russian come later through L10N-001; keep both at `pending_l10n_integration`.
- Leave out prices, availability and other commercial terms.

## 2. Project media manifest

```json
{
  "project_id": "nd-<slug>",
  "slug": "<slug>",
  "checked_at": "YYYY-MM-DD",
  "source_pages": ["https://..."],
  "rights_evidence": { "finding": "...", "documented_reuse_authorization": true },
  "files": [
    { "path": "hero/facade.jpg", "role": "hero", "name": "facade",
      "rights_status": "APPROVED_FOR_PUBLIC_UPLOAD", "rights_evidence": "Licence or approval reference (document, email, date)" }
  ]
}
```

- `role` must be one of `hero`, `gallery`, `floorplans`, `brochures`, `videos` or `thumbnails`. The file is stored in R2 at `developments/<slug>/<role>/<name>.<sha256[0:16]>.<ext>`.
- Allowed file types are jpg, png, webp, avif, gif, svg, pdf, mp4 and webm. The pipeline checks each file's real format against its extension.
- A file without `rights_status: APPROVED_FOR_PUBLIC_UPLOAD` and a `rights_evidence` reference is never uploaded. It is listed as `RIGHTS_CONFIRMATION_REQUIRED`.
- A file whose bytes are identical to one already in R2, for any project, is not uploaded again; it reuses the existing object.
- Do not put signed links, download tokens or private Dropbox, Google Drive or Showpad URLs in the manifest.

Add the manifest to `projectManifests` in `data/media-rights.json` if it is not listed there already.

## 3. How a package is applied

**Existing project** (the page and catalogue card already exist):

```
node scripts/apply-project-source-updates.mjs <slug>   # updates the project record and facts model
node scripts/build-new-development-pages.mjs           # regenerates the page, SEO description and catalogue card
node scripts/r2/media-pipeline.mjs inventory
node scripts/r2/media-pipeline.mjs plan
node scripts/r2/media-pipeline.mjs upload              # one file at a time, through the quota guard; never overwrites
node scripts/r2/apply-media-urls.mjs --write           # only objects whose public check passed
node --test tests/*.test.mjs
node scripts/qa/test-existing-catalogue.mjs
```

**New project** (outside the current scope; listed here so the input format is complete). The renderer writes into an existing page, so a developer prepares these once per project, by hand:

1. Copy an existing TPL-05 page to `development-<slug>.html`, then update its `<title>`, canonical link and meta tags.
2. Add a minimal record to `data/new-development-projects.json`: `{ "route", "title", "eyebrow", "summary", "panels": [{ "heading": "<title>", "html": "" }] }`.
3. Add a catalogue card skeleton to `developments.html`: `<article class="card" data-kind="<filter value>"><a href="development-<slug>.html">…</a></article>`.

Then follow the same steps as for an existing project.

## 4. Fixed constraints

- Storage quota: WARNING at 8 GB, CRITICAL at 9 GB, uploads BLOCKED at 9.5 GB. Unknown usage or an unknown file size also blocks. There is no override.
- Bucket: `molina-public-media` in the US jurisdiction, public at `https://media.molinagroup.co`. Credentials live only in `D:\Katya Molina\.secrets\r2.env`.
- Objects are immutable: a published key is never overwritten or deleted automatically.
