# Use of contribution collections — shell 296

## Workflow
Contributions → activity → View details → Use of collections → Record use of collections.

For standard contribution activities (not Death Aid or project fundraising), record an actual payment from personal collections using purpose, paid-to recipient, amount, date, receipt/reference number and notes. The activity shows all-period Collected, Used for purpose, Transferred to funds and Remaining totals. An activity whose full collected amount has been directly used shows Fully used for purpose. This describes collected money, not whether every expected member contribution has been paid.

Collection-use entries are nested under their activity (`collectionUses`) and therefore follow the existing snapshot, workspace cache, JSON backup and shared snapshot paths. No new top-level register or Firestore collection is introduced. Members' contributionPayments and fund transactions are not changed by recording a use. Financial fund reports do not count this as another fund expense.

## Controls
- Integer-cent calculations, positive amount/date checks, duplicate-use-ID rejection and per-date nonnegative collection balances.
- Only personal collections are spendable; fund-supported and fundraising payments are not added to this balance.
- Transfers to funds and direct uses consume the same available collections. Existing fund/project contribution-source availability subtracts recorded uses, and transaction-source availability is rechecked after receipt reading.
- Payment voiding cannot reopen member dues when those collections have been used/transferred; it rechecks after confirmation.
- Activity/contributor deletion and force-deletion are blocked once collection-use history exists. Archive instead; void use with a reason to correct mistakes, retaining history and audit entries.
- Role/workspace checks on save and after asynchronous void-reason prompts; reviewer views are read-only.
- Import/offline-merge validation checks activities containing collection-use data.

## Visibility and reports
Activity cards show use/remaining status. Activity details include the register, CSV export and a separate print report with totals, payment records, void status and signatories. Transactions includes separate contribution-use rows labelled as separate from fund cash, without inflating fund income/expense totals. Existing member statements remain personal-payment/obligation statements and are not converted into spending reports.

This first version stores a receipt/reference number, not a new receipt-image attachment. Collection-use reporting is separate from existing named contribution payment reports; use the new CSV/print actions for the spending register.

## Validation
- All 649 local unit tests passed (includes unrelated untracked draft tests outside this change).
- New pure-model tests: Tanod full settlement, partial/transfer double-spend prevention, exclusion of fund-supported payments, invalid amounts/dates, backdating, wrong/archived activities, duplicate IDs, void restoration, unchanged input and separate-ledger fund totals.
- New browser workflow: save/reject overspend, unchanged member payments/fund cash, card status, CSV contents, print contents, snapshot roundtrip, deletion/payment-void blocks, void-with-reason, reviewer restrictions and 320/390/1200px layouts.
- Existing fund-transaction, member-account, contribution design, offline guest/recovery, mixed-version service-worker and 198 workspace layout cases passed.
- Diff whitespace check passed.

No real money moved. No commit, push, deployment or rules publication performed. Live Firebase synchronization/permissions and physical devices remain to be verified; this uses the existing shared-snapshot editor/sync mechanism, not a new server-transactional expense service. Old app clients must update before recording contributions, transfers or uses together so their availability checks include collection uses.
