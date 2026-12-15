# Shared Quick Share Image — release 205 / shell 278

Supersedes the Death-Aid-only shell-277 implementation in this uncommitted feature.

## Implementation
- `quick-share-card.js`: one shared Canvas renderer, preview dialog and export workflow for Death Aid, contributions and fundraising. No external dependencies or network calls. Uses the local account-statement Death Aid obligation projector to group installments; contribution projection uses contributor IDs and their payment rows, scoped by the selected monthly period. Credits never offset another person's balance. Distinct identities with equal names remain distinct.
- 1080px-wide white PNG, auto-height, active workspace and Pondo mark, localized as-of timestamp, subject/date, period/filter metadata, project context badge, three unboxed financial columns, real names, pinned unpaid/partial rows, paid two-column grid, partial expected/paid details, partial count and polite footer/caption. Waivers and unresolved expected amounts retain explicit labels rather than falsely implying payment.
- Shared native preview dialog with immediate Show member list / Unpaid only toggles, accessible title, Escape and focus restoration. Access/workspace changes close the dialog. Exports re-read live source data; a cached PNG avoids unnecessary asynchronous regeneration before native file sharing. Unsupported platform APIs have fallback guidance. Excessively tall images request filtering/hiding the list rather than silently truncating names.
- Share file/caption, ClipboardItem PNG, PNG download and caption copy. Download names: `pondo-update-<subject-slug>-<local-date>.png`.
- `death-aid-share.js`: thin compatibility bridge only; no duplicate renderer.
- `index.html`: existing Death Aid Share update action and legend retained; shared module wired in. Contribution activity cards, dashboard contribution cards, and activity detail header have matching Share update buttons for Owner/AO (offline personal tracker also supported). Card sharing uses the selected/latest recorded month. Detail-header sharing additionally follows the active name/status filters and labels this narrower scope in the image/caption. Archived/settled records remain shareable. Prints and source data are unchanged.
- `sw.js`: cache includes bare and shell-278 shared helper/bridge; coordinated shell-278 imports and tests. Release remains 205 because this expands the same uncommitted feature. `member-payment-claims.mjs` and `refund-receipt-sync.mjs` retain the release-205 account-statement import bump from this feature.

## Tests
- `node --test tests/*.test.cjs`: **608 passed, 0 failed**, rerun after final renderer changes.
- `tests/quick-share-card.test.cjs`: selected month, project/fundraising, installments, current detail filters, no cross-member credit offset, equal-name identities, empty/settled records, invalid period/amount handling, dated safe filenames.
- `tests/quick-share-card.browser.cjs`: passed in standard AND experimental UI. Real canvas text and coordinates checked for contribution/fundraising totals, partial detail, unpaid pinning, paid grid, project badge, monthly selection and name/status-scope integration. Toggles and 320/390/820px light/dark/black dialog overflow checked.
- `tests/death-aid-share.browser.cjs`: passed after final changes; Death Aid real names, flags, grid, tall rosters, toggles, live totals/captions, file and clipboard payloads (mock platform APIs), PNG download naming, fallback, Escape/focus and access cleanup.
- Further passing browser regressions: death-aid-modal (includes role gates and record preview), contribution-zen, member-account (standard + experimental), shell-version, offline-guest-workflow, experimental-ui-print, contribution-print-pagination.
- New/extended test files: quick-share-card.test.cjs, quick-share-card.browser.cjs, death-aid-share.test.cjs, death-aid-share.browser.cjs, death-aid-modal.browser.cjs. Coordinated version expectations: about-release.test.cjs, pwa-isolation.test.cjs, recovery-offline.test.cjs, shell-version.browser.cjs, offline-guest-workflow.browser.cjs.
- JavaScript syntax and `git diff --check` clean. Synthetic contribution PNG visually inspected.

## Limits and working-tree state
No live Firebase, physical mobile share sheet, actual Messenger paste, non-Chromium or screen-reader testing. Native share/clipboard availability depends on secure-browser platform support; PNG download remains available.

No commit, push, PR, merge or deployment performed. Existing untracked screenshots and unused draft Death Aid obligation-model files remain untouched. Render previews used synthetic names and were kept outside Git.
