# Experimental UI — shell 263 verification

Build: release 201 / shell 263. Local review date: 2026-11-09.

## Scope and safety

This is local Chromium verification with synthetic financial records and mocked account services. It is **not live Firebase authorization, a physical-device certification, or a complete accessibility audit**. No deployment, PR, merge, live payment, role change or identity reassignment was performed. The preview remains off by default. The separate unfinished Death Aid obligation foundation was not integrated.

## Automated verification

A consolidated runner is available at `scripts/audit-experimental-ui.cjs`. It runs the preview-specific browser suites and selected account, notification, refund, handover, recovery and print workflows, two at a time. Each suite has its own log, exit status and 240-second timeout. Results are written to ignored `work-in-progress/consolidated-ui-audit/`.

```sh
CHROMIUM_PATH=/tmp/chromium \
NODE_PATH=/tmp/pondo-browser/node_modules \
LD_LIBRARY_PATH=/tmp/al2023/lib \
AXE_PATH=/tmp/pondo-axe.min.js \
PYTHONPATH=/tmp/pondo-pdf \
node scripts/audit-experimental-ui.cjs

node --test tests/*.test.cjs
```

The paths above describe the current sandbox's existing test dependencies; they are not bundled production dependencies. Set appropriate paths in another environment. `AXE_PATH` enables the optional accessibility scans; without it those scans do not run.

### Covered areas

| Area | Local coverage |
| --- | --- |
| Preview lifecycle | Opt-in, reload persistence, opt-out/restoration and unchanged financial snapshot |
| Navigation and roles | Mocked Member/My Account/School Fund, manager navigation, Team role guards and workspace switching; not live role authorization |
| Main workspaces | Populated/empty states, spacing, cards, tables, responsive amounts, donation and Other Funds registers, Refunds and transaction filters/pagination |
| Modals | Bounds, names, initial focus, keyboard boundaries, reachable actions, nested discard, presentation settings, Team/profile and account statement controls |
| Appearance | Eight accents, custom/dynamic accents, themes/backgrounds, card styles, densities, hero skins, interface scale, artwork and reversal |
| Accessibility | Existing 84-scan original/preview comparison plus scoped modal/register scans; no claim of zero baseline issues or full compliance |
| Documents | Four-document preview-off/on computed-style/PDF page-count checks and CSV/data invariants; separate statement and contribution long-pagination workflows |
| Recovery and notifications | Mocked recovery notices, offline-sync cases, notification permission outcomes and workspace scoping; not OS notification delivery |

### Added stress coverage

`tests/experimental-ui-stress.browser.cjs` exercises **90 latest-surface appearance/reflow combinations**: five routes × three widths (320/640/1280 CSS pixels) × three themes × two preference variants, including custom/dynamic accents, flat/glass cards, comfortable/extra-compact density, artwork/plain backgrounds and 100/115% interface scale.

Additional checks:
- Chromium forced-colors focus indicator and reduced-transparency glass fallback.
- Delayed My Account loading in three themes.
- Offline transition with a late response that must not replace unavailable state.
- Permission/connection failure, reconnect and confirmed refresh.
- Failed claim-history read remains explicitly unconfirmed, not a confirmed empty history.
- Unsupported MIME type, oversized (>10 MB), corrupt image, valid tiny PNG preparation and removal using actual browser file inputs.
- Failed receipt retrieval produces an unavailable/verification warning.
- Financial snapshot unchanged throughout.

These are **reflow-equivalent CSS viewports**, not native browser 200–400% zoom or mobile software-keyboard tests. The tiny valid image verifies preparation/preview behavior, not real receipt legibility or camera orientation.

### Findings during consolidation

- The initial batch passed 40/41 suites. The workspace-switcher fixture hard-coded an indigo hover color, although the preview intentionally follows the selected accent. Its assertion now compares against the resolved accent token; the preview rerun passed.
- A standard-mode switcher run exposed animation-timing noise in its fixed-delay width check. It passed on rerun; the fixture now waits for the required geometry before asserting, retaining the same 310px width requirement and diagnostic geometry output.
- No new production UI or financial logic changes were required for this verification pass. Shell remains 263.

### Final results

**42/42 browser suites passed** in the final consolidated run:
- 20 preview-specific suites.
- 9 workflows explicitly running with preview enabled.
- 13 baseline workflow suites without a preview opt-in hook; these are regression support, **not experimental styling proof**.

**594/594 unit tests passed** in the final unit run. The count includes six tests for the separate unfinished Death Aid calculation module; passing them does not mean enrollment/claims integration is implemented.

The final batch includes the 90-case stress test with attachment/error checks. The broader accessibility suite completed its 84 original/preview scans; its comparison passing does not certify zero baseline accessibility issues. Long-statement fixtures verified A4 and Letter six-page/95-row documents, repeated headers and intact signatories, plus short/branded/monochrome cases. Four-document experimental print isolation and CSV/financial invariants passed.

The workspace-switcher test also passed separately in standard mode. The consolidated run was repeated after the accent-token correction; its final process exit code was 0. Logs/results remain in the ignored audit directory.

## External verification — explicitly pending

| Priority | Check | Status / reason |
| --- | --- | --- |
| High | Real Android Chrome and iPhone Safari keyboards, visual viewport, orientation and touch | **Not tested:** no physical device/browser session available |
| High | Live Owner, AO, Reviewer, Project Manager and Member sessions, server-confirmed role/access transitions | **Not tested:** local mocks are not authenticated account evidence; use dedicated test workspace, not production role changes |
| High | Real failed/slow Firebase writes, conflict/recovery and retry behavior on an interrupted connection | **Not tested live:** client-side simulations and existing transaction/unit tests only |
| Medium | Firefox, Safari/WebKit and Edge-specific rendering | **Not tested:** only the supplied Chromium executable is available; no cross-browser pass inferred |
| Medium | Native browser 200%/400% zoom and real Windows high contrast | **Not tested natively:** viewport reflow and Chromium media emulation only |
| Medium | VoiceOver/NVDA reading order, announcements, nested focus and table navigation | **Not tested:** no real screen reader available; axe is not a replacement |
| Medium | OS permission prompts, installed-PWA/background notification delivery | **Not tested:** mocked permission outcomes only |
| Medium | Real camera receipts, large-resolution photos, EXIF orientation and legibility | **Not tested:** synthetic image preparation/rejection only |
| Medium | Every document/page, real print dialog and physical printers | **Not tested exhaustively:** selected PDF/style/page-count and long-pagination fixtures only |

See [manual/device checklist](experimental-ui-manual-review.md) for safe steps and the result template. Pending checks must be recorded as passed/failed/blocked/not tested on the actual device/account; none are implicitly signed off by this report.
