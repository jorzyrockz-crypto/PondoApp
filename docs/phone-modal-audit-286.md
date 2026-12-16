# Phone modal UX audit — shell 286

## Result
Audited **39 identified modal/workflow variants** at six phone viewport sizes with touch capability emulated, in both standard and optional Inventory-inspired UI: **468 passing layout cases**. This covers the identified dialog surfaces and key variants, not every possible permission, validation, async or populated-data state.

The initial pass found undersized close/action buttons, compact checkbox labels and editable fields smaller than 16px. Panels themselves already fitted the tested viewports and had reachable end controls. Two native dialogs (wallet and share) allowed Tab to leave their endpoint controls for browser chrome; phone-specific endpoint wrapping now keeps keyboard navigation within them.

## Implemented refinements
- `modal-phone.css`: screen-only phone/short-touch-landscape rules for 44px buttons and associated checkbox/radio labels, 16px editable inputs/selects/textareas, wrapping headings/buttons and safe-area-aware padding for shared action bars.
- Compact settings switch tracks remain visually unchanged: their associated enclosing labels supply the full touch targets.
- Custom file pickers keep their intentionally hidden 1px input controls. Their visible associated labels are the audited/enlarged touch targets; ordinary file inputs get full-width, 44px controls.
- `modal-phone.js`: wraps Tab/Shift+Tab at native-dialog endpoints only on phone layouts. Does not replace Escape handling, showModal background inertness, financial actions, or existing custom-modal handlers.
- `index.html` and `sw.js`: load/cache the helpers; shell and versioned imports bumped from 285 to **286**.
- Added `tests/phone-modals.browser.cjs` and `tests/modal-phone.test.cjs`. Updated shell assertions. Relevant existing browser test servers now serve `.css` as `text/css`, ensuring the new external stylesheet is actually applied during regression tests.
- No desktop redesign, print stylesheet changes, financial data changes or permission changes.

## Coverage
Viewports: **320×640, 390×844, 430×932, 390×420, 740×360, 932×430**. The latter three exercise reduced-height/landscape space; they do not emulate a physical OS keyboard.

| Area | Variants |
|---|---|
| Navigation / information | Quick action, About, presentation, settings, offline practice |
| Workspace / profile | Team, profile photo, workspace create, find, join |
| Funds / records | Fund, transaction, project, detail, fund settings, income edit |
| Contributions | Activity, contributor, payment, bulk contributors |
| Death Aid | Create, payment, detail, handover, acknowledgment draft |
| Payments / refunds | Other Funds payment, handover, expense/refund form, member refund, member payment claim, absence credit |
| Statements / sharing | Account statement, wallet QR, share image |
| App prompts | Alert, confirmation, text prompt, reason prompt |
| Entry | Sign-in / offline entry gate |

Every matrix case checks viewport bounds, no panel-level horizontal overflow, reachable final controls, 44px visible control/associated-label targets, 16px editable text, and an accessible dialog name. Real-open cases additionally check initial focus; Tab and Shift+Tab endpoints are checked at 390×844 in both styles. Matrix operations are verified not to mutate financial snapshot data.

### Important coverage distinction
The statement, member refund, member claim, absence credit, income edit, generic handover and auth-entry surfaces are explicitly marked **layout-only** in the broad matrix because authentic opening depends on session or record context. Their functional coverage comes from focused tests where available, not from bypassing guards and calling that end-to-end validation. Wallet uses a mocked authorized service, not real payment infrastructure.

Additional checks passed:
- Light/dark/true-black shared modal themes, contrast fallbacks and print hiding.
- 24 nested discard cases across themes, standard/preview UI and short/desktop viewports: Escape preserves drafts, focus returns and discarding does not change financial records.
- 96 optional-UI adoption combinations: surfaces, radius, close targets, bounds and unchanged finances.
- Existing financial workflow, member role and offline-shell regressions.
- Existing A4/Letter statement pagination, including eight obligation rows on one page, remains intact.
- Visual spot-checks of generated phone workspace-create and presentation screenshots; screenshots remain outside the change set.

## Test results
- `node --test tests/*.test.cjs`: **640 passed, 0 failed**.
- New phone matrix: **468 passed**.
- Existing browser regressions passed: modal-theme, forms-register, death-aid-modal, payment-wallet, account-statement-customize, account-statement-pagination, clay-profile, team-compact, other-handover, member-refund, member-account, quick-share-card, shell-version, offline-guest-workflow, experimental-ui-modal-discard, experimental-ui-modal-adoption, quick-action-input-mode.
- JavaScript syntax and Git diff whitespace checks passed.
- Detailed generated matrix results: `work-in-progress/phone-modal-audit/results.json` (ignored audit output).

## Remaining verification
No physical iPhone/Android keyboard, Safari/WebKit, browser chrome/safe-area hardware, screen reader, real Firebase/authentication or real payment verification was performed. No axe run was performed in this audit. Expanded validation/error/transport states and every tab of every settings dialog are not exhaustively covered. These limits prevent claiming every possible modal state is fully certified.

No commit, push or deployment performed. No Firebase rules changes required.
