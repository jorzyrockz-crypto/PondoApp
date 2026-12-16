# Experimental mobile design port — shell 288

Ported CustodianPro-inspired phone presentation into the existing opt-in experimental UI. Enable the experimental design preview to see it; standard mode is not replaced.

## Changes
- Compact workspace headings and clay icon tiles.
- Rounded action surfaces with wrapping, touch-sized controls.
- Three equal-width Funds tabs with icons above labels and no horizontal panning.
- Density-aware cards and inset summaries, preserving theme and palette tokens.
- Phone-sized search fields without inherited oversized flex spacing.
- Stacked fund-card amounts to accommodate long peso balances.

The new `experimental-mobile.css` is scoped to experimental mode and screen widths up to 600px. It is linked and included in the offline shell cache. No finance workflows, Firestore rules, or deployment changes were made.

## Validation
- Dedicated component browser checks at 320/390/430px across light, dark and true-black themes passed.
- Funds tab keyboard ArrowRight, Home and End navigation passed.
- Standard-mode restoration, desktop isolation and print isolation passed after waiting for existing style transitions to settle.
- Finance snapshot remained unchanged.
- 198 workspace layout cases passed (member-only pages are layout references, not authorization tests).
- All 641 unit tests passed.
- `git diff --check` passed.

Browser checks use Chromium and synthetic data. Physical iOS/Android devices, Safari, on-screen keyboards and screen readers were not verified. No commit, push or deployment was performed.

## Continuation: broader regression checks
- Experimental appearance controls passed, including theme/background combinations, density, accent, restoration and persistence.
- Automated axe accessibility comparison passed against the standard UI baseline; existing baseline findings remain. This is not a claim of zero accessibility violations.
- Manager bottom navigation and accessible More popup passed at six widths across three themes.
- Artwork/glass surface checks and 90 workspace header layouts passed.
- Spacing checks passed: 162 page/theme/width cases and 54 density cases.
- Print regression passed for four document types, including PDF page counts; CSV and snapshot remained unchanged.
- Offline guest creation, persistence, navigation and recovery checks passed.
- Mixed-version service-worker regression passed.
- All 468 phone-modal layout cases passed.
- Added explicit phone regression assertions for compact 44px search wrappers, touch-sized search inputs and long fund amounts fitting their stacked cells. Dedicated phone-port suite passed again.

The axe dependency was installed only into the temporary browser-test environment, not the repository.

## Visual polish continuation
Reviewed phone captures of Projects, Contributions, Refunds and Reports. Corrected the Contributions search wrapper's oversized flex basis and gave long activity names a full-width identity row, with Delete/Share actions underneath. Aligned Projects summary insets and project-card padding/corners with the mobile Funds treatment. All changes remain screen-only, experimental-only and <=600px.

Added activity title width, action placement, compact search and overflow assertions at 320/390/430px in light/dark/true-black. Dedicated phone checks, 198 workspace cases, 162 spacing cases, 54 density cases and all 641 unit tests passed again. Snapshot and standard-mode/desktop/print isolation checks passed. Visually reviewed the updated Contributions capture; no commit, push or deployment.
