#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist
find . -maxdepth 1 -type f \( -name '*.html' -o -name '*.css' -o -name '*.vcf' -o -name 'robots.txt' -o -name 'favicon.ico' \) -exec cp {} dist/ \;
for dir in assets es ru; do
  if [ -d "$dir" ]; then cp -R "$dir" dist/; fi
done
echo "Prepared static public directory: dist/"
echo "Pages Functions remain in ./functions/ for Wrangler Pages deployment."
