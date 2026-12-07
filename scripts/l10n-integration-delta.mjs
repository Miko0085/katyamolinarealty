#!/usr/bin/env node
/* INTEGRATION-001: merges native-authored delta translations (translation-drafts/integration-001-development-delta.json)
 * into the shared catalog in assets/i18n.js, inside a marked block. Idempotent: re-running replaces the block.
 * Existing catalog keys are never overridden (an entry that already exists is reported and skipped).
 *   node scripts/l10n-integration-delta.mjs [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const i18nPath = path.join(root, 'assets/i18n.js');
const deltaPath = path.join(root, 'translation-drafts/integration-001-development-delta.json');
const START = '  // INTEGRATION-001:development-delta:start';
const END = '  // INTEGRATION-001:development-delta:end';
const check = process.argv.includes('--check');

let source = fs.readFileSync(i18nPath, 'utf8');
const withoutBlock = source.replace(new RegExp(`${START}[\\s\\S]*?${END}\\n`), '');
const catalogOf = (src) => {
  const a = src.indexOf('const translations = '); const b = src.indexOf('const supported =', a);
  return vm.runInNewContext(`(() => { ${src.slice(a, b)} return translations; })()`);
};
const existing = catalogOf(withoutBlock);
const { entries } = JSON.parse(fs.readFileSync(deltaPath, 'utf8'));
const skipped = []; const lines = [];
for (const [key, value] of Object.entries(entries)) {
  if (!Array.isArray(value) || value.length !== 2 || value.some((v) => typeof v !== 'string' || !v.trim())) throw new Error(`Invalid entry: ${key}`);
  if (existing[key]) { skipped.push(key); continue; }
  lines.push(`  ${JSON.stringify(key)}:${JSON.stringify(value)},`);
}
const block = `${START}\n${lines.join('\n')}\n${END}\n`;
const closing = withoutBlock.lastIndexOf('});', withoutBlock.indexOf('const supported ='));
const next = `${withoutBlock.slice(0, closing)}${block}${withoutBlock.slice(closing)}`;
catalogOf(next); // must still evaluate
if (check) {
  if (next !== source) { console.error('assets/i18n.js delta block out of date'); process.exitCode = 1; } else console.log(`DELTA_UP_TO_DATE entries=${lines.length} skipped_existing=${skipped.length}`);
} else {
  fs.writeFileSync(i18nPath, next, 'utf8');
  console.log(`DELTA_MERGED entries=${lines.length} skipped_existing=${skipped.length}${skipped.length ? ' (' + skipped.join(' | ') + ')' : ''}`);
}
