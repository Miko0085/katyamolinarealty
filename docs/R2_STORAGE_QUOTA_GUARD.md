# Cloudflare R2 Storage Quota Guard

Status: local implementation and mock tests; real authorization and uploads are disabled.

The guard uses decimal gigabytes to match the configured billing quota: warning at 8 GB, critical warning at 9 GB, and a hard block when current plus projected upload bytes reach 9.5 GB. The 10 GB value is informational; the 9.5 GB safety boundary is the operative limit. Bucket Lock is not used.

Before every upload, run the guard with the exact local file or package size:

```powershell
node scripts/r2/check-upload-quota.mjs --file "D:\path\to\package.zip"
```

The command exits `0` only for an allowed result and `2` for a block or failed measurement. There is deliberately no force/bypass option. Account usage comes from Cloudflare's account-level R2 metrics endpoint and includes payload plus metadata for every returned storage class and state. Missing credentials, an API error, a non-account measurement, incomplete data, or an unknown upload size blocks the operation.

Cloudflare documents that account-level metrics may lag the latest writes. The 9.5 GB hard boundary therefore retains 0.5 GB below the configured 10 GB limit, but it is not a cloud-side spending cap. Production upload automation must be the controlled writer for the account and must run this preflight immediately before every object or package; concurrent/manual writers invalidate the measurement and must keep real uploads disabled until they are operationally excluded.

Mock-only verification does not contact Cloudflare:

```powershell
node scripts/r2/check-upload-quota.mjs --mock-usage-bytes 8500000000 --bytes 250000000
node --test tests/r2-storage-quota-guard.test.mjs
```

## Credentials

Two credential sets have distinct purposes. Do not commit either set.

1. In Cloudflare Dashboard, open **Storage & databases → R2 → Overview** and copy the account ID.
2. Create a Cloudflare API token able to read R2 account metrics. Store its bearer value as `CLOUDFLARE_API_TOKEN`; the guard uses it only for `GET /accounts/{account_id}/r2/metrics`.
3. Under **R2 → Manage API Tokens**, create an R2 S3 token with **Object Read & Write** scoped to the intended media bucket. Copy the Access Key ID and Secret Access Key immediately; the secret is shown once.
4. Fill the shared credentials file `D:\Katya Molina\.secrets\r2.env`. It is outside every Git repository and release artifact, and every project worktree uses this one file (path override only through `MOLINA_R2_ENV_FILE`). Variable names: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_ENDPOINT`, `R2_PUBLIC_BASE_URL`, `CLOUDFLARE_API_TOKEN`. `scripts/r2/r2-env.mjs` loads it, maps `R2_ACCOUNT_ID` → `CLOUDFLARE_ACCOUNT_ID` and `R2_BUCKET_NAME` → `R2_BUCKET`, and reports only set/empty per name (`node scripts/r2/r2-env.mjs`). Use endpoint `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` and region `auto`. Jurisdictional buckets require their jurisdiction-specific endpoint.
5. Keep `realUploadsEnabled` false until both the metrics call and a read-only bucket/configuration check succeed. Changing that flag alone does not implement or authorize an upload.

The repository contains only variable names in `config/r2.env.example`; no secret values are stored. The upload token may be bucket-scoped, while the metrics token must be account-scoped so the quota decision cannot overlook another bucket.
