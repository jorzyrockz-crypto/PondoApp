# Death Aid early and follow-up handovers — release 206 / shell 281

## Changes
- `index.html`: retains paid-positive/unremitted-only selection for draft/review/confirmation. Explicit legend, review note and confirmation explain that an early handover neither waives obligations nor closes a drive. Records table adds Remaining unpaid count/balance and a lifecycle label such as `Handed over · 1 unpaid`; collected, handed-over and awaiting amounts remain separate.
- `account-statement.js`: shared `deathDriveSummary` and `deathObligationStage`. Custody of collected payments is separate from grouped expected/paid/outstanding obligations. Unknown requirements remain review-needed, not an assumed zero.
- `member-account-ui.js`: uses the shared member lifecycle classifier, keeping partially/unpaid members For Payment even if their existing installments were handed over; fully paid late installments remain Awaiting Handover until remitted.
- `quick-share-card.js`: includes drive status in Death Aid captions and explicitly states unpaid obligations survive handovers. Existing unpaid/partial flag ordering and financial strip remain independent of remittance state.
- `sw.js`, versioned imports and about/PWA/recovery/shell/offline expectations: next shell 281; release remains 206.
- New tests: `tests/death-aid-early-handover.test.cjs`, `tests/death-aid-early-handover.browser.cjs`.

The existing handover implementation already permitted positive unremitted cash independently of the roster's completion. No new destructive settlement operation or drive-closure flag was introduced. Confirmation continues to mutate only the selected payments' `remittance` field, preserving all original expected amounts and payment amounts. New installments are separate unremitted entries and never inherit earlier batch metadata.

## Verification
- Full `node --test tests/*.test.cjs`: **621 passed, 0 failed**.
- Eleven passing browser suites: death-aid-early-handover, death-aid-modal, member-account, death-aid-share, quick-share-card, quick-share-matrix, payment-wallet, account-statement, shell-version, offline-guest-workflow, experimental-ui-print.
- Early-handover and member-account suites additionally passed in experimental UI.
- Exact scenario covered through actual UI: draft and hand over seven paid shares totaling ₱350 with an eighth ₱50 obligation still unpaid. The zero-payment row is byte-for-byte unchanged, and all eight original expected/payment amounts are unchanged. All seven paid members show Handed Over; the eighth still shows For Payment and ₱50 in both Death Aid and hero outstanding.
- The eighth payment is entered through the real Add payment form. Collected rises to ₱400, awaiting rises to ₱50 and handed-over stays ₱350. Member shows Paid · Awaiting Handover and zero outstanding. A subsequent AO handover stamps a distinct batch and finishes at ₱400 handed over / ₱0 awaiting / no remaining dues, without modifying the first batch.
- Quick Share Canvas test verifies the unpaid member remains the first flagged row after the first handover, with `UNPAID · ₱50 due`; handed-over/awaiting values are ₱350/₱0.
- Unit coverage also preserves a partial member's remaining due after remitting their collected installment and retains review semantics for unknown requirements.
- Syntax and whitespace checks passed. Tests use synthetic data and mock transport, not live workspace/Firebase data.

## Working tree / limits
No commit, push, PR, merge or deployment performed. Earlier uncommitted Quick Share and wallet QR work remains intact. No Firestore/Storage rule changes are introduced by this handover extension. The previous wallet feature's emulator validation remains blocked by the missing Java runtime; this task does not resolve or supersede that outstanding security-validation prerequisite.
