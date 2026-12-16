# Individual Account Statement refinement — shell 285

## Changes
- `account-statement.js`: added a read-only unified ledger with oldest-first period/activity sorting, date-ordered payment details, per-obligation status, safe subtotals, and unmatched-payment fallback. Orphan contribution receipts can be explicitly selected via an exact name suggestion or confirmed contributor source link; receipts linked to a different account are not suggested. No workspace payment records are changed.
- `account-statement-ui.js`: merged Contributions & Payments and Death Aid tables (six columns each), compact installment details, subtotals, paid/partial/unpaid and separate custody status badges. Long installment lists use continuation rows without repeating monetary totals. Optional officer separate payment log is off by default and resets between sessions; hidden for members.
- Summary: four KPIs for total paid (regular + Death Aid), regular balance, Death Aid balance and combined outstanding. Nonzero fund-paid/fundraising chips remain separate. Compact mode retains separate totals for other categories. Completeness, unavailable identities, omitted selections, exclusions and unconfirmed suggestions remain visible.
- `index.html`: navy #1E3A5F, #F8FAFC headers/subtotals, #E2E8F0 hairlines, tabular/right-aligned amounts, pastel status fills with exact print color, compact logo/letterhead and warning callout. Screen preview switches to two KPI columns on narrow phones; print retains four columns. Scoped named statement pages use 12mm margins without changing other report layouts. Monochrome remains supported.
- `sw.js`, versioned imports and shell expectation tests: shell 285.

## Financial/date semantics preserved
Expected, paid, outstanding, statuses and KPI totals use current selected obligations across all dates; payment detail rows and the optional audit log use selected transaction dates. Statements explicitly say these are not historical end-date balances. Credits do not offset other months/drives. Additional unmatched selected payments are displayed but excluded from obligation KPIs/subtotals with an explicit warning. Handovers describe custody, not payment of member dues. Refunds and other categories remain separate and are not combined into a bank balance.

## Validation
- Full `node --test tests/*.test.cjs`: 637 passed, 0 failed.
- Browser tests: account-statement, account-statement-customize, account-statement-orphans, account-statement-pagination, member-account, shell-version, offline-guest-workflow passed.
- Unit/markup tests cover chronology, subtotal math, installments, status and zero placeholders, fallback receipts, immutable input, KPIs and officer logs.
- PDF tests: eight merged obligation rows (six monthly contributions + two Death Aid drives), multiple installments, subtotals, notices and footer fit one page on A4 and Letter. Short statements with signatures and branded/monochrome outputs also fit one page.
- Long 95-installment statement: 6 A4 pages / 7 Letter pages, repeated headers, each collector marker exactly once, intact signatories and no source buttons printed. PDFs inspected with pypdf. Default color output retains color even with printBackground disabled; monochrome PDF has no colored drawing or logo.
- Syntax and diff checks passed. Tests use local/mock workspace data; no live Firebase or physical printer validation.

No commit, push or deployment. No Firebase rules change required.
