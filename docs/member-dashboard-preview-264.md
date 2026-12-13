# Member dashboard preview — release 202 / shell 264

Adds a member-only “Your next steps” panel to My Account under the opt-in experimental UI. Standard UI remains unchanged; the new panel is excluded from print.

- Counts linked contributions with a positive confirmed outstanding balance, without offsetting credits.
- Shows pending claims from the existing read; partial lists say “shown”, failed reads remain unavailable.
- Explains outstanding balances, pending confirmation and incomplete identity/claim reads without inventing zero balances.
- Uses existing contribution, claim and refund section navigation with keyboard focus. No new payment, Death Aid dues or refund workflow.
- Resets on loading, failed reads and account/workspace changes; hidden for non-member roles.
- Responsive cards, theme/accent tokens, focus-visible outlines and reduced-motion support.

## Validation

- Member workflow browser suite passes with preview enabled and in standard UI (mock transport).
- Preview assertions cover counts, guidance, shortcut focus, toggle isolation and print exclusion; existing workflow covers claims/retry, missing links, offline/unavailable data, partial history, role changes and financial balances.
- Preview browser suite checks light/dark/black themes at 320, 390, 768 and 1200px and page overflow. Inspected generated 390px light screenshot.
- 594/594 unit tests pass; diff whitespace check passes.
- Prior shell263 consolidated results are historical, not a fresh full-suite result for shell264. Real devices, live accounts and physical print remain untested.

No PR, merge or deployment performed.

## Follow-up: shell 265 (release 202)

Added readable contribution progress (recorded paid / expected, capped visually at 100%, pending claims excluded). Missing links/read failures show unavailable rather than 0%; zero expected has a separate “No expected amount” state. Credits are explicitly not offsets against other records. Added section jumps including Death Aid records and recent activity; fixed the activity section's missing programmatic focus target.

Validation: member browser workflow passes in preview and standard modes; preview asserts 25% from the fixture's confirmed 25/100, unavailable state without a numeric progress value, navigation focus, print/toggle isolation, plus 12 theme/width combinations. All 594 unit tests pass. Initial preview run caught missing activity focusability, fixed and rerun successfully. Updated shortcut selector to distinguish the new repeated refund navigation label. No full consolidated browser rerun or external device testing in this follow-up.

## Follow-up: shell 266 (release 202)

Contribution records now show a preview-only definition-list breakdown of expected, recorded paid, outstanding and pending claims. Partial claim reads say Incomplete; failed claim reads say Unavailable. Original prose remains in the standard UI; structured details remain hidden outside preview screen styles. Archived contributions have a preview-only marker. Existing row action and claim eligibility are unchanged.

Validation: member browser workflows pass in preview and standard modes, including 12 theme/width combinations. New assertions verify the fixture breakdown (100 expected, 25 paid, 75 outstanding, 10 pending) and print exclusion. Updated existing prose regex assertions to allow the new line breaks. An initial print assertion incorrectly expected the entire My Account screen to print; removed that assumption (printing uses the existing separate statement flow). All 594 unit tests pass. No full consolidated browser rerun, live-account or physical-device testing in this pass.

## Consolidated shell266 verification

Fresh final run: 42/42 browser suites passed (20 preview-specific, 9 preview-enabled workflows, 13 baseline-only), plus 594/594 unit tests and clean whitespace checks. See `docs/member-dashboard-verification-266.md` for scope and external limitations. No further runtime changes or shell bump were needed.
