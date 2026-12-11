# IDX-10 — Cloudflare Access preview

Existing molina-public Pages project. Preview only, branch idx-review. Verify in dashboard that idx-review is not the production branch. Restrict previews must be enabled and Access policy limited to approved users. Preview variables: BRIDGE_SERVER_TOKEN (Secret), IDX_PUBLIC_ENABLED=false, IDX_PREVIEW_ENABLED=true, CF_ACCESS_TEAM_DOMAIN (team.cloudflareaccess.com or https://team.cloudflareaccess.com), CF_ACCESS_AUD (application AUD). No separate password. No production variables or deployment changes.

The worker verifies RS256 Access JWT signature against the configured team's JWKS, issuer, audience, expiration, issued-at, optional not-before, subject and app type. Rejects missing or invalid assertions, production host and disabled configuration. Preview routes only; private no-store, noindex. No secret in frontend. 

Run from clean checkout: bash scripts/build-idx-preview.sh; npx --yes wrangler@4.171.0 login; bash scripts/build-idx-preview.sh --deploy molina-public/idx-review. Confirm deployment is Preview, use its returned HTTPS URL, verify unauthorized API is blocked, sign in through Access and open /buy?idx=live, /rent?idx=live, /commercial?idx=live. Details via cards. Only four review routes and navigation index; other routes not yet included. Actual deployment and live QA pending.
