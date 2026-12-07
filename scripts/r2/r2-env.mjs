// Loads the shared R2 credentials file without ever returning or printing secret values in reports.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export const REQUIRED_NAMES = Object.freeze([
  'R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME', 'R2_ENDPOINT', 'R2_PUBLIC_BASE_URL',
]);
export const METRICS_NAME = 'CLOUDFLARE_API_TOKEN';

export function loadR2Config(configPath = path.join(ROOT, 'config', 'r2-storage.json')) {
  return JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

export function credentialsPath(config = loadR2Config(), env = process.env) {
  return env[config.credentialsFileEnvironmentVariable] || config.credentialsFile;
}

export function parseEnvText(text) {
  const values = {};
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/.exec(line);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    values[m[1]] = v;
  }
  return values;
}

const isFilled = (v) => typeof v === 'string' && v !== '' && !/^<.*>$/.test(v);

// Applies alias names (R2_ACCOUNT_ID -> CLOUDFLARE_ACCOUNT_ID, R2_BUCKET_NAME -> R2_BUCKET) without overriding explicit values.
export function applyAliases(values, aliases) {
  const out = { ...values };
  for (const [from, to] of Object.entries(aliases || {})) {
    if (isFilled(out[from]) && !isFilled(out[to])) out[to] = out[from];
  }
  return out;
}

// Presence report: names and filled/empty only. Never contains values.
export function presenceReport(values) {
  const report = {};
  for (const name of [...REQUIRED_NAMES, METRICS_NAME]) report[name] = isFilled(values[name]) ? 'set' : 'empty';
  return report;
}

export function loadCredentials({ config = loadR2Config(), env = process.env, readFile = fs.readFileSync } = {}) {
  const file = credentialsPath(config, env);
  let fileValues = {};
  let fileFound = false;
  try {
    fileValues = parseEnvText(readFile(file, 'utf8'));
    fileFound = true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const merged = applyAliases({ ...fileValues, ...pick(env, Object.keys(fileValues)) }, config.environmentAliases);
  const endpoint = resolveEndpoint(config, merged);
  if (endpoint.url) merged.R2_ENDPOINT = endpoint.url;
  const presence = presenceReport(merged);
  return {
    file,
    fileFound,
    presence,
    s3Ready: REQUIRED_NAMES.every((n) => presence[n] === 'set'),
    metricsReady: presence.R2_ACCOUNT_ID === 'set' && presence[METRICS_NAME] === 'set',
    endpoint: { source: endpoint.source, configuredMatchesJurisdiction: endpoint.configuredMatches, jurisdiction: config.jurisdiction || 'default' },
    // Values stay in this object only; callers must not serialise it.
    values: Object.freeze(merged),
  };
}

// Jurisdictional buckets are reachable only through <account>.<jurisdiction>.r2.cloudflarestorage.com.
// The endpoint is derived from config.jurisdiction so a default-endpoint value in the credentials file cannot misroute requests.
export function resolveEndpoint(config, values) {
  const account = values.CLOUDFLARE_ACCOUNT_ID;
  const configured = values.R2_ENDPOINT;
  if (!isFilled(account)) return { url: null, source: 'unresolved', configuredMatches: false };
  const j = config.jurisdiction && config.jurisdiction !== 'default' ? `.${config.jurisdiction}` : '';
  const expected = `https://${account}${j}.r2.cloudflarestorage.com`;
  let configuredMatches = false;
  try { configuredMatches = isFilled(configured) && new URL(configured).host === new URL(expected).host; } catch { /* invalid configured URL */ }
  return { url: expected, source: configuredMatches ? 'credentials-file' : 'derived-from-jurisdiction', configuredMatches };
}

function pick(env, names) {
  const out = {};
  for (const n of names) if (isFilled(env[n])) out[n] = env[n];
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { file, fileFound, presence, s3Ready, metricsReady, endpoint } = loadCredentials();
  console.log(JSON.stringify({ file, fileFound, presence, s3Ready, metricsReady, endpoint }, null, 2));
}
