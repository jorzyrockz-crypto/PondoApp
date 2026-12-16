# Fixed app canvas and unboxed experimental heroes — shell 293

## Changes
- Added an aria-hidden, pointer-transparent, viewport-fixed background layer inheriting the current body's selected theme/artwork. It is used in both UI modes and avoids depending on mobile support for background-attachment:fixed.
- Experimental workspace headings and Overview/My Account balance hero containers no longer have an outer card background, border, shadow or backdrop blur. Inner financial tiles, status badges and action buttons remain distinct and interactive.
- Reset vibrant-skin hero text to theme-aware colors so white text does not remain on a transparent light canvas. Hide the standard-only balance skin picker while experimental mode is active; the saved skin remains available in standard mode.
- Reduced transparency/high contrast/forced colors restore a solid banner backing. Print does not include the fixed layer or these screen-only appearance changes.
- Styles linked and cached in shell 293, with aligned recovery cache references. No financial logic, permissions or Firestore rules changed.

## Validation
- 90 workspace header layout cases passed across three themes and three widths.
- Fixed-canvas geometry remained unchanged during actual page scrolling in standard/experimental modes, light/dark/true-black, phone and desktop. Canvas background follows the body's current artwork; it never receives pointer events.
- Standard header computed styles matched with/without the new stylesheet; fixed layer is hidden in print.
- 198 workspace layout cases, dedicated experimental phone-port checks, 162 spacing cases and 54 density cases passed.
- Appearance controls and four-document print isolation (including PDF page counts, unchanged CSV and financial snapshot) passed.
- Member account, wallet and offline guest/recovery workflows passed.
- Automated axe baseline comparison passed; existing baseline findings remain. Not a zero-violations certification.
- All 643 local unit tests passed; diff whitespace check passed.
- Reviewed a 390px light-mode Overview screenshot.

Physical mobile Safari/Android scrolling, paint performance and device accessibility have not been verified. Synthetic browser state does not prove live authorization. No commit, push, PR, merge, Firebase deployment or rules publication performed in this pass.
