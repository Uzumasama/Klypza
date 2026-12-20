# Klypza

Klypza is a public downloader for supported TikTok, Instagram, Facebook, YouTube Shorts and Pinterest videos. Visitors choose a platform, paste one direct public video URL, process it, then press Download to start the ten-second countdown. No account or subscription is required.

Production: https://klypza.web.id/

## Runtime

- Cloudflare Worker: `cloudflare/worker.mjs`
- Cloudflare D1: `KLYPZA_DB` stores short-lived abuse counters and daily aggregate statistics
- SaveAPI: provider for video information and downloads; `SAVEAPI_KEY` stays server-side
- Cloudflare Web Analytics: official beacon using the public site token in `CF_WEB_ANALYTICS_TOKEN`
- Monetag: In-Page Push zone 12250392 loads automatically on downloader pages

Historical account, payment and download tables and their implementation remain in the repository for a controlled cleanup. The public routes and account APIs are closed. No historical table is dropped by this change.

Adsterra also serves a labeled 300×250 iframe banner below the page content using the owner-supplied zone 942f25757d811f0dd3040f6a7bb790ba.

## Local checks

```sh
node --check cloudflare/worker.mjs
NODE_OPTIONS=--experimental-sqlite npm run test:unit
npx wrangler@4.162.0 deploy --dry-run --outdir /tmp/klypza-build
```

Set `BASE_URL` to an isolated local Worker before running `npm run test:e2e`. The default Playwright target is production. Do not use production SaveAPI credentials for local tests.

Only save videos you own or have permission to download. Copyright remains with the original creator, and each platform’s terms apply.
