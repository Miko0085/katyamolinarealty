import crypto from 'node:crypto';
import fs from 'node:fs';
import { annotateReferenceMain, renderDevelopmentMain } from '../templates/development-viceroy-information.mjs';

const manifest = JSON.parse(fs.readFileSync('data/new-development-projects.json', 'utf8'));
const digest = (value) => crypto.createHash('sha256').update(value).digest('hex');
const results = [];
for (const record of manifest.records) {
  const current = fs.readFileSync(record.route, 'utf8');
  const regenerated = renderDevelopmentMain(current, record).html;
  results.push({ route: record.route, unchanged: digest(current) === digest(regenerated) });
}
const referenceRoute = 'development-viceroy-residences.html';
const reference = fs.readFileSync(referenceRoute, 'utf8');
results.push({ route: referenceRoute, unchanged: digest(reference) === digest(annotateReferenceMain(reference)) });

const report = {
  task: 'TPL-05-IMPLEMENTATION',
  check: 'renderer is idempotent; current HTML is reproducible from preserved source and template contract',
  routes: results.length,
  unchanged: results.filter((result) => result.unchanged).length,
  mismatches: results.filter((result) => !result.unchanged),
  status: results.every((result) => result.unchanged) ? 'PASS' : 'FAIL',
};
fs.writeFileSync('artifacts/qa/IMPLEMENTATION-COMPLETION/tpl05-idempotency.json', `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report));
if (report.status !== 'PASS') process.exitCode = 1;
