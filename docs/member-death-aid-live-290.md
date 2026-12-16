# Member Death Aid: immediate Pay and live link updates

## Presentation
- Member Death Aid records use rounded cards with a visible Pay amount action: beside the details on desktop and full-width on phones.
- Eligible unpaid, active, confirmed linked obligations show Pay regardless of whether an Owner QR has loaded/configured. QR availability no longer hides the action.
- Without QR channels, Pay opens the existing payment-report form with the exact obligation and outstanding amount prefilled. A helper explains this fallback. Reports remain pending review; opening Pay does not record payment or alter balances.
- Mobile hero actions wrap safely now that the main Pay action can appear without a QR.

## Automatic updates
The existing confirmed workspace snapshot handler already refreshes the member view. A newly saved identity link can arrive after that snapshot, leaving the view stale. Added a server-confirmed listener for the signed-in account's identity links; changes trigger the existing guarded refresh path, which re-reads confirmed links and claims.

The watcher filters by targetUid, ignores cached/pending-write events, deduplicates snapshots, stops on scope/readiness changes, and ignores late callbacks after account/workspace changes. It never matches or assigns obligations by name. A newly created record must include a confirmed account link before it appears as the member's financial obligation. No new automatic linking or financial writes were added.

Shell advanced to 290, including the changed identity service import and recovery cache references. No Firestore rules changes.

## Validation
- All 642 local unit tests passed (includes unrelated untracked draft tests not part of this change).
- New watcher unit test covers own-account filter, server-only events, deduplication, errors and stale-scope cleanup.
- Member-account browser test covers source-before-link arrival without a manual Refresh click, rejection of name-only assignment, immediate Pay with no QR, exact obligation/amount prefill, and removal after unlink notification.
- Member wallet browser workflow passed in standard and experimental modes, including QR and no-QR paths and unchanged financial ledger.
- Member landing, offline guest/recovery, mixed-version service worker, and 198 workspace layout checks passed.
- Whitespace diff check passed.

Synthetic browser transport/state were used; real two-device Firebase synchronization and physical devices remain to be verified. No commit, push, PR, merge or deployment performed in this pass.
