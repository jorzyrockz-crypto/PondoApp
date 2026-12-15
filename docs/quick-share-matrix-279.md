# Monthly Matrix Quick Share — release 205 / shell 279

Extends the still-uncommitted shared Quick Share feature documented in `quick-share-card-278.md`. No commit, push or deployment performed.

## Changed files for this extension
- `quick-share-card.js`: matrix projection, responsive Canvas renderer, monthly default view and segmented view/range controls. Existing single-period, Death Aid and shared export paths retained.
- `index.html`: passes view/range to the contribution projection and styles compact, responsive segmented controls in standard/experimental and light/dark interfaces.
- `sw.js`: next shell 279, coordinated versioned imports and cache URLs. Release stays 205 for this ongoing uncommitted Quick Share feature.
- `tests/quick-share-matrix.test.cjs`: new matrix calculation and edge-case tests.
- `tests/quick-share-matrix.browser.cjs`: new matrix integration/Canvas/export/layout tests.
- `tests/quick-share-card.browser.cjs`: confirms monthly default then switches to Selected Month for existing single-period assertions.
- Shell expectation updates: `tests/about-release.test.cjs`, `tests/pwa-isolation.test.cjs`, `tests/recovery-offline.test.cjs`, `tests/shell-version.browser.cjs`, `tests/offline-guest-workflow.browser.cjs`.
- This report. Earlier uncommitted shared-feature files/tests remain in the working tree; existing screenshots and unused draft obligation-model files are untouched.

## Behavior and calculation choices
- Monthly Matrix is the preview default for activities with `monthlyPeriods`; Selected Month uses the active single-period projection, including existing detail-header filters.
- Schedules of six months or fewer show the whole schedule. Longer schedules default to Up to current month and expose Full schedule. Dates and the current-month boundary use local time.
- Displayed-month totals include only recorded source rows for those months. Full-schedule expected/collected totals can include future recorded expectations/advance payments, but future balances are not yet due. Fully prepaid future cells are green; unpaid/part-funded future cells are neutral. Missing/exempt cells are neutral, and missing cells never invent an expected amount.
- Per-month balances are clamped before summing. Credits on one month/member cannot pay another month/member's balance.
- Cross-month row alignment uses exact recorded names for display only, never identity linking. If the same name occurs more than once in any scheduled month, its records stay separate rather than guessing identities. Duplicate-name separation is noted in the caption.
- Members with balances are pinned highest balance first, then name; due-free members follow. Unpaid only hides due-free rows without changing the displayed-month financial totals/caption. Show member list hides the matrix while retaining the summary.
- Vector paid/partial/unpaid/upcoming icons, wrapped names, warm due rows/accent and due pills, clean settled rows, Linked Project context, period/rate metadata, scoped caption and quiet footer.
- PNG width is 1080px for up to six displayed months and 1280px above that. More than 12 displayed months use repeated readable column bands within the same auto-height PNG, retaining all months/members. Extremely tall canvases offer filter/hide guidance instead of truncating.
- Existing Share, Copy Image, Download PNG and Copy Caption are reused. Filenames remain `pondo-update-<slug>-<local-date>.png`.

## Verification
- Full `node --test tests/*.test.cjs`: **613 passed, 0 failed**.
- Ten relevant browser suites passed: quick-share-matrix, quick-share-card, death-aid-share, death-aid-modal, contribution-zen, member-account, shell-version, offline-guest-workflow, experimental-ui-print, contribution-print-pagination.
- Matrix and shared-card browser suites additionally passed in experimental UI.
- Matrix coverage: paid/partial/unpaid/upcoming models, exemptions/missing cells, future advance payments, no cross-month credit offsets, exact-name grouping/duplicate separation, current/full range, empty and future-only ranges, scoped totals/caption, pinned sorting, monthly default/Selected Month transitions, range control visibility, Unpaid only and Show member list, caption copy, PNG download naming, long names/25-month/30-member multi-band height, and 320/390/820px light/dark/black modal overflow.
- Synthetic 1280px matrix PNG visually inspected. JavaScript syntax and `git diff --check` passed.

Platform limits remain: native Messenger paste, actual OS file-share sheets, physical devices, non-Chromium, live Firebase and screen-reader behavior have not been physically tested. Export-platform APIs use the existing fallbacks and mock tests; no live member data was used for screenshots.
