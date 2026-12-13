# Artwork visibility — shell 269 / release 203

## Extracted reference approach

Inspected CustodianPro's downloaded reference `inventory.html` from `jorzyrockz-crypto/Portable-School-Inventory`, CSS section “Faded school art behind the top of Home / the teacher's screen” (around lines 703–737).

- `body.page-art` layers a page-color gradient over a separately sized image, no repeat.
- Default top fade: 30% light / 40% dark; becomes opaque further down. Portrait image is shifted upward rather than stretched to the full document.
- Landscape has its own positioning and asset.
- `art-wide` uses a lighter 10% top / 45% middle light fade (55% / 75% dark), an image-sized strip independent of document height, and a solid canvas below.
- Header can be translucent; cards stay readable. We did not copy CustodianPro's header styling or its unrelated forms.

## Pondo adaptation

Prior Pondo workspace backgrounds used an 85–86% uniform veil; preview used roughly 88–91% at the top, fading to opaque. This concealed the new artwork.

Now the clay artwork has a 12% light / 22% dark top veil, 35% / 48% at 16rem, then fades to the page canvas. True black uses 45% / 68%. These are adaptations for the already-muted Pondo clay illustrations, not exact copies of the reference constants.

Image size is 100% width with natural aspect ratio, independent of page length. Landscape is top-aligned. Portrait is moved upward (`center calc(10rem - 125vw)`) so the bottom clay objects enter the visible upper strip before the fade. Standard and experimental modes use the same composition logic. This does not alter login artwork.

Cards remain opaque. Section headings and the tracker scope notice get solid backing where they sit over art. Preview Plain/Contours override behavior remains intact. Reduced-transparency preference restores a plain canvas; all changes are screen-only.

## Validation

- Background picker passes 60 selections plus 12 exact theme/orientation/UI asset cases, with natural sizing, veil values and scroll attachment assertions.
- Existing appearance suite passes: artwork modes, plain OLED black, persistence/reversal and 30 theme/background combinations.
- Four-document print isolation/PDF page counts and CSV/data checks pass.
- 594/594 local unit tests pass; six tests belong to an unrelated untracked helper excluded from the PR.
- Captured phone/desktop light/dark screenshots; reviewed phone-light and desktop-dark renderings. Screenshots remain ignored.
- Full consolidated suite, physical devices and live accounts were not retested for this change.
