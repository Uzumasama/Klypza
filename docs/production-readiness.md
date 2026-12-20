# Klypza production readiness

## Release scope

The public downloader accepts one link, requires no account, delays each requested download by ten seconds, supports cancellation, offers one file for social platforms and provider qualities for YouTube Shorts. Advertising runs independently through two owner-supplied Monetag zones and an Adsterra 300 by 250 banner. The main downloader initializes before the synchronous banner loader.

This release makes D1 rate-limit increments atomic using RETURNING, performs visitor deduplication and its aggregate increment in one transaction, scopes schema initialization to each database binding, and adds a time-window index for hourly security-counter cleanup. Completed new downloads use the signed filename prefix to identify the source platform instead of the CDN hostname. Historical statistics are preserved.

## Evidence

- Node syntax check and 77 unit tests pass.
- A local fixture sends 40 concurrent processing requests from one IP. Exactly 20 are accepted and 20 rate-limited, with one upstream metadata request.
- Thirty concurrent page views from one visitor produce one daily unique visitor record and one aggregate increment.
- Twenty-four browser scenarios cover desktop and mobile, including 320 pixel banner placement, download cancellation, expiry, stale results, ad initialization and a deliberately delayed banner loader.
- Wrangler dry run builds successfully.
- Production TikTok and YouTube Shorts metadata smoke checks return one social-video item and six YouTube quality options respectively.
- Production D1 aggregate statistics were inspected read-only. Historical failure counts include invalid input and test traffic; they do not represent provider reliability alone.

These checks verify specific functional and concurrency properties. They are not a benchmark of maximum production throughput, simultaneous media transfers or sustained SaveAPI capacity.

## Capacity and operations

The current internal limit is 20 accepted processing/file requests per IP per ten-minute window. Shared networks can reach that threshold across multiple visitors. Monitor rate-limit responses before changing it. Metadata caching and duplicate suppression apply within a Worker isolate for 60 seconds; cross-region requests can still contact the provider independently.

The existing transfer cap is 19,500,000 bytes unless MAX_PROXY_BYTES overrides it. Declared oversized files are rejected; streams crossing the cap are terminated. A stream completing at the Worker indicates transfer completion, not proof that a user saved the file to disk.

Before increasing promotion, confirm actual SaveAPI allowance and Cloudflare plan limits with the owner. No service purchases or plan changes are part of this release. Do not generate artificial production load or ad clicks.

Use Cloudflare observability to inspect Worker exceptions, 429/5xx response trends, CPU and D1 errors. Use public_daily_stats for daily platform distribution and completed transfer trends. Monthly and annual totals can be calculated from those daily rows. Cloudflare Web Analytics provides page trends. Third-party advertising and creative content are controlled by the networks; the owner should reduce the number of floating messages through Monetag if they obstruct content.

## Recovery

If a regression appears, revert this release commit through the existing GitHub deployment workflow and inspect the resulting deployment. The added index is backward compatible. No historical account, subscription or payment table is removed. Existing legacy scheduled deletion and trial email jobs remain disabled.

The D1 index migration is additive. The Worker also creates the same index after ensuring public tables exist, because the current deployment workflow does not run D1 migrations.

Search Console indexing and sitemap acceptance remain unverified because access to the property is unavailable. Ad approval, inventory and revenue require publisher dashboard access. These external checks remain separate from code readiness.
