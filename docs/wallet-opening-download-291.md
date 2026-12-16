# Wallet opening and QR export — shell 291

## Changes
- Pay opens a native dialog immediately, before the network request completes. A neutral checking state is shown; no stale destination can be used for a transfer.
- Latest Owner payment channels are still checked before account details, copy/download actions and proof controls appear. Closing the pending dialog cancels the opening and prevents late responses from reopening it.
- Concurrent channel refreshes share the same in-flight promise for the current scope.
- QR image requests reuse a bounded in-memory promise cache keyed by account/workspace/role and the full channel record. Changed destinations or QR revisions do not reuse old image entries; reset clears cached image promises. Existing URL revocation remains.
- Renamed Save QR to Download QR, attach the temporary download link to the document, and provide browser-saving feedback. Added native Share QR file sharing with explicit unsupported/error fallback guidance.
- Added instructions for downloading the QR and importing it through Scan QR in a participating finance app. No unsupported deep links or payment initiation were added: an arbitrary QR image cannot reliably launch every wallet/bank or prefill a transfer.
- Shell and recovery cache references advanced together to 291.

## Validation
- Wallet browser workflow passed in standard and experimental modes: immediate dialog while a deferred channel request is pending; disabled payment controls until checked; reuse of two prefetched channel images; valid downloaded image bytes and filename; mocked supported/unsupported native file sharing; dismissal of a pending opening without a late reopen; existing QR/payment-claim flows and unchanged ledger.
- Member-account, offline guest/recovery, mixed-version service-worker browser workflows passed.
- All 642 local unit tests passed (includes unrelated untracked draft tests outside this change).
- Diff whitespace checks passed.

The dialog's first frame is immediate, not the network itself. Cold QR/settings reads still depend on connectivity; destinations are not trusted merely to remove waiting. Real finance-app launches/imports, mobile download permissions and native OS share targets have not been verified on physical devices. No commit, push, PR, deployment or rules publication performed in this pass.
