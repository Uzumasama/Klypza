# Public downloader transition and cleanup proposal

The current release closes the account, plan, billing, batch and legacy file routes to visitors. Historical code and D1 records remain intact. The existing Paddle webhook handler is retained to accept any in-flight historical events. The former scheduled account cleanup and trial notification tasks are disabled so the transition does not delete user records or send obsolete trial email.

## D1 inventory from repository code and fixtures

| Category | Tables | Proposed next step |
| --- | --- | --- |
| Public service | `public_daily_stats` | Keep daily aggregate counts. Monthly and yearly reports can sum this table. |
| Temporary security and visitor counting | `public_request_limits`, `public_daily_visitors` | Keep with 24 hour and two day cleanup respectively. Hashes use a server-side HMAC key; raw IP is not stored. |
| Historical account and subscription | `users`, `sessions`, `subscriptions`, `email_verification_tokens`, `free_device_claims`, `auth_login_attempts`, `password_reset_tokens`, `trial_notifications`, `payment_orders`, `payment_events`, `credit_transactions` | Keep until owner reviews retention, export needs, outstanding payments and privacy obligations. |
| Historical download and batch | `downloads`, `usage_events`, `pending_downloads`, `download_batches` | Keep until owner reviews retention and any in-flight records. |

This is a code-derived inventory, not a live D1 schema audit. The production database should be listed read-only before proposing specific table removal. Removing tables later would permanently erase account, payment or download history and may affect disputes and support. No DROP or historical data deletion is included here.

## Operational follow-up

- Confirm the SaveAPI secret and D1 binding in production, then verify one authorized public video URL per platform. Provider availability and file size limits can vary.
- Configure `CF_WEB_ANALYTICS_TOKEN` only after enabling Cloudflare Web Analytics for the production site. Check that Cloudflare is not already auto-injecting the beacon to avoid duplicate page views.
- Obtain an official Monetag zone script and decide its placement before enabling advertising. Update the Privacy Policy when the script is enabled. No publisher ID or script is guessed here.
- Review whether historical Paddle webhooks should be retired once all in-flight billing events are settled.
