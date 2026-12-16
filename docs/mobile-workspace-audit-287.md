# Mobile UI/UX refinement — shell 287

## Scope and outcome
Extended the pending phone-modal audit to the main workspace UI. The new matrix covers 11 page/view configurations at 320, 390 and 430px, in light, dark and true-black modes, with the standard and optional Inventory-inspired UI: **198 passing layout cases**.

No wholesale redesign was needed. With the supplied long names and large amounts, the tested pages already avoided page-level horizontal overflow and the visible header/bottom navigation targets already met the size check. Confirmed remaining issues were compact card action targets and the report logo picker.

## Improvements
New screen-only `mobile-workspaces.css`:
- Increase Dashboard “View all” and getting-started dismiss controls to 44px targets.
- Increase fund/project/contribution delete controls to 44px without changing their existing confirmation or authorization behavior.
- Increase the Death Aid member-count link and transaction title buttons to 44px targets.
- Make the report logo file picker full-width, 44px high and 16px text.
- Add explicit visible keyboard focus outlines to the affected card actions.
- Retain compact page spacing, existing card/table layouts, navigation structure, desktop appearance and print typography. No global overflow hiding or reduced financial text was used to mask layout issues.

`index.html` loads the stylesheet; `sw.js` caches it. Shell/versioned imports are now **287**, including the earlier uncommitted modal helpers. The modal work from shell 286 is preserved; its historical audit is documented in `phone-modal-audit-286.md`.

## Coverage and evidence
Views: Dashboard, Funds, Other Funds, Donations, Projects, Contributions/Death Aid, Refunds, Transactions, Reports, My Account, Members.

The matrix checks page overflow, visible navigation/button target sizes, editable field sizing and immutable financial snapshot data. It includes long record names and large peso amounts. My Account and Members are exposed as **layout references**, not proof of authorized access. Existing focused member tests use mock account/transport contexts.

At 320px an additional real click sequence verifies Funds navigation, More → Transactions, opening/dismissing a transaction detail, and More → Reports. Existing register tests cover populated Other Funds rows and filtering where the broad matrix's fixture is empty.

## Results
- `node --test tests/*.test.cjs`: **641 passed, 0 failed**, retaining all pre-existing mobile-workspace tests.
- New workspace browser audit: **198 passed**.
- Preserved modal audit: **468 passing cases**, documented separately.
- Targeted browser regressions passed: light-bottom-navigation, experimental-ui-manager-nav, notification-mobile, dashboard-overview-revamp, forms-register, member-account, shell-version and offline-guest-workflow.
- New `tests/mobile-workspaces.browser.cjs`; appended stylesheet/cache assertions in `tests/mobile-workspaces.test.cjs`.
- Generated matrix data: `work-in-progress/mobile-workspace-audit/results.json` (ignored; not a shipped artifact).

## Limits / release state
This is a local Chromium/touch-emulated audit, not exhaustive certification of every populated state, role, async failure, screen reader or physical iOS/Android keyboard. No production account or financial data accessed. Physical Safari/Android and hardware-safe-area checks remain recommended.

No commit, push or deployment performed. No Firebase rules changes required.
