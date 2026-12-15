# Production QA

## Verified with a QA account

- Signup through the Klypza form produced a verification email. Opening its link activated the seven-day trial. The dashboard showed 10 of 10 daily downloads and zero used.
- An unsupported URL produced the expected error. After reloading the dashboard, the quota was still 10 of 10 and zero used.
- Weekly checkout opened in Paddle test mode. The simulated total was US$1.11 for the selected test country, including tax. Returning to the dashboard activated Weekly automatically and showed 25 of 25 daily downloads.
- The Paddle Sandbox portal confirmed cancellation scheduled for 22 December 2026. Klypza displayed the scheduled cancellation and kept access active for the current period.

## Verified locally

- ZIP export with JSZip and mocked media produced a readable archive with the two successful files when the first transfer failed. The filename referenced the first successful video and included the count of additional files and a unique suffix.
- The automated unit suite covers signed Weekly payment and cancellation webhooks, duplicate delivery and older events. See [PR #42](https://github.com/Uzumasama/Klypza/pull/42) for merge and CI status.

## Pending production download check

Five authorized TikTok links were provided for the QA batch. Keep them in the QA conversation. The managed browser session was unavailable, so no batch request, transfer, or export occurred in that attempt.

1. Record the dashboard plan and daily quota. Submit the five video URLs as one batch and record which previews succeed.
2. Reload or check the account after previewing and confirm the preview did not spend credits. If no previews succeed, record the visible error and stop before transfer.
3. Export one ZIP from the resulting batch. Record the actual number of successful transfers, compare it to the quota decrease, and confirm failed transfers did not finalise a charge.
4. Open the downloaded archive. Check the file count and names against the successful transfers and verify that the archive name references a successful video. A repeat transfer of the same video is a separate credit-consuming test.
5. Record the platform, results, and remaining limitations. Keep account identifiers, verification links, portal URLs, and signed download URLs out of the repository.

Checkout for Standard and Premium, behavior after scheduled cancellation takes effect, and live SaveAPI video transfers remain unverified. Keep Paddle in Sandbox for checkout QA.
