# TPL-03 — Property Details / Information

Status: representative implementation; browser and owner visual acceptance pending.
Baseline: Viceroy Information (TPL-05 composition reference), shared campaign CSS and MOLINA Design System. Public page: property-details.html. Separate property and development content models; no development facts reused.

Sections: centered full-bleed hero, overview/price, structured facts, gallery, features, neighborhood map, related listings, advisor and full contextual lead form. No breadcrumbs or first-screen fact anchors. Existing shared header/footer and IDX disclosure preserved. Original demo listing facts and related cards retained. Local editorial photos remain explicitly illustrative; no real MLS inventory or verified amenities claimed. Map covers Brickell neighborhood only. The form has no named successful controls, is disabled until JS attaches a preventDefault handler, validates and resets locally, and neither sends nor stores lead data. Actual privacy consent and delivery integration are production tasks.

This is one reference page, not a mass update of the 12 property pages. Reuse shared layout and role tokens for sale/rent/off-market after owner approval. Do not copy fictional facts or map locations into other records. Full translations and runtime visual tests pending; preserve existing noindex and language switch behavior. Aida licensing remains a public deployment gate.

## Rollout
Owner accepted the representative composition. All 12 existing demo property routes now share the same Information layout, CSS and form handler. Sale/rent prices, original description, source photos, facts, feature labels, related inventory and neighborhood maps are retained per listing; commercial bedrooms are omitted and studios identified. Existing related commercial empty state preserved. Static source invariants passed; browser, maps availability, language and visual acceptance remain pending. No new listings or Off Market records invented.

Owner correction: remove external Open in Google Maps buttons from all Property Details routes; retain embedded maps. Automated rollout is part of global QA.
