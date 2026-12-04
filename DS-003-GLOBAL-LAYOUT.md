# DS-003 — Global Layout Components

Single source for shared static Header and Footer: `templates/layout/header.html` and `footer.html`. Existing approved compact Agent footer and three campaign footer variants are retained as explicit templates to avoid redesign. Page-specific active state and contact CTA anchors are preserved by the generator. Header links already reflect the existing runtime labels (Blog, Articles, YouTube videos, Yachts, Our team); retired Shorts links are absent. Existing site.js and i18n.js continue to own desktop/mobile interaction, language selection and transparent/sticky state. No runtime HTML fetch or external build dependency.

## Build

From repository root, run `node scripts/sync-global-layout.mjs`, then `node scripts/sync-global-layout.mjs --check`. The generator processes root-level HTML, excludes pure redirect stubs, fails closed on unknown layout variants or CTA, validates content outside header/footer byte-for-byte, and checks idempotency before writing. Commit generated HTML with template changes. Existing GitHub Pages deployment settings are not changed.

## Initial checkpoint

Ten representative routes materialized and verified in this commit. Full repository sweep not yet executed: run generator on a full checkout and review any rejected variants before claiming all-route parity. No visual browser QA. Existing noindex, article hero, page bodies, forms, CSS and WordPress unchanged. Aida licensing remains a separate gate.

## Full checkout execution
The dedicated DS-003 migration workflow runs the generator on a full checkout, validates the unchanged page bodies and idempotency, and commits only generated root HTML and the full QA report. A non-fast-forward push fails rather than overwriting concurrent work. Workflow execution and browser verification are separate gates.
