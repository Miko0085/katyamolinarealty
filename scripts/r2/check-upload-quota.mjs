import fs from 'node:fs';
import {
  evaluateUploadQuota,
  fetchCloudflareAccountUsage,
  formatGb,
} from './storage-quota-guard.mjs';
import { loadCredentials } from './r2-env.mjs';

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith('--') || index + 1 >= argv.length) throw new Error(`Invalid argument: ${token}`);
    args[token.slice(2)] = argv[index + 1];
    index += 1;
  }
  return args;
}

function uploadSize(args) {
  if (args.file) return fs.statSync(args.file).size;
  if (args.bytes && /^\d+$/.test(args.bytes)) return Number(args.bytes);
  return Number.NaN;
}

async function accountUsage(args) {
  if (args['mock-usage-bytes'] && /^\d+$/.test(args['mock-usage-bytes'])) {
    return {
      bytes: Number(args['mock-usage-bytes']),
      scope: 'account',
      complete: true,
      source: 'explicit-test-mock',
      measuredAt: new Date().toISOString(),
    };
  }
  const { values } = loadCredentials();
  return fetchCloudflareAccountUsage({
    accountId: values.CLOUDFLARE_ACCOUNT_ID,
    apiToken: values.CLOUDFLARE_API_TOKEN,
  });
}

try {
  const args = parseArgs(process.argv.slice(2));
  const usage = await accountUsage(args);
  const result = evaluateUploadQuota({ usage, uploadBytes: uploadSize(args) });
  console.log(JSON.stringify({
    ...result,
    current: Number.isFinite(result.currentBytes) ? formatGb(result.currentBytes) : null,
    projected: Number.isFinite(result.projectedBytes) ? formatGb(result.projectedBytes) : null,
  }, null, 2));
  process.exitCode = result.allowed ? 0 : 2;
} catch (error) {
  console.error(JSON.stringify({
    allowed: false,
    level: 'BLOCKED',
    reason: 'USAGE_CHECK_FAILED',
    message: error instanceof Error ? error.message : String(error),
  }, null, 2));
  process.exitCode = 2;
}
