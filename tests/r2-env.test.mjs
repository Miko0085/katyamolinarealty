import assert from 'node:assert/strict';
import test from 'node:test';
import { applyAliases, loadCredentials, loadR2Config, parseEnvText, presenceReport } from '../scripts/r2/r2-env.mjs';

const config = loadR2Config();

test('shared credentials file lives outside every repository', () => {
  assert.equal(config.credentialsFile, 'D:/Katya Molina/.secrets/r2.env');
  assert.equal(config.bucket, 'molina-public-media');
  assert.equal(config.publicBaseUrl, 'https://media.molinagroup.co');
});

test('maps R2_ACCOUNT_ID and R2_BUCKET_NAME to the names the guard expects', () => {
  const out = applyAliases({ R2_ACCOUNT_ID: 'acc', R2_BUCKET_NAME: 'bucket' }, config.environmentAliases);
  assert.equal(out.CLOUDFLARE_ACCOUNT_ID, 'acc');
  assert.equal(out.R2_BUCKET, 'bucket');
});

test('explicit target names are not overridden by aliases', () => {
  const out = applyAliases({ R2_ACCOUNT_ID: 'a', CLOUDFLARE_ACCOUNT_ID: 'b' }, config.environmentAliases);
  assert.equal(out.CLOUDFLARE_ACCOUNT_ID, 'b');
});

test('placeholders and empty values count as empty; report never contains values', () => {
  const values = parseEnvText('R2_ACCESS_KEY_ID=<key>\nR2_SECRET_ACCESS_KEY=topsecretvalue\nR2_ENDPOINT=\n');
  const report = presenceReport(values);
  assert.equal(report.R2_ACCESS_KEY_ID, 'empty');
  assert.equal(report.R2_SECRET_ACCESS_KEY, 'set');
  assert.equal(report.R2_ENDPOINT, 'empty');
  assert.ok(!JSON.stringify(report).includes('topsecretvalue'));
});

test('missing credentials file fails closed (not ready) without throwing', () => {
  const r = loadCredentials({ config, env: {}, readFile: () => { const e = new Error('x'); e.code = 'ENOENT'; throw e; } });
  assert.equal(r.fileFound, false);
  assert.equal(r.s3Ready, false);
  assert.equal(r.metricsReady, false);
});

test('MOLINA_R2_ENV_FILE overrides the path', () => {
  let seen;
  loadCredentials({ config, env: { MOLINA_R2_ENV_FILE: 'X:/alt.env' }, readFile: (p) => { seen = p; return ''; } });
  assert.equal(seen, 'X:/alt.env');
});
