# INTEGRATION-001 — ROUTING-001 verification

Merged tree after `1cf5844` (L10N-001 + origin/main), Aviation cleanup applied.

- **Patcher.** `apply_routing_patch.py` patched `assets/site.js`, `assets/i18n.js`, `assets/lead-forms.js` and the inline QR scripts of the three agent pages and their ES/RU versions. On the site files (without `node_modules`) it reports: route expressions all handled, re-run changes nothing.
- **Generator.** `node scripts/build-localized-pilots.mjs --check` still passes after the patch.
- **Equivalence** (`equivalence.log`, `routing-equivalence.json`):
  - patched tree on a GitHub-Pages-like host: 31/31 routes DOM-equal to the reference;
  - patched tree under Cloudflare Pages emulation: 30/31, URL unchanged 31/31;
  - unpatched tree on Cloudflare: differs on 27/31 routes (the defect being fixed).
- **The single Cloudflare difference (Viceroy)** is `data-media-state="project-image"`. `project-gallery.js` sets it only when a remote MLS photo (cdn.lofty.com) finishes loading before the snapshot, so it is network timing. With remote images blocked, the Viceroy DOM is identical on both hosts. The photos themselves are a recorded rights blocker.
- **"developments + language switch".** The harness still expects the dynamic `?lang=ru` behaviour. Since L10N-001-C, `developments.html` has static locale pages, so the correct result is `/ru/developments`. The unpatched reference shows the same result, so this is an outdated expectation, not a regression.
- **Other interactions pass on both hosts:** language switch EN→ES and ES→EN, and the retired `shorts` route redirecting to videos.
