# INTEGRATION-001 — ROUTING-001 on the final integrated tree

All four test copies were built from the final tree: the reference and the patched copy on a GitHub-Pages-like host under `/katyamolinarealty/`, and two copies under Cloudflare Pages emulation (`wrangler pages dev`).

- **Earlier full-tree run.** `partnerships` differed between two identical copies. The cause was stale test servers from an earlier run still holding the ports, not the site.
- **Rerun on fresh ports** (8861–8864), targeted to `partnerships`, `developments`, `index`, `contact` and `es/contact`:
  - DOM-equal and URL unchanged on 5/5 routes on both hosts;
  - all interactions pass on both hosts: EN→ES on Contact, ES→EN, EN→RU on Developments, and the retired `shorts` → videos.
- **Harness update** (`PRODUCTION-DEPLOYMENT/routing-001/test_routing_equivalence.py`):
  - the `developments` language switch now expects the static `/ru/developments` route, which exists since L10N-001-C;
  - an optional `ROUTING_ROUTES` filter allows targeted reruns.
- **Full 31-route equivalence** on the integrated tree is recorded in `../routing/`.
