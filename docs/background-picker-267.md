# Background button previews — shell 267 / release 202

All ten Background controls now include a decorative thumbnail above the readable label, using the actual light/dark/true-black palette, gradients, dot pattern and local artwork assets. Image attachment is scroll inside thumbnails rather than viewport-fixed. Original selection handlers and keyboard operation remain; aria-pressed now exposes the selected state. Available in standard and experimental UI. The separate experimental artwork override still works as before.

Validated:
- New background-picker browser suite: 60 selections (10 backgrounds × 3 themes × standard/experimental), keyboard selection, pressed state, visible thumbnails, pattern/image presence, mobile overflow and unchanged financial snapshot.
- Existing experimental appearance suite passes: accent controls, 30 theme/background combinations, artwork variants, persistence and preview reversal.
- 594/594 unit tests pass; diff whitespace checks clean.
- Inspected generated phone screenshot of the options.

Added the new browser suite to the consolidated runner for future runs; a full consolidated rerun was not performed in this pass. No live-account or physical-device claims. No PR or deployment.
