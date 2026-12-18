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

## Production batch retest after PR #46

The production deploy of PR #46 completed successfully. The same five authorized TikTok links then produced five video previews in one Weekly batch. All five offered HD and Standard options. The quota was 25 of 25 before transfer.

- The HD ZIP attempt reported upstream HTTP 525 for all five transfers. No credits were deducted for them.
- The Standard ZIP attempt reported four completed transfers and one file rejected by Klypza's secure transfer size limit. Its result message said four videos downloaded and one failed.
- After reloading the dashboard, the quota was 21 of 25. Recent activity showed four one-credit downloads and credit history showed four debits. The failed HD and oversized transfers did not deduct credit.
- The browser download event and archive file were unavailable for inspection. The ZIP filename, internal names, file count, and file contents remain unverified in this live run. The browser's attempt to open its internal downloads page was denied by its URL policy. Do not repeat transfers solely to inspect the archive without accounting for additional credits and data usage.

## Remaining QA

- Inspect an actual downloaded ZIP once the browser provides a supported file path or download event. Check its name, internal names, count, and contents against the successful transfers.
- Investigate the upstream HTTP 525 responses for HD media. Do not assume a Worker defect from this status alone.
- Keep account identifiers, verification links, portal URLs, and signed download URLs out of the repository.

Checkout for Standard and Premium and behavior after scheduled cancellation takes effect remain unverified. Keep Paddle in Sandbox for checkout QA.
