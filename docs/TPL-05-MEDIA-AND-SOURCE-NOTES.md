# TPL-05 media and source notes

Project imagery is not bundled for the 19 adapted development pages. Their gallery components use the shared TPL-05 slider shell with an empty state until project-specific media is supplied and cleared for use.

The old source snapshot is preserved in `data/new-development-projects.json` for traceability. Its former “project photography & documents” panels mixed gallery commentary, factsheet/floor-plan names, and links back to source pages. Those mixed panels are not rendered as a gallery. In particular, a document name without a verified file URL is not treated as an available floor plan.

The Viceroy gallery retains its existing remote image URLs and markup. The prior targeted probe recorded HTTP 404 for its current image sources in `artifacts/qa/IMPLEMENTATION-COMPLETION/tpl05-remote-media-probe.json`; the local runtime fallback remains in place. No rights or license status is inferred from URL availability.

For project-specific media import, record source URL, project association, verification date, file checksum, and documented usage authorization here or in a linked media manifest before adding the asset to a rendered page. Do not substitute media from another project.
