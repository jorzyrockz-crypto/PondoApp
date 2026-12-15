# Death Aid enforced member obligations — local implementation

## Status

Release **204**, shell **275**. Changes are local and uncommitted. No staging, commit, push, PR update, merge or deployment was performed for this request. Firestore rules were not changed. The older untracked `death-aid-obligations.js` and its tests remain separate and are not integrated.

## Storage audit and authoritative amount

The existing drive stores its suggested peso amount in `activity.deathAid.suggested`; the activity's top-level `amount` is always zero because this is a specially tagged activity. Member identities (`dam-…`) live on `deathAid.payments` rows, with potentially several installment rows per identity and drive. Some listed members are represented by `amount: 0` rows, not by a separate membership table.

- New/edited drives label the amount Required amount per member, require a positive value, and persist `requiredAmount` alongside the backwards-compatible `suggested` value.
- New online/manual entries persist `expectedAmount` in pesos, consistent with existing amount storage. Projection math converts to integer centavos.
- Manual entry permits amount paid zero to register an unpaid member; an explicit waiver checkbox permits expected zero. Existing snapshots are preserved when adding installments. Repeated zero registration of an already listed identity is rejected.
- Online-member prepopulation still requires current permissions, explicit confirmation and confirmed link handling. The confirmation now states the required obligation amount. It does not silently enroll all workspace members.
- Fallback: explicit entry snapshot → parent required/suggested amount → already-recorded paid total if no drive amount exists. Unpaid legacy zero with no required amount is review-needed, not a guessed balance. Conflicting installment expectations are review-needed.
- Import validation preserves nonnegative expected amounts and unpaid placeholders, but rejects zero funded payments/zero remittances. Voiding the last payment retains the identity and required-amount snapshot as an unpaid placeholder instead of erasing the obligation.

## Projection and UI

`deathObligations()` groups by drive ID + member identity. Each group's expected amount is counted once; installment payments are summed; outstanding is `max(0, expected - paid)`. Overpayment on one drive cannot offset another. `project().summary` exposes contributionOutstanding, deathAidExpected, deathAidPaid, deathAidOutstanding, unpaidCount and combined outstanding as `outstanding`.

My Account uses confirmed Death Aid summary data for its combined hero, shows the regular/Death Aid split, and displays expected/paid/outstanding rows and unpaid/settled pills. The remaining expected/paid cards are labeled Regular to clarify their scope. Missing/unconfirmed data preserves unavailable/review states, and confirmed empty Death Aid remains zero / No payments recorded. Payment claims remain for regular contributions only; Death Aid payments still use the existing authorized register workflow.

The manager directory shows the same split and Death Aid expected/paid/outstanding. Statements show current selected obligation totals and a Death Aid obligation table separately from date-filtered payment events. Selecting an obligation includes all installments for current balance math, even if a payment date is outside the date range. Hide-empty suppresses empty payment ledgers, not a selected current obligation. Handover remains a separate status and does not reduce member dues twice.

## Changed files

Core implementation:
- `index.html`
- `account-statement.js`
- `account-statement-ui.js`
- `member-account-ui.js`

Cache/release coordination:
- `sw.js`
- `member-payment-claims.mjs` (versioned import only)
- `refund-receipt-sync.mjs` (versioned import only)

Tests:
- `tests/death-aid-summary.test.cjs`
- `tests/death-aid.test.cjs`
- `tests/death-aid-modal.browser.cjs`
- `tests/member-account.browser.cjs`
- `tests/about-release.test.cjs`
- `tests/pwa-isolation.test.cjs`
- `tests/recovery-offline.test.cjs`
- `tests/shell-version.browser.cjs`
- `tests/offline-guest-workflow.browser.cjs`

Documentation: this file.

## Verification results

- `node --test tests/*.test.cjs`: **601 passed, 0 failed**. Includes six pre-existing local tests for the separate untracked helper, which is not integrated.
- **8 relevant browser suites passed**, with the member suite run in both standard and experimental UI:
  - `death-aid-modal`: required drive amounts, saved online expected amounts, unpaid manual registration, explicit waiver, payment/fund guards, duplicate prevention, void retention, access and navigation.
  - `member-account`: unpaid expected100/paid0 increases a 75 regular hero to 175; expected50/paid50 leaves the hero at 75; missing legacy required amount triggers review; confirmed empty shows zero; statement totals and manager directory split; existing claim/offline/link/role workflows.
  - `account-statement`
  - `account-statement-customize`
  - `account-statement-orphans`
  - `account-statement-pagination`: A4/Letter, 95 rows and repeated headers, short statements and signatories.
  - `phase3-identity-statement`
  - `experimental-ui-print`: four document types, computed styles/PDF page counts, unchanged CSV and financial snapshot.
- New unit coverage also checks drive fallback, explicit waivers, installment grouping, no offset between drives, selected-date/current-obligation separation, conflicting amounts, regular credits, overflow and exclusion of unrelated member data.
- Syntax checks and `git diff --check`: clean.

Existing expectations that treated unpriced zero placeholders as settled and voiding as identity removal were updated to the new obligation behavior. A statement hide-empty regression found during testing was fixed by keeping current obligations while suppressing an empty payment ledger.

No full 45-suite consolidated rerun, live Firebase account, physical-device, non-Chromium, screen-reader or physical-printer verification is claimed for this change.
