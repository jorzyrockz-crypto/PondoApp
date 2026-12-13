# All-workspace artwork check — release203 / shell271

## Scope and fixes

Checked top-card artwork styling in Overview, Funds, Projects, Contributions, Refunds, Transactions, Reports, My Account, Members records and the member School Fund overview.

Found that Refunds/Transactions page-specific selectors overrode the frosted header, and the actual Reports header class (`reports-page-head`) was missing from the frosted selector. Added that class, member-page-header (School Fund), and explicit workspace ancestors so the intended styling wins consistently. Classic main/member balance heroes retain the shell270 treatment. Detail tables, forms and report papers are not made translucent.

## Verification

- **90 header layouts pass**: 10 workspace sections × 3 themes (light/dark/black) × 3 widths (320/768/1200). Checks computed 88%-surface color, backdrop blur and page overflow. The layout fixture directly shows existing sections; it is not proof of live role authorization.
- Focused glass suite also checks solid inner financial tiles, vibrant-hero preservation, plain/contour/baseline isolation, reduced transparency, higher contrast and forced colors.
- **Fresh consolidated run: 44/44 browser suites pass**, exit0. Includes member/account workflows, permission cases, refunds, transactions/register chrome, report/statement print isolation, offline recovery, accessibility comparison and stress cases.
- Runner classifications: 21 preview-specific, 9 preview-enabled, 14 conservatively labeled baseline. One of those 14 is the new background-picker suite, which explicitly toggles both standard/preview but does not use the runner's environment-variable naming heuristic. Do not treat other baseline suites as experimental styling proof.
- **594/594 local unit tests pass**; six are for an unrelated untracked helper excluded from the PR. `git diff --check` clean.

Initial consolidated run was 43/44: Other Funds purpose cards sampled a dark-mode color transition after a fixed 300ms delay (RGB channels off by one). Replaced that timer with a wait for the unchanged exact expected color. Individual rerun and full final 44-suite rerun pass. No production financial behavior was changed to address that test.

Results/logs remain in ignored `work-in-progress/consolidated-ui-audit/`. Real devices, live Firebase-role accounts, non-Chromium browsers, screen-reader behavior, native zoom and physical printing remain unverified. Accessibility comparison does not establish full compliance.

No merge or deployment.
