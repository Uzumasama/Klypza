# Public downloader transition

Klypza now serves a one-link public downloader. Login, registration, dashboard, plans and password reset pages permanently redirect to the homepage. Legacy account APIs and the Paddle webhook return HTTP 410. The Worker no longer contains account, batch, quota, subscription or Paddle handlers.

The public D1 tables (`public_daily_stats`, `public_daily_visitors`, `public_request_limits`, `public_download_tokens`) remain in use for aggregate analytics and abuse protection. Historical account and download records are outside the current public request path. The owner confirmed Paddle subscriptions and orders are test data; cleanup of test billing rows is tracked separately from code deployment.

The Wrangler configuration retains the D1 and static assets bindings, SaveAPI secret and Cloudflare Web Analytics token. It contains no Paddle settings.
