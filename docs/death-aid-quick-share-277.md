# Death Aid Quick Share — release 205 / shell 277

## Implementation
- `index.html`: per-record Share update icon, action legend, Owner/AO authorization, workspace-scoped preview integration, responsive native dialog styling, versioned imports, release note.
- `death-aid-share.js`: dependency-free offline Canvas renderer using the existing local account-statement obligation projection. Groups installments by member identity without merging equal names. Real record names; unpaid/partial rows first, paid two-column grid; explicit review/waiver states. 1080px width and content-driven height; very large images show guidance to hide/filter the roster. Local workspace name, as-of timestamp, deceased/date, collection/handover totals, list toggles, and matching summary caption.
- Export controls: Web Share file payload when supported, ClipboardItem PNG copy, PNG download, caption copy with manual-selection fallback. Unsupported APIs and cancelled shares have status feedback. No upload, network requests, or financial writes are performed by the helper. Permission/workspace changes close the preview; actions regenerate from current records and recheck access.
- `sw.js`, imports in `member-payment-claims.mjs` / `refund-receipt-sync.mjs`, and version expectations: release 205 / shell 277, including both bare and versioned helper in offline cache.
- Tests: new `tests/death-aid-share.test.cjs` / `tests/death-aid-share.browser.cjs`, extended Death Aid modal integration, coordinated about/PWA/recovery/shell/offline expectations.

## Verification
- Full `node --test tests/*.test.cjs`: 604 passed, zero failed.
- Browser suites passed: death-aid-share; death-aid-modal; member-account (standard and experimental); shell-version; offline-guest-workflow; experimental-ui-print.
- Canvas test checks actual draw text for real names and status pills, pinned full-width rows, two-column paid layout, long-roster height growth, toggles, current totals/caption, unsupported sharing feedback, PNG clipboard/file-share payloads (mock platform APIs), PNG download filename, Escape/focus restoration, and access revocation cleanup.
- Integration verifies the record action opens a 1080px preview with matching totals and only Owner/AO workspace roles qualify.
- JavaScript syntax and whitespace checks passed. Generated sample PNG was visually inspected; subject/date/financial-strip spacing refined.

Native OS share-sheet behavior and actual Messenger paste are browser/platform-dependent and were not physically tested. Clipboard and file-sharing APIs require a supported secure browser; download remains available. Tests use synthetic names, not live workspace data.

No commit, push, PR, merge, or deployment performed for this feature. Existing untracked screenshots and unused draft obligation files remain untouched.
