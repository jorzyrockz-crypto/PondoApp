# Share images honor corrected account links — shell 284

## Cause
Quick Share previously used only historical source names. Monthly matrix rows aligned exact names; neither contribution nor Death Aid models received confirmed identityLinks or workspace members. Changing Link Accounts therefore did not change the exported list even after reopening it.

## Fix
- Workspace share previews fetch identity links from the existing server-read service on opening, control changes, and every export action. Failed reads block export instead of silently exporting stale account attribution. Workspace exports now require connectivity; the separate personal/offline tracker still works without links.
- Exact `sourceType` + `sourceId` mappings resolve to the current available workspace member's displayName. Unlinked records and unavailable/conflicting targets retain recorded names. No name match creates an account link.
- Monthly rows use confirmed target UID to align differently spelled records across months. Unlinked exact-name alignment remains display-only. Linked and unlinked rows do not join by matching names. Same-month duplicate obligations remain separate rather than dropping records or offsetting balances.
- Selected-month/fundraising and Death Aid lists show the confirmed linked name. Death Aid retains each source member ID's obligations independently; linking does not merge financial obligations.
- Each payment stays attached to its original record. Surplus credit on one month does not pay another month. Underlying names, records, links, amounts, and handover history are never rewritten by this projection.
- Image and caption export use a captured model; download/share aborts if the preview changes while its image is being encoded.
- Shell bumped to 284 to invalidate cached scripts.

## Verification
632 unit tests passed. Added linked-identity tests for changed spellings, reassignment/unlink, missing/conflicting targets, same-period duplicates, no credit transfer, selected month, Death Aid zero placeholders and input immutability.
Browser tests passed: quick-share-identity (open/export freshness and failed-read blocking), quick-share-card, quick-share-matrix, shell-version, offline-guest-workflow. Browser identity test uses controlled links, not production Firebase.
No live workspace data was accessed or altered. No Firebase rules change is needed. No commit, push, or deployment performed for this change.
