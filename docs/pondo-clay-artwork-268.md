# Pondo clay artwork — release 203 / shell 268

Four new AI-generated, optimized JPEG background assets (about 325 KB combined): light/dark × portrait/landscape. Tactile matte clay replaces the neon style for the Pondo Artwork option and login gate. Lavender/gold finance motifs and generous clear space preserve the identity and accommodate UI overlays. Existing unrelated Soft Wave artwork remains unchanged.

Theme selection follows the existing light/dark/system/auto/true-black resolution. True black uses the dark artwork under the existing black veil. CSS orientation queries choose a dedicated composition, not a crop of the other layout. Both standard and experimental UI use the same asset family; preview plain/contour choices remain unchanged. Background picker shows the actual artwork without the workspace's text-readability veil. All four assets are precached offline. Existing artwork files are retained to avoid breaking old cached clients.

Validation:
- Background picker: 60 selections across 10 backgrounds × 3 modes × 2 UI variants.
- Added 12 theme/orientation/UI combinations checking the exact resolved image for workspace, login and thumbnail, plus successful image decoding.
- Existing experimental appearance suite passes, including persistence, reversal and artwork variants.
- Print isolation passes for four document types, PDF page counts, unchanged CSV and financial snapshot.
- 594/594 unit tests pass (includes six unrelated local helper tests excluded from the PR).
- Reviewed all four generated assets. Full consolidated browser suite not rerun for shell268; physical-device and live-account testing remain unverified.

No deployment or merge.
