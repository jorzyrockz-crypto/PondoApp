# Inspired UI preset — release203 / shell274

User chose to apply Blue + Pondo Artwork to existing inspired-UI users as well as first-time users, once, while permitting later customization.

Implementation:
- A device-local preset marker `pondo_inspired_blue_artwork_v1` guards the one-time application while inspired UI is enabled.
- Sets accent Blue, disables dynamic fund accent, sets Background Pondo Artwork, and resets the preview artwork override to Use selected background so a prior Plain/Contours override cannot hide the requested preset.
- Uses the existing appearance persistence path; no financial records or permissions change.
- Standard-only users retain their current choices until enabling inspired UI. Once applied, later accent/background/artwork changes survive reload and off/on toggles. Turning preview off restores the original layout, not the old pre-preset appearance choices; Settings copy now makes that explicit.
- Blocked local storage supports only session memory, consistent with other appearance controls; persistence cannot be guaranteed when storage is blocked.

Validation:
- New browser suite exercises existing-enabled and first-enable cases, standard-only preservation, the exact preset, override/dynamic reset, customization/toggle/reload persistence and unchanged financial snapshot.
- Final consolidated run: **45/45 browser suites pass**, exit0 (22 preview-specific, 9 preview-enabled, 14 conservatively classified baseline; background-picker explicitly tests both modes despite that heuristic label).
- **595/595 local unit tests pass**, including the six unrelated helper tests excluded from the PR.
- Updated the general preview fixture's old accent expectations to Blue and its toggle-off expectation to the newly saved Pondo background. Print comparison waits for actual expected computed styles instead of sampling after a fixed delay.
- Initial consolidated run was 42/45. Two contrast suites exposed an audit-helper bug: color(srgb ...) normalized channels from color-mix were read as 0–255 RGB. Fixed the parser and added a unit regression comparing equivalent srgb/rgba inputs; both 63-combination suites pass. The print comparison timing issue in the third suite was corrected without weakening the comparison. The entire final batch was rerun successfully.

These local checks do not verify live Firebase accounts, real devices, non-Chromium, screen-reader interaction or physical printing. Contrast helper samples computed color layers, not image pixels or full accessibility compliance. No merge or deployment.
