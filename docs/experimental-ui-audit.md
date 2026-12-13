# Experimental UI audit status

The Inventory-inspired UI remains off by default, device-local and reversible.
Current working versions: release 201, shell v248.

## Verified in the local browser harness

- Seven workspace screens: Dashboard, Contributions, Funds, Projects, Refunds, Transactions and Financial Statements controls.
- Widths 390, 768 and 1200 pixels; light, dark and true-black themes.
- 63 empty-state and 63 synthetic populated-state combinations: no page-level horizontal overflow, local Inter available, heading font consistency.
- Selected headings, summary labels/values and header branding meet automated contrast thresholds (4.5:1 ordinary text, 3:1 large text). The helper composites background colors; it does not analyze artwork, gradients or every rendered element.
- Populated fixtures include long names, large amounts, project allocations, donations, partial contributions, Death Aid and a refund. Snapshot equality checks verify that navigation/theme changes do not alter the synthetic financial records.
- Member Account screenshots cover three widths and three themes. Existing Member Account, role write-guard and School Fund Overview suites pass with preview enabled using mocked team state/transport.
- Refund itemization and funding, Quick Actions routes/permissions, notification filters/read-state/keyboard behavior and Fund Settings safeguards pass with preview enabled.
- Preview behavior suite verifies opt-in, persistence, reversal, themes, selected surfaces, keyboard confirmation dismissal and sampled print/data isolation.

## Commands

Browser suites require Playwright Core and a compatible Chromium installation. Configure `CHROMIUM_PATH`, `NODE_PATH` and any required browser library path for your environment.

```sh
node --test tests/*.test.cjs
node tests/experimental-ui.browser.cjs
node tests/experimental-ui-audit.browser.cjs
node tests/experimental-ui-populated.browser.cjs
PONDO_TEST_EXPERIMENTAL=1 node tests/member-account.browser.cjs
PONDO_TEST_EXPERIMENTAL=1 node tests/member-role-guards.browser.cjs
PONDO_TEST_EXPERIMENTAL=1 node tests/member-school-fund.browser.cjs
PONDO_TEST_EXPERIMENTAL=1 node tests/refund-item-layout.browser.cjs
PONDO_TEST_EXPERIMENTAL=1 node tests/refund-funding.browser.cjs
PONDO_TEST_EXPERIMENTAL=1 node tests/quick-actions.browser.cjs
PONDO_TEST_EXPERIMENTAL=1 node tests/notification-zen.browser.cjs
PONDO_TEST_EXPERIMENTAL=1 node tests/fund-settings.browser.cjs
```

Screenshots/results are written under ignored `work-in-progress/` directories, not shipped assets. Screenshot capture does not imply every image has been manually reviewed.

## Remaining verification

- Live signed-in Owner, AO/Disbursing Officer, Reviewer, Project Manager and Member sessions: role-specific navigation, actual server-confirmed access, slow/reconnecting states.
- Real devices, touch/landscape behavior, browser zoom and non-Chromium browsers.
- Full screen-reader and accessibility audit; contrast coverage currently samples common text, not every badge, control, icon, focus ring or background image.
- Comprehensive document/PDF pagination review. Printed document designs intentionally remain separate; current automated checks sample styles rather than validating every printed page.
- Further specialized dialogs and unusual attachment/error/loading states as encountered.

No live records, permissions or notification delivery were changed by these mock-browser audits. No deployment is performed by these commands.

## Deeper automated WCAG comparison

`tests/experimental-ui-accessibility.browser.cjs` runs axe-core against the populated seven-screen fixture at 390px and 1200px, comparing original and experimental styling across light, dark and true-black themes (84 scans). Set `AXE_PATH` to an installed axe-core `axe.min.js`; the engine is a test-only external prerequisite, not a shipped app dependency. Findings are written to ignored `work-in-progress/accessibility-audit/`.

This pass identified and corrected small green amount text and report-help contrast, plus dashboard accessible names that omitted visible card text. Dashboard cards now derive their accessible names from visible content; prior action guidance is retained as an accessible description. Those semantic fixes apply to both styles; contrast rules remain preview-only.

The scan checks for preview regressions against the current original UI, not against a historical version. A passing comparison does not establish that either UI is fully accessible. All-dialog and screen-reader audits remain separate work.

## Working tables and financial typography

Preview-only type scale: main balances 32–40px, summary values 22–26px, card values 18px, ledger amounts 15px and working-table amounts 14px. Financial columns use Inter with tabular lining numerals, right-aligned headers/cells and no-wrap values. Working tables use 13px body text, 11px sentence-case headers and 12px secondary details. Existing mobile card and horizontal-scroll patterns remain in place; print documents are excluded.

`node tests/experimental-ui-tables.browser.cjs` checks populated Contributions, Death Aid and donation tables at 320, 390, 768 and 1200px across three themes (36 combinations), including amount alignment/no-wrap/tabular numerals, page overflow and unchanged financial snapshots. Screenshots are ignored under `work-in-progress/table-ui-audit/`.

The type scale also covers fund source metric labels/tiles, contribution and fund/project detail stats, Death Aid overview/review figures, School Fund Overview KPI values and amount badges, Members/My Account record text, and report-control KPI labels. Dense fund cards use adaptive metric columns to give large figures more room; school/member regression suites retain access and unavailable/stale-data checks.

Entry forms use 13px semibold labels, 12px normal-weight helper copy, 14px desktop fields and 16px narrow-screen fields. Numeric entry fields use 16px tabular numerals and right alignment. Shared form/register and cash-donation browser suites support `PONDO_TEST_EXPERIMENTAL=1`; both and Quick Actions routing passed with the preview enabled after the form pass. No validation/save logic changed.

Team dialogs and account/workspace menus now share the preview heading, label and field sizes. Team compact-layout, workspace-switcher and clay-profile suites support `PONDO_TEST_EXPERIMENTAL=1` and pass with the preview enabled. Team action-dialog selectors are scoped to their overlay to distinguish them from the profile-photo dialog; the switcher hover-color assertion accepts the preview palette only when explicitly enabled.

The expanded dark/true-black scan found dim report-preview labels; these now use the preview secondary-text color and 12px text. After the fix, all 84 original/preview accessibility scans pass the no-new-findings comparison. This remains a comparison, not a claim of zero baseline issues or complete accessibility compliance. Table layout checks now include 320px screens (36 combinations).

## Print/export isolation

`node tests/experimental-ui-print.browser.cjs` compares original/preview computed styles for every element in four generated document types and compares their A4 PDF page counts: cash report (2 pages), donation acknowledgment (1), contribution acknowledgment (1), and Death Aid acknowledgment (1) in the synthetic fixture. It also compares downloaded report CSV text and verifies the financial snapshot is unchanged. PDFs/results stay in ignored `work-in-progress/print-ui-audit/`.

This catches style leakage and page-count regressions, not pixel-level PDF differences, physical-printer behavior, all statement types, or all pagination cases. No production assets changed in this test-only pass; shell remains v244.

## Modal assessment

`AXE_PATH=/path/to/axe.min.js node tests/experimental-ui-modals.browser.cjs` assesses nine modal routes (fund, project, Settings, contribution, Death Aid, Other Funds payment, refund, fund details and nested fund settings) at 320/390/768/1200px and light/dark/true-black: 108 layout combinations. It asserts panel bounds, panel-level horizontal overflow, dialog naming and initial focus. Tab/Shift+Tab boundary checks and optional axe scans run for each route at 390px in light mode; these are not full keyboard or accessibility scans at every size/theme.

Findings corrected in shell v245: Settings lacked dialog semantics, a named close button/scale slider, initial focus, and keyboard containment. It now receives search focus, retains Tab/Shift+Tab within the panel, and restores a visible prior trigger when closed. These semantic/keyboard fixes apply in both UI modes. Preview contrast fixes cover add-record eyebrow text and dim Other Funds/refund helper labels.

All 108 layout/name/focus checks, nine keyboard-boundary checks and nine scoped light-theme axe scans passed after fixes. Remaining modal routes (including signed-in-only states, nested confirmation/discard sequences, soft-keyboard/short-height behavior and screen readers) still require review. Modal screenshots and findings are ignored under `work-in-progress/modal-ui-audit/`. Current working shell is v245 (release 201).

### Short viewports and nested discard confirmations

The modal layout suite now includes 390×480 and 1200×480 short viewports in addition to four 800px-high widths, across three themes (162 route/size/theme combinations). It verifies the final enabled button can be scrolled into the viewport, in addition to panel bounds/name/focus checks. Browser viewport shrinking does not emulate every mobile soft-keyboard or visual-viewport behavior.

`node tests/experimental-ui-modal-discard.browser.cjs` checks 24 Fund Settings/donation discard scenarios: preview on/off, three themes, and short-mobile/desktop viewports. Escape preserves the edited draft and returns focus to the input; confirming discard closes the form, restores nested fund-detail interactivity, and leaves the saved financial snapshot unchanged. These are synthetic local routes, not live-team conflict or recovery tests. No additional production change was needed in this pass; shell stays v245.

### Additional modal routes

The layout suite now also covers Quick Actions, About, presentation settings and the offline Team panel: 13 routes × six viewport sizes × three themes = 234 combinations. All panel bounds, initial focus, names, horizontal overflow and last-action reachability checks passed. All 13 light-theme/390px scoped axe scans and forward/backward Tab boundary checks passed after correcting About description/release-heading contrast. This does not cover every signed-in Team state or a real screen reader. Preview-only About text fixes advance the shell to v246; release stays 201.

### Dark/true-black modal accessibility

Scoped axe scans and forward/backward Tab boundary checks now run at 390×800 for all three themes: 39 scoped scans and 39 keyboard-boundary checks across the same 13 routes. The expanded scan found dim Team header kicker text in dark/true-black; it now uses the preview secondary-text token. All scans, keyboard checks and 234 modal layout combinations passed after the fix. This is not every modal state or signed-in workflow. Shell v247, release 201.

## Card layout and decorative icon consistency

Working cards in Dashboard/Funds/Projects/Contributions share a 16px radius, 16px narrow-screen/20px desktop padding, 16px title hierarchy and 12px supporting copy. Cards use flexible column layout; existing status badges and warning semantics remain independent. Decorative fund/project/contribution icons share 40px tiles, 20px glyphs and the preview accent palette; 24px-viewBox outline glyphs use 1.8px strokes. Distinct purpose symbols remain; this is not a replacement of every icon family or clay illustration in the application. Delete controls retain destructive styling and gain consistent 16px glyphs/36px minimum desktop targets, 44px on coarse pointers.

`node tests/experimental-ui-cards.browser.cjs` validates populated cards in four workspaces at four widths and three themes (48 combinations), checking radius/padding, flexible layout, icon dimensions, no card overflow and unchanged financial data. Card review caught old Dashboard footer negative margins; they are removed in the preview, and long fund titles now wrap. The 84-scan workspace accessibility comparison and 583 unit tests passed after the change. Shell v248, release 201.

## Appearance controls in the preview

Release 201 / shell v249 connects the preview to the existing Appearance preferences: preset/custom/dynamic accents, light/dark/true-black backgrounds, card styles, density, hero skin, scale and chart visibility. Palette overrides use preview-only properties and screen-only CSS so printed documents retain their original styling. Turning the preview off reapplies the original Appearance styling; preferences survive reload. Existing currency formatting is not replaced.

The dedicated Appearance browser suite passed eight accents plus custom/dynamic selection, 30 theme/background combinations, four card styles, three densities, hero skins, scale, chart visibility, preview reversal and reload persistence. Currency was not separately asserted in this suite. Regression checks passed: 63 populated workspace combinations, 48 card combinations, 84 accessibility comparison scans, and four print-document computed-style/PDF-page comparisons with unchanged CSV/financial snapshot. These automated checks do not replace live-device, screen-reader or signed-in-role review. No deployment performed.

## Background artwork — shell v250 / release 201

Added a device-local, preview-only Artwork selector: use selected Background (default), Accent contours, or Plain canvas. The latter two temporarily replace the canvas without overwriting the saved Background. The selector is disabled when the preview is off; selection persists across reload and responds to cross-tab storage events. Existing Pondo Artwork now fades into the preview canvas, uses a portrait-friendly mobile size, and scrolls instead of using fixed attachment. Soft Wave also scrolls. Accent contours use static CSS gradients and the active primary palette, with no new image download or interaction-blocking overlay. True-black canvas remains black; reduced-transparency preference removes decoration. All styling is screen-scoped.

Passed: 18 artwork/theme/viewport combinations (390/1200px), accent response, no horizontal overflow, black canvas, preview reversal and reload persistence; existing Appearance checks; core preview browser suite; four print document computed-style/PDF-page comparisons and unchanged CSV/snapshot; 583 unit tests. This is automated validation, not a claim of visual review on actual devices or every artwork/background combination. No deployment or PR.

## Rendered accent fixes — shell v252 / release 201

Fixed a genuine CSS specificity regression: dark/OLED palette constants outweighed the later body-only Appearance aliases. Aliases now match theme selector specificity. Topbar, headings, focus outlines and FAB shadow now follow the selected accent instead of fixed navy/indigo. Semantic status colors remain independent. Topbar tagline is white to retain contrast on the contrast-adjusted accent. Preview assets have shell-specific URLs for cache invalidation.

Added rendered topbar/active-navigation/heading checks for all eight preset accents across light/dark/black (24 combinations), beyond the earlier inline-token assertions. Appearance/artwork, core preview and four-document print-isolation browser suites passed. The 84-scan accessibility comparison caught low tagline contrast after recoloring; passed after correction. All 584 unit tests pass. Not every custom accent/element/state is covered by axe. No deployment or PR.

## Settings / Transactions assessment and direct artwork — shell v253

The preview artwork dropdown now includes Pondo Artwork explicitly. It uses the preview's fading/portrait treatment independently of the saved Background, and persists device-locally. Selecting Use selected background still restores the underlying background. Existing print-only behavior is unchanged.

Settings options now wrap within the panel, inputs have bounded widths, sliders follow the accent, and background choices use two columns on narrow screens. All six Settings panels were checked at 320/390/768/1200px across light/dark/black (72 combinations). This checks overflow rather than every setting's business behavior.

Transactions now uses one full-width working ledger, with Audit and void history below rather than reserving 280px alongside it. Desktop headings and rows share column tracks and padding; amounts remain right-aligned/tabular/no-wrap; narrow-screen rows put amounts on their own line. Removed the conflict between individually rounded preview rows and the shared ledger container, unified borders/surfaces and date/fund text. A synthetic long-name desktop screenshot exposed the overly narrow old ledger; light desktop ledger and dark mobile Appearance screenshots were inspected after changes. Screenshots remain ignored.

Dedicated tests pass 12 populated Transactions size/theme combinations (amount bounds/header alignment, no page overflow, unchanged financial snapshot), 72 Settings panel checks, direct Pondo artwork and persistence without changing the saved Background. Appearance/artwork/core preview/print-isolation browser suites and 584 unit tests passed during the pass; the 84-scan accessibility comparison passed after final layout changes. Live accounts, actual devices, keyboard/AT review of every Settings control remain outside this automated assessment. No deployment or PR.

## Compact Team management — shell v254 / release 201

Preview Team now uses a workspace select plus explicit Switch button instead of an expanded row for every workspace. Options keep workspace names/roles; choosing an option alone does not switch. The button delegates to the existing guarded switching workflow. Loading/recovery messages remain visible. Original UI retains its expanded list.

Team color and icon use existing native selects side by side in the preview, hiding the duplicate chips. Existing instant local preview, explicit Save, scope reset and permission behavior remain in place. Original UI keeps its choice chips.

Member identity/role is shown in compact cards. Permitted management controls live in native More disclosures, with one open at a time and Escape returning focus without closing Team. Existing action handlers and self-role/self-removal restrictions are unchanged; non-managing members do not get a More control. Preview toggling refreshes the Team presentation; default styling restores the original rows.

Dedicated synthetic-Team browser suite passes dropdown/selection-without-switch, two-column choices and unsaved preview, member disclosure/link delegation, owner self-guards, AO/member control visibility, Escape and preview-off restoration, plus 12 theme/width combinations. Existing default Team reference suite, experimental Team dialog suite, core preview suite and all 584 unit tests pass. These are local/mocked role checks, not a backend authorization or live-account test. No deployment or PR.

## My Account summary tiles — shell v255

Tightened the three linked-account summary tiles with aligned 32px icon headings, consistent 24px tabular amounts, 12px supporting text, controlled spacing and a compact Death Aid status/source-action footer. Desktop uses three columns; tablet uses two with Death Aid spanning the row; narrow phones stack the tiles. The source action retains a 44px minimum target. Amount calculations, identity links, handover states and source-inspection behavior are unchanged. Preview-only CSS; original member workflow also tested.

Validated the existing mocked member-account workflow in default and preview modes; added grid/amount-size/no-card-overflow checks for 320/390/768/1200px across three themes (12 combinations). Inspected the light desktop rendered screenshot. All 584 units and four-document print isolation pass. No deployment, commit or new PR in this pass.

## Manager bottom navigation — shell v256

Fixed the six-item manager navigation wrapping More onto a second row: mobile preview now uses six equal tracks, bounded button sizing and wrapping labels. Rules match the existing desktop/coarse-landscape sidebar breakpoints rather than overriding the sidebar. Member scrolling navigation and non-manager five-item navigation are untouched.

Dedicated browser suite passes single-row/no-item-overflow checks at 320/390/700/768/1000/1023px across light/dark/black (18 combinations), with More opening at every size. Core preview and 584 unit tests pass. Actual touch-device review remains pending. No deployment or PR.

## Orphaned identity links and Death Aid summary — shell v257 / release 201

Shared account-statement helpers now explicitly test Death Aid member identity existence separately from paid amounts, and diagnose missing Death Aid/contributor links by exact source ID. The current register stores listed-but-unpaid members as amount:0 placeholder rows, not as a separate roster. Such rows are valid sources and never invalidate another linked paid total. Missing IDs keep the Death Aid total unavailable with an Owner/AO Unlink instruction; revoked links no longer block it. Invalid/truncated/offline cases remain unavailable.

Link Accounts labels absent sources Missing / deleted record, automatically opens the linked section when the selected account has an orphan, exposes the exact ID and existing Unlink action, and disables reassignment of absent sources. Revocation still uses the existing confirmation, clean/online workspace, scope/role, expected-target and revision/history flow. Missing in the loaded snapshot is not asserted to prove server deletion. Diagnostics retain sync/comparison warnings. Statement candidate review also lists orphan Death Aid/contributor links separately from monetary candidates, includes a printed incompleteness warning, and offers administrative review in Team after closing the statement dialog.

588 unit tests pass, including ₱50 + orphan => unavailable and ₱50 + valid zero placeholder => ₱50. Browser checks passed: orphan link revocation for Owner/AO and cancellation, orphan contribution cleanup, no financial snapshot changes, ordinary-role guard; statement orphan exact-ID diagnostics/target filtering/Team delegation/printed warning/valid zero source; default and preview member-account workflows; statement customization; A4/Letter pagination; four-document preview print isolation; mixed-version worker regression. A customization comparison had transition-timing noise, so its test now disables animation/transition and serves CSS with its correct MIME type. PDF pagination required the existing isolated /tmp/pondo-pdf Python dependency path. No commit, push, PR or deployment performed for this pass.

## Shared desktop insets / compact mobile gutters — shell v258

Measured the reference pages before changing spacing: My Account and Members added 28px top / 12px side padding inside the desktop main wrapper; ordinary workspaces had no section inset. On 390px phones, references stacked 10px section padding on top of 16px main gutters. Preview sections now share the desktop reference inset and 1240px maximum section width. Intermediate widths use 20px top / 8px side section insets; phones <=600px use zero section inset and one 12px main gutter. Existing main bottom clearance is retained for navigation.

Shared header/panel padding is 22px desktop, 18px intermediate, 12px phone. Shared working cards use 20/16/12px respectively; compact/extra-compact preferences still reduce card padding, with 10/8px phone variants. Narrow summary cards use responsive no-wrap amounts to prevent currency splitting. My Account mobile primary actions use two columns and >=44px targets after the real member workflow exposed a 320px four-button-row overflow. Scoped selectors avoid dialog/paper internals and table cell density.

Validation: 162 layout-only page/theme/width checks across nine workspaces at 320/390/768/1024/1200/1440px, 54 density checks, header-edge alignment, no nested phone gutter, mobile summary fit, unchanged financial snapshot and preview-off restoration; 48 card combinations; 63 populated workspace combinations during the pass; Appearance suite; 72 Settings / 12 Transactions layout combinations; 36 financial table checks; mocked member-account workflow; final 84-scan accessibility comparison and core preview suite; four-document print isolation; all 588 unit tests. Reference member pages are exposed for geometric checks only, not authorization; actual member behavior is covered by the separate mocked workflow. Light 390px Funds and 1440px Dashboard screenshots were inspected; screenshots remain ignored. Actual devices/AT remain manual review. No commit, PR or deployment in this pass.

## Shell 259 — remaining modal language audit

Screen-only styling follow-up; release remains 201. Experimental UI remains opt-in.

| Modal family | Audit result / adoption |
| --- | --- |
| Presentation settings | Missing dedicated preview surface; now uses shared surface, 24px shell, heading, backdrop, 12px controls, tabs and explicit selected scope. Customize controls and live-preview container themed without changing actual slides or accent swatches. Footer text wraps without clipping. |
| Offline practice | Previously unadapted; themed dialog, cards, headers, helper copy, controls and footer, including true black. Simulation warning retained. |
| Create / Find / Join workspace | Shell already adapted; completed kicker, close targets, copy, mobile padding, focus ring and shared backdrop. Existing nested dialog/inert behavior retained. |
| Profile photo | Shell already adapted; completed shared account header, copy, picker surface, backdrop and close control. Portraits and account-save logic unchanged. |
| Account statement | Shell already adapted; completed review panel, candidate/helper text, controls and close target. Selectors avoid the paper preview and printed document. |
| Quick Action | Completed newer favorites/recent/select/back controls and backdrop; close now at least 44px wide as well as high. |
| Fund / Project entry, contribution forms, Death Aid, Other Funds / handover, fund settings / income edit, Refunds, member claim / request, details, Team, Settings, About, alert / confirmation / reason prompt | Existing preview styles retained; related backdrops and shared close controls normalized where missing. Broad modal regression covers primary flows; no workflow or permissions changes. |
| Authentication gate | Intentionally outside the opt-in signed-in/offline workspace shell. Not restyled by this pass. |

Validation:
- New `experimental-ui-modal-adoption.browser.cjs`: 8 modal variants × 4 widths (320/390/768/1280) × light/dark/true-black = 96 surface/radius/bounds/overflow checks. Checks close targets, presentation selection, footer text fit, preview-off isolation and unchanged financial snapshot. Optional axe scans cover all 8 variants in 3 themes at 390px. Team action/profile are local UI checks, not live authentication/backend verification.
- Existing broad modal test waits for asynchronous Quick Action dismissal before opening the next dialog, preventing a close-timer focus-restoration race in the fixture; includes focused-element diagnostics on failure.
- Unit suite: 594 passing (includes six pre-existing unfinished Death Aid foundation tests; no integration of that separate task).
- Print isolation: all four document types retain computed print styles and PDF page counts; CSV and finances unchanged.
- Visually inspected phone presentation settings and workspace-create dialog; corrected clipped presentation footer label and low-contrast selected-scope helper copy.

No Firebase deployment, PR, or merge performed. Root screenshots and unrelated unfinished Death Aid foundation files are not part of this styling change.
- Final broad modal regression: 234 combinations passed, including viewport fit, horizontal overflow, dialog naming, initial focus, keyboard boundaries and axe checks for the scanned panels.

## Shell 260 — secondary surfaces audit

Continued the opt-in preview audit beyond modal shells. Release remains 201; no financial or authorization changes.

- Notification center: completed unread counter, ordinary notification symbols/avatar fallback, close / mark-read controls, send-reminder and browser-permission controls, typography and focus/theme consistency. Backup/warning visual semantics retained; disabled offline send remains disabled.
- Identity review: preserved the floating pill (not a banner); themed open state, review panel, helper copy and >=44px actions. Panel height is additionally bounded by available viewport space so it stays within 390×480 landscape. While notifications are open, the pill sits below the header stacking context rather than covering notification text/actions; no DOM lifecycle or reminder dismissal changes.
- Historical link panel: aligned typography, disclosure and action sizes; flexible bounded reassign select supports long duplicate-name context on phones. Source/proof/link APIs unchanged.
- Member name suggestions: added bounded surface/border, 44px minimum options, helper text and explicit keyboard-selected accent state. Duplicate-name context, manual entry and explicit-identity selection logic unchanged. This is styling only, not the separately unfinished Death Aid enrollment/autosuggestion feature.
- Existing warning/save/access notices were inspected and intentionally retain semantic warning colors; no global neutralization of status/error styles. Header menus already have experimental surface rules.

Validation:
- New `experimental-ui-secondary-surfaces.browser.cjs`: 60 surface fit/overflow checks across 320×800, 390×800, 768×800, 1280×900 and 390×480 in light/dark/true black; >=44px reminder/suggestion/link actions; long source IDs/reassign labels; reachability within existing scroll containers; duplicate-name keyboard highlight/Escape; offline send disabled; exact workspace reminder isolation; notification-vs-pill hit testing; preview-off height restoration; unchanged financial snapshot. Six axe scans at 390×800 across reminder and notification surfaces (two surfaces × three themes); populated link actions are a UI-only fixture, not backend link verification.
- Existing member-autocomplete workflow passed (explicit selection, bulk lines, offline reminders, identity isolation and Death Aid linking using mocks).
- 96 modal-adoption combinations passed, including optional axe scans.
- 594 unit tests passed. Four-document print computed styles/PDF page counts, CSV and financial data unchanged.
- Visually inspected short-screen link reminder and phone dark notifications; corrected the pill covering notification content found in that review. Generated screenshots/results stay ignored.

No commit, push, PR, merge, or Firebase deployment performed. Unrelated Death Aid foundation files and root screenshots remain untouched.
- Core preview regression also passed: opt-in/persistence/opt-out, light/dark/black, modal/table styling, mobile layout and print/data isolation.

## Shell 261 — register chrome, filters and empty states

Continued the experimental UI audit on populated financial workspaces. Preview remains opt-in; release 201 unchanged.

Findings/fixes:
- Donation table cells already had preview styling, but the surrounding receipt register, labels, header copy and pager retained legacy colors. Added bounded shared surfaces/borders/typography and aligned header/pagination actions to >=44px.
- Donation filter layout now uses five desktop tracks, two tracks <=1000px with full-row search, and one track <=380px; fields are min-width:0, phone font-size:16px. Existing date/filter handlers and table's accessible horizontal scroll region remain unchanged.
- Donation and Transactions pagination share a bounded padded surface with wrapping action groups. Previous/Next/disabled state, page counts and focus behavior are unchanged.
- Workspace `.empty-state` panels now match shared surface, dashed border, helper text and heading tokens. Scoped to working tab sections, not report/paper/document internals; empty illustrations retain their category colors.
- Financial detail close controls and project detail actions have >=44px targets; helper/footer/empty copy uses shared readable text. Financial amount direction/status colors are untouched.

Validation:
- New `experimental-ui-register-chrome.browser.cjs`: 60 layout checks across 320/390/768/1280px in light/dark/true black, with 25 populated donation receipts; exercises actual donation/transaction Next/Previous, no-result filtering, project empty state, 44px pager/close targets, themed register, preview-off filter restoration and unchanged financial snapshot. Three axe scans cover populated donation register at 390px across themes. UI-only synthetic data, no cloud calls/writes.
- Existing 36 populated table checks pass: financial column alignment, tabular numerals, no-wrap amounts and unchanged records.
- 594 unit tests pass. Four-document print computed-style/PDF-page-count isolation passes; CSV and financial snapshot unchanged.
- Inspected populated dark phone donation page screenshot; generated audit files remain ignored.

No commit, push, PR, merge or deployment performed. Unrelated unfinished Death Aid calculation foundation and root PNGs remain untouched.
- Existing populated-workspace regression also passed: 63 screen/theme/viewport combinations with no reported layout findings.

## Shell 262 — Other Funds purpose cards and payment register

Follow-up on the separate Other Funds view, not donation receipts. Preview-only screen CSS; release remains 201.

- Completed purpose-section/card/stat surfaces, register and handover-inbox chrome, headings and helper typography for light/dark/true black. Category card accents remain; receipt totals are still explicitly not proof of custody.
- Bounded search/purpose controls and standardized 16px phone inputs. Preserved desktop scrollable table and existing labelled mobile cards, their data-labels and action permissions.
- Purpose cards become one column <=420px; received totals and mobile register amounts span the available row at this width so large no-wrap financial figures remain readable.
- Review and payment actions >=44px. Improved focus outline; status badges retain their existing meaning.
- Visual review found desktop per-cell hover creating disconnected colored rectangles in mobile cards. Mobile cells now have transparent backgrounds over a single themed row/hover surface; desktop table hover is unchanged.

Validation:
- New `experimental-ui-other-funds.browser.cjs`: 48 layout checks across 320/390/768/1280px × three themes; themed panel/card surfaces; large ₱9,876,543.21 amounts; mobile grid/card continuity on hover; actual search/no-result and purpose-card/select filtering; 44px targets; three axe scans; UI-only populated handover-inbox fixture; preview-off restoration and unchanged receipt/cash/custody snapshot. Fixture does not send/confirm a live handover.
- Existing Other Funds purpose suggestions/cards/filter/totals/access/persistence suite passed.
- Existing mocked handover request/confirmation/print workflow passed.
- Donation/register regression: 60 checks and three axe scans passed.
- 594 unit tests pass. Four-document print computed styles/PDF page counts, CSV and financial snapshot unchanged.
- Inspected phone dark Other Funds register screenshot and corrected card hover; generated images stay ignored.

No commit, push, PR, merge or deployment. Unrelated unfinished Death Aid foundation and root screenshots remain untouched.

## Shell 263 — Refunds comparison, transparency and timelines

Preview-only screen styling; release 201 unchanged.

- Completed comparison/transparency/my-request card surfaces, shared headings/helper copy, amount typography and timeline backgrounds. Request/log containers, disclosure counts and log-row copy also adapted after phone screenshot review exposed remaining legacy blue section surfaces.
- Preserved negative cash warning colors and amber identity flags. Neutral status badges retain their existing labels; these styles do not imply independent verification, approval or receipt.
- >=44px review disclosures; themed filter and focus states; 16px phone filter input. At <=420px comparison and request-amount tiles stack to provide room for large financial figures.
- Did not modify refund approval/payment/linking/visibility code or any financial record.

Validation:
- New `experimental-ui-refund-review.browser.cjs`: 48 layout checks across four widths and three themes, additional theme-surface assertions for My requests/Active/Log, requester/unlinked filter behavior, disclosure target, negative warning color, offline transparency guard, three axe scans, preview-off restoration and unchanged financial snapshot. Synthetic account/payment data; no cloud writes.
- Existing requester, transparency and cash-comparison browser workflows pass (synthetic/mocked).
- 594 unit tests pass. Four-document print computed-style/PDF-page-count isolation passes; CSV and financial data unchanged.
- Inspected dark 390px transparency/my-request view; generated screenshot is ignored.

No commit, push, PR, merge or Firebase deployment. Unrelated unfinished Death Aid foundation files and root PNGs remain untouched.

## Consolidated shell 263 verification — 2026-11-09

Completed a final 42/42 browser-suite batch on the accumulated shell 263 styling: 20 preview-specific suites, nine explicitly preview-enabled workflows, and 13 baseline supporting suites (not preview styling proof). Final unit run: 594/594 passing. Added a reusable two-worker local runner with individual logs, bounded suite timeouts and JSON status under ignored work-in-progress.

Added `experimental-ui-stress.browser.cjs`: 90 latest-surface custom/dynamic-accent/card/density/artwork/interface-scale/reflow combinations; forced-colors focus and reduced-transparency fallback; delayed load, stale late response after offline, permission/connection failure, reconnect, unconfirmed claim history and unsupported/oversized/corrupt/valid attachments plus failed receipt retrieval. Mock services only; no financial changes.

Consolidation found a stale hard-coded switcher hover-color expectation (now resolved against the actual accent token) and a fixed-delay menu-geometry timing race (now waits for required geometry before asserting). Final batch including the corrected switcher and new stress suite passes; standard switcher also passes separately. No production styles/logic changed in this verification-only pass, so shell remains 263 / release 201.

Updated the manual-checklist build header and added [verification report](experimental-ui-verification-263.md) distinguishing automated passes from external pending work. Real mobile keyboard/device, live account/server role/write, non-Chromium, native zoom/high contrast, VoiceOver/NVDA, real camera/OS notification and physical-printer checks remain explicitly untested—not inferred from simulation. No deployment, PR, merge, push or live financial operations performed.
