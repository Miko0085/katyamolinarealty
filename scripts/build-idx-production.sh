#!/usr/bin/env bash
# Build ONLY. No deployment, no secret access, no changes to input release.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
[[ $# == 2 ]] || { echo "Usage: bash scripts/build-idx-production.sh FULL_PUBLISHED_ARTIFACT NEW_OUTPUT_DIRECTORY" >&2; exit 1; }
BASE="$(cd "$1" && pwd -P)"
OUT="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$2")"
[[ ! -e "$OUT" && "$OUT" != "$BASE/"* ]] || { echo "Output must be new and outside baseline" >&2; exit 1; }
[[ -z "$(git status --porcelain --untracked-files=no)" ]] || { echo "Tracked changes exist" >&2; exit 1; }
for f in index.html buy.html rent.html real-estate.html es/index.html ru/index.html _headers _worker.js; do
 [[ -f "$BASE/$f" ]] || { echo "Missing full release baseline: $f" >&2; exit 1; }
done
[[ "$(find "$BASE" -type f -name '*.html' | wc -l | tr -d ' ')" -ge 600 ]] || { echo "Baseline is not a full multilingual release" >&2; exit 1; }
[[ ! -e "$BASE/_routes.json" ]] || { echo "Existing routing manifest requires manual review" >&2; exit 1; }
node --test tests/idx-query.test.mjs tests/idx-pagination.test.mjs
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/site"
cp -R "$BASE/." "$TMP/site/"
for f in buy.html rent.html commercial.html property-mls.html; do cp "$f" "$TMP/site/$f"; done
for f in idx-catalog.js idx-pagination.mjs idx-live-map.mjs property-catalog.css property-mls.css property-mls.js lead-forms.js; do cp "assets/$f" "$TMP/site/assets/$f"; done
# Default to live ONLY on the canonical production host; other hosts retain existing behavior.
python3 - "$TMP/site" <<'PY'
import pathlib,sys
site=pathlib.Path(sys.argv[1])
p=site/'assets/idx-catalog.js'
s=p.read_text()
old="const live=new URL(location.href).searchParams.get('idx')==='live';"
assert old in s
p.write_text(s.replace(old,"const live=location.hostname==='molinagroup.co'||new URL(location.href).searchParams.get('idx')==='live';",1))
# Match the published release's domain base for the four updated routes.
for f in ('buy.html','rent.html','commercial.html','property-mls.html'):
 p=site/f
 s=p.read_text().replace('https://miko0085.github.io/katyamolinarealty/','https://molinagroup.co/')
 p.write_text(s)
PY
mv "$TMP/site/_worker.js" "$TMP/baseline-worker.mjs"
mkdir "$TMP/site/_worker.js"
cp "$TMP/baseline-worker.mjs" "$TMP/site/_worker.js/"
cp server/idx/production-worker.mjs "$TMP/site/_worker.js/index.js"
cp server/idx/bridge.mjs "$TMP/site/_worker.js/bridge.mjs"
printf '{"version":1,"include":["/*"],"exclude":[]}\n' > "$TMP/site/_routes.json"
(cd "$TMP" && npm install --no-audit --no-fund --ignore-scripts --no-save --package-lock=false leaflet@1.9.4)
mkdir -p "$TMP/site/assets/vendor/leaflet"
cp "$TMP/node_modules/leaflet/dist/leaflet.js" "$TMP/node_modules/leaflet/dist/leaflet.css" "$TMP/node_modules/leaflet/LICENSE" "$TMP/site/assets/vendor/leaflet/"
cp -R "$TMP/node_modules/leaflet/dist/images" "$TMP/site/assets/vendor/leaflet/"
# Fail if baseline contains unexpected private files. Existing release must already be sanitized.
python3 - "$BASE" "$TMP/site" <<'PY'
import pathlib,sys
base,out=map(pathlib.Path,sys.argv[1:])
for p in base.rglob('*'):
 if p.is_symlink(): raise SystemExit('Symlink in baseline: '+str(p))
 if p.is_file():
  rel=p.relative_to(base)
  if rel.name.startswith('.env') or rel.name.startswith('.dev.vars') or '.git' in rel.parts: raise SystemExit('Private path in baseline: '+str(rel))
  if rel.as_posix()!='_worker.js' and not (out/rel).is_file(): raise SystemExit('Lost baseline file: '+str(rel))
PY
node --test tests/idx-release-stamp.test.mjs tests/optimize-release.test.mjs
node scripts/optimize-release.mjs "$TMP/site" data/media-registry.json --production
node scripts/stamp-idx-release.mjs "$TMP/site" "$(git rev-parse HEAD)"
mv "$TMP/site" "$OUT"
echo "Candidate built: $OUT — NOT DEPLOYED. Public IDX remains disabled until compliance and release sign-off."
