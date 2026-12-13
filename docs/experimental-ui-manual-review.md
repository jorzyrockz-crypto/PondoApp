# Experimental UI: live-browser and device review

Target working build: release 201 / shell v258.

## Before testing

- Confirm this build is available in the browser being tested. These changes are not deployed by the coding session; an older published build will not contain all refinements.
- Use Settings → Appearance → Inventory-inspired UI · Preview to enable the device-local preview. Record browser, OS, viewport/device, theme and role.
- Prefer a dedicated test workspace and synthetic records. Do not create payments, approve requests, change roles, restore members or delete records merely to assess styling in a real financial workspace.
- Do not share passwords, session tokens, private invitation links, receipts or identifiable financial screenshots. Redact screenshots before sharing them.
- Compare preview on/off using the same record, filters and theme. Do not expect settings to sync to another device.

## 1. Navigation and role-specific views

Use existing authorized accounts; do not change production roles for this review.

| Role | Review | Expected |
| --- | --- | --- |
| Owner | Dashboard, Members Record, Team, own My Account | Management role remains intact when opening own records; administrative actions remain scoped to management views. |
| AO / Disbursing Officer | Funds, refunds, Members Record, own My Account | Existing administrative access remains unchanged; own-account navigation does not change role. |
| Reviewer | Readable records and available refund-request flow | No edit/payment controls appear solely because preview is on; denied actions remain denied. |
| Project Manager | Assigned/currently authorized workflows | Preview does not expand access beyond the existing application rules. |
| Member | My Account, School Fund Overview, claims/refunds | Only existing authorized personal/aggregate views appear; manager-only Members navigation stays hidden. |

For each available role, check active navigation, long workspace names, labels, scrolling, empty/unavailable/loading states and sign-out. Record any role unavailable for testing rather than marking it passed.

## 2. Actual phone keyboard and small-screen behavior

Test at least one Android Chrome or iPhone Safari device where available.

1. Open each available form: fund, project, transaction, donation, Other Funds, refund, contribution and payment claim.
2. Focus the lowest input, open the software keyboard, and move between fields using the keyboard's Next/Previous controls.
3. Verify the focused field can be brought above the keyboard and Save/Cancel remains reachable by scrolling. Check both portrait and landscape.
4. Dismiss the keyboard. Confirm the modal does not remain displaced, trap the page in an unusable scroll position, or leave a blank strip.
5. Without submitting, close the form. For forms with existing discard confirmation, cancel once to retain the draft, then confirm discard.
6. Open a long table and scroll its own region sideways. The surrounding page should not become wider than the screen. Amounts should not split mid-number.

Viewport shrinking in automated tests does not establish a pass for these keyboard/device checks.

## 3. Desktop keyboard and browser zoom

- Check the normal browser zoom setting, then 200%. Use 400% for a focused reflow check if feasible.
- Navigate with Tab/Shift+Tab: the active element should have a visible indicator, modal focus should stay in the active dialog, and Escape should close or cancel the topmost dialog according to the existing workflow.
- After a dialog closes, focus should return to a visible, meaningful trigger. It should not land behind another open modal or in a hidden menu.
- Confirm control labels, amount columns and action buttons remain readable without overlapping. Horizontal scrolling within genuinely wide data tables is expected; page-level horizontal overflow is not.
- Check Chrome/Edge and Firefox or Safari where available. Do not mark untested browsers passed.

## 4. Screen-reader checks

Use an actual supported combination, such as VoiceOver with Safari or NVDA with Firefox/Chrome.

- Open Settings: confirm the dialog name, search label, close button and Interface scale slider are announced meaningfully.
- Open a second-level confirmation: verify focus/announcement moves to it and returns to the form when canceled.
- Read dashboard KPI cards: visible names and values should be represented, with action guidance available as a description.
- Navigate Contributions, Death Aid and donation tables: confirm column headers correspond to cells, and monetary values are understandable.
- Verify unavailable/stale data is announced as unavailable, not as a confirmed zero or payment state.
- Confirm notification unread state is not communicated by color alone.

Automated axe results do not replace these checks.

## 5. Visual and print review

- Review light, dark and true-black using long names, large amounts and mixed payment states already present in a safe test workspace.
- Check contrast, font sizes/weights, summary hierarchy, financial column alignment, status badges, clipped text and truncated buttons.
- Compare print previews/PDFs with the experimental switch off/on. Look at every page, especially repeated table headers, row breaks, signatures, receipts and margins.
- Use synthetic records for any physical print test. Compare against the original design; no new official document design is intended.

## Report template

```text
Build / shell:
Device / OS / browser / zoom:
Viewport or orientation:
Role (no account identifier needed):
Theme / preview on or off:
Screen or modal:
Steps:
Expected:
Observed:
Does it also occur with preview off?:
Redacted screenshot/video (optional):
Status: passed / failed / blocked / not tested
```

## Exit criteria

Record actual results per role/device/browser. Keep untested items explicitly pending. Address reproducible preview regressions before considering default enablement. The switch remains experimental and off by default; this checklist does not authorize deployment, production-data changes or default enablement.

## Appearance integration review

- Change accent (including custom/dynamic), background, theme, card style, density, hero skin, scale and chart visibility with preview enabled; check readability and retained selection after reload.
- Compare currency formatting and amounts before/after changes without editing records.
- Turn preview off and confirm the original UI respects the same preferences. Review actual print output separately; preview styling must not leak into documents.

- Review Preview background artwork: selected background, Accent contours and Plain canvas. Check mobile portrait/landscape composition, accent response, readability, reload persistence and reduced-transparency fallback. Confirm the saved Background returns when the preview is disabled.

## Workspace spacing review

- Desktop: compare the inner edges of headers and working panels with My Account and Members; check that inset spacing is consistent.
- Phones: confirm a single compact gutter, no excessive nested padding, intact amounts and >=44px primary action targets.
- Tablet and landscape: inspect usable content width with both sidebar and bottom navigation.
- Check comfortable/compact/extra-compact settings and preview off; printed documents and dialog interiors should retain their own spacing.
