import fs from 'node:fs';
import { buildProjectFactsModel } from './templates/development-viceroy-information.mjs';

const source = JSON.parse(fs.readFileSync('data/new-development-projects.json', 'utf8'));
if (source.status !== 'source-snapshot-review-only' || source.records.length !== 19) {
  throw new Error('Expected the preserved 19-route source snapshot.');
}
const factsModel = {
  version: 1,
  status: 'source-snapshot-review-only',
  source: 'data/new-development-projects.json',
  records: buildProjectFactsModel(source.records),
};
fs.writeFileSync('data/new-development-project-facts.json', `${JSON.stringify(factsModel, null, 2)}\n`);
console.log(JSON.stringify({ status: factsModel.status, records: factsModel.records.length, structuredFactRows: factsModel.records.reduce((total, record) => total + record.facts.length, 0) }));
