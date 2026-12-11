#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
# Separate temporary directory; never stage an entire repository or production output.
COMMIT="$(git rev-parse HEAD)"
OUT="$(mktemp -d "${TMPDIR:-/tmp}/molina-idx-preview.XXXXXX")"
trap 'rm -rf "$OUT"' EXIT
mkdir -p "$OUT/site/assets/fonts"
for f in buy.html rent.html commercial.html property-mls.html real-estate.html es/real-estate.html ru/real-estate.html sell.html es/sell.html ru/sell.html; do
  git ls-files --error-unmatch "$f" >/dev/null
  mkdir -p "$OUT/site/$(dirname "$f")"
  cp "$f" "$OUT/site/$f"
done
# Explicit dependencies for these four review pages, not an unrestricted assets copy.
for f in site.css molina-design-system.css lead-forms.css lead-luxury.css property-catalog.css rent-catalog.css property-information.css project-information.css project-gallery.css property-mls.css campaign-landing.css site.js i18n.js listings.js catalog.js idx-catalog.js idx-hub.js idx-hub.css idx-pagination.mjs idx-live-map.mjs lead-forms.js property-mls.js project-gallery.js content-locales.json molina-group-original.svg map-demo.svg; do
  git ls-files --error-unmatch "assets/$f" >/dev/null
  cp "assets/$f" "$OUT/site/assets/$f"
done
cp assets/fonts/Outfit-VariableFont_wght.ttf assets/fonts/OFL.txt "$OUT/site/assets/fonts/"
printf '%s\n' '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Molina IDX Preview</title><h1>IDX review</h1><p>Restricted development preview. IDX catalogues and multilingual Real Estate hub.</p><ul><li><a href="/real-estate">Real Estate EN</a></li><li><a href="/es/real-estate">ES</a></li><li><a href="/ru/real-estate">RU</a></li><li><a href="/buy?idx=live">Buy</a></li><li><a href="/rent?idx=live">Rent</a></li><li><a href="/commercial?idx=live">Commercial</a></li></ul></html>' > "$OUT/site/index.html"
printf 'User-agent: *\nDisallow: /\n' > "$OUT/site/robots.txt"
mkdir -p "$OUT/site/_worker.js"
cp server/idx/preview-worker.mjs "$OUT/site/_worker.js/index.js"
cp server/idx/bridge.mjs "$OUT/site/_worker.js/bridge.mjs"
printf '{"version":1,"include":["/*"],"exclude":[]}\n' > "$OUT/site/_routes.json"
node --test tests/idx-release-stamp.test.mjs tests/optimize-release.test.mjs
node scripts/optimize-release.mjs "$OUT/site" data/media-registry.json
node scripts/stamp-idx-release.mjs "$OUT/site" "$COMMIT"
# No deploy by default. Require an explicit action and exact target.
if [[ "${1:-}" == "--deploy" ]]; then
  [[ "${2:-}" == "molina-public/idx-review" ]] || { echo 'Wrong preview target' >&2; exit 1; }
  [[ -z "$(git status --porcelain --untracked-files=no)" ]] || { echo 'Tracked files modified' >&2; exit 1; }
  (cd "$OUT" && npm install --no-audit --no-fund --ignore-scripts --no-save --package-lock=false jose@6.1.3 leaflet@1.9.4 && mkdir -p site/assets/vendor/leaflet && cp node_modules/leaflet/dist/leaflet.js node_modules/leaflet/dist/leaflet.css node_modules/leaflet/LICENSE site/assets/vendor/leaflet/ && cp -R node_modules/leaflet/dist/images site/assets/vendor/leaflet/ && npx --yes wrangler@4.171.0 pages deploy site --project-name=molina-public --branch=idx-review --commit-hash="$COMMIT")
else
  find "$OUT/site" -type f | sort
  echo 'Preview build inspection complete; nothing deployed.'
fi
