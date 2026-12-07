#!/usr/bin/env node
/* Local-only checkpoint validator. Translation is authored in the shared catalog, never fetched from a public endpoint. */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogPath = path.join(root, 'assets/content-locales.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const mainOf = route => fs.readFileSync(path.join(root, route), 'utf8').match(/<main\b[\s\S]*?<\/main>/i)?.[0];
let errors = 0;
for (const [route, entry] of Object.entries(catalog)) {
  const main = mainOf(route);
  const hash = main && createHash('sha256').update(main).digest('hex');
  if (!main || entry.sourceHash !== hash) {
    console.error(`SOURCE_HASH_MISMATCH ${route}`);
    errors++;
  }
  for (const locale of ['es', 'ru']) {
    const value = entry.locales?.[locale]?.mainHtml;
    if (value && !/<main\b[\s\S]*?<\/main>/i.test(value)) {
      console.error(`INVALID_MAIN_HTML ${route} ${locale}`);
      errors++;
    }
  }
}
console.log(`LOCAL_CATALOG_ROUTES=${Object.keys(catalog).length}`);
console.log(`CATALOG_VALIDATION=${errors ? 'FAIL' : 'PASS'}`);
process.exitCode = errors ? 1 : 0;
