# Frosted artwork top cards — shell270 / release203

In the experimental UI, page headers and the classic Overview/My Account balance hero now use an 88% surface-color layer plus 10px backdrop blur when Pondo Artwork is actually active. This lets a small amount of the illustration show through without fading the text or controls themselves. Inner financial tiles stay solid. Vibrant hero styling is preserved.

This is deliberately scoped: standard UI, Plain/Contours, other backgrounds, tables, dialogs and printed reports are unaffected. Browsers without backdrop-filter keep the existing opaque background. Reduced-transparency, higher-contrast and forced-color preferences force opaque surfaces and remove blur.

Validation: new experimental-ui-artwork-glass browser suite passes across three themes/two widths with solid inner tiles, vibrant preservation, real emulated reduced-transparency media via CDP, contrast/forced-colors, and preview/baseline isolation. Member browser workflow and four-document print/PDF/CSV/data isolation pass. 594 local unit tests pass (including six unrelated excluded helper tests). No full consolidated rerun or physical device/live account checks in this pass.

## Shell272 light-mode adjustment

At user request, light-mode top-card surface opacity is now 83% instead of 88% (transparency rises from 12% to 17%, five percentage points). Dark and true-black stay at 88%. Accessibility fallbacks remain solid. Focused glass suite passes all 90 workspace layouts with explicit light/dark alpha expectations and preference/override checks; 15 release/cache tests pass and whitespace checks are clean. No full browser/unit batch rerun for this small adjustment. Release remains203.
