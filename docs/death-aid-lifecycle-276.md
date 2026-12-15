# Death Aid member lifecycle — shell 276

Release remains 204; shell increments to 276. No commit or deployment performed.

## Changes
- `member-account-ui.js`: distinct For Payment, Paid · Awaiting Handover, and Handed Over rows; expected/paid/balance detail; accessible lifecycle steps; handover detail/date; priority and newest-first sorting; highest-priority lifecycle KPI. Explicit waivers and unknown/review records remain distinct from completed handovers.
- `index.html`: scoped, screen-only amber/blue/emerald lifecycle styling and KPI hook. Compact three-segment progress at phone sizes; quieter completed rows; light/dark palettes and forced-colors fallback. Existing surface/ink/line tokens retained.
- `tests/member-account.browser.cjs`: lifecycle fixtures, priority/newest order, stage badges, KPI transitions, distinct icon colors, and overflow checks at 320/390/768/1200px in light/dark/black modes.
- `sw.js` and shell/version test expectations: coordinated shell 276 cache/import URLs. Prior release-204 obligation changes remain in the working tree; this increment does not change financial calculations or permissions.

## Verification
- `node --test tests/*.test.cjs`: 601 passed, 0 failed.
- Member-account browser suite: standard and experimental UI passed (mock transport).
- Browser regressions passed: death-aid-modal, account-statement, account-statement-customize, account-statement-orphans, account-statement-pagination, phase3-identity-statement, experimental-ui-print, shell-version.
- Pagination covers A4/Letter, repeated headers, 95 rows, signatures and compact statements; print isolation checks computed styles and PDF page counts.
- JavaScript syntax and `git diff --check` passed.

No live Firebase, physical-device, non-Chromium, or screen-reader validation was performed. Screenshots and unused untracked obligation-model files are not part of this change.
