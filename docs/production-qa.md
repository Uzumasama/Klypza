# Production QA

## Verified with a QA account

- Signup through the Klypza form produced a verification email. Opening its link activated the seven-day trial. The dashboard showed 10 of 10 daily downloads and zero used.
- An unsupported URL produced the expected error. After reloading the dashboard, the quota was still 10 of 10 and zero used.
- Weekly checkout opened in Paddle test mode. The simulated total was US$1.11 for the selected test country, including tax. Returning to the dashboard activated Weekly automatically and showed 25 of 25 daily downloads.
- The Paddle Sandbox portal confirmed cancellation scheduled for 22 December 2026. Klypza displayed the scheduled cancellation and kept access active for the current period.

## Verified locally

- ZIP export with JSZip and mocked media produced a readable archive with the two successful files when the first transfer failed. The filename referenced the first successful video and included the count of additional files and a unique suffix.
- The automated unit suite covers signed Weekly payment and cancellation webhooks, duplicate delivery and older events. See [PR #42](https://github.com/Uzumasama/Klypza/pull/42) for merge and CI status.

## Production batch preview on 17 December 2026

- The existing QA session showed an active Weekly subscription and 25 of 25 daily downloads remaining.
- One batch submitted the five previously authorized TikTok links. The first two returned video previews with HD and Standard options. The remaining three reported, "Klypza could not reserve this download. Please start a new batch and try again." The page summarized the run as 2 of 5 processed.
- After reloading the dashboard, the quota remained 25 of 25 with zero downloads and zero credit transactions. Previewing and the failed reservations did not deduct credit.
- The Worker creates a separate pending reservation for each returned quality option. Both successful TikTok previews offered two options, filling four of the five batch reservation slots. The next video needed two more reservations and failed. This is the likely cause of the three failed previews. A fix must preserve one credit per completed transfer and the approved batch and daily limits.

## Pending production download check

Five authorized TikTok links were provided for the QA batch. Keep them in the QA conversation. The browser session was restored for the preview above. No file transfer or export occurred because the page reload cleared the preview results.

1. Correct the reservation behavior and repeat a five-link preview on the QA account.
2. Export one ZIP from the resulting batch. Record the actual number of successful transfers, compare it to the quota decrease, and confirm failed transfers did not finalise a charge.
3. Open the downloaded archive. Check the file count and names against the successful transfers and verify that the archive name references a successful video. A repeat transfer of the same video is a separate credit-consuming test.
4. Record the platform, results, and remaining limitations. Keep account identifiers, verification links, portal URLs, and signed download URLs out of the repository.

Checkout for Standard and Premium, behavior after scheduled cancellation takes effect, and live SaveAPI video transfers remain unverified. Keep Paddle in Sandbox for checkout QA.
