# Workspace loading audit (shell 300)

Audit of the workspace/org-list loading path after the firestore.rules
republish (2026-12-18), triggered by a report that "my workspace will not
load" with an empty workspace list and no visible console errors.

## The load path and its rule coverage

| Step | Read/write | Rule that must permit it |
| --- | --- | --- |
| Sign-in profile load (`index.html` ~18215) | `getDoc(users/{uid})` | `match /users/{userId}` `allow read: if signedIn() && uid() == userId` |
| List normalization (`legacyMigrateUserDoc`) | — | derives `orgMemberships` from `orgMemberships[]` or legacy `organizationId` |
| Membership refresh (`refreshMemberships`) | `getDocFromServer(organizations/{orgId}/members/{uid})` | `match /members/{memberId}` `allow read: if isMember(orgId) \|\| (signedIn() && memberId == uid())` |
| Org label | `getDoc(organizations/{orgId})` | members can read the org doc |
| Removal self-heal | transaction `users/{uid}` write (`arrayRemove`) | `match /users/{userId}` `allow write: if signedIn() && uid() == userId` |
| Membership recovery (`workspace-membership-recovery.mjs`) | `users/{uid}/organizationRequests` scan + transaction `arrayUnion` | `match /organizationRequests/{orgId}` `allow read` own; `users` write own |
| Workspace picker ("My requests") | `orgMyRequests()` → `organizationRequests` + `members` + `joinRequests` per row | own-doc reads; a failed row renders as "unavailable", not silently dropped |

All of these are permitted by the repository `firestore.rules`. The #198
rules change was a pure 31-line addition (verified by diff against the
previous baseline); Firestore rules are additive, so an added `match` block
cannot deny a read that a broader rule already allowed.

## Bug found and fixed (PR #199)

`match /directory/{uid}` required `request.resource.data.updatedBy == null`
while its own `hasOnly()` contract forbids an `updatedBy` key — probing a
missing key errors the rules engine, so every directory correction write was
denied. Removed; `tests/firestore-rules-static.test.cjs` now pins both field
contracts and rejects forbidden-key probes.

## What an empty workspace list with no errors means

Every failure path in the load flow renders visible text ("Workspaces could
not be checked", "Could not load requests", "unavailable" rows). A list that
resolves **empty** with **no error text** therefore points at the data or at
published rules that differ from the repository file:

1. `users/{uid}.orgMemberships` missing or `[]` on the server (the switcher
   iterates only this array; an empty array renders an empty list cleanly),
   or `users/{uid}/organizationRequests` empty (the picker's source).
2. The published console rules not matching `firestore.rules` (partial paste).
   The console Rules editor accepts only a complete, compiling file, so a
   failed publish leaves the previous rules in place — the published text is
   the ground truth to compare.

Self-heals that exist in the app (use them before editing data by hand):

- The workspace picker shows **"Add to my workspaces"** on rows that are
  approved memberships missing from `orgMemberships` — one click restores the
  entry (`arrayUnion` + `refreshMemberships()`).
- `recoverMembershipList` ("Checking for workspaces missing from your list")
  scans `organizationRequests` and re-adds confirmed memberships.

## Checklist when this recurs

1. Compare the console rules text with `firestore.rules` (anchor strings:
   `match /users/{userId}`, `Directory corrections are display metadata`).
2. In Firestore Data, check `users/{uid}` → `orgMemberships` (must contain the
   orgId) and `activeOrganizationId`.
3. Check `users/{uid}/organizationRequests/{orgId}` exists for each workspace.
4. In the app, open the workspace picker and use "Add to my workspaces".
5. DevTools → Network: filter `firestore.googleapis.com`; a
   `PERMISSION_DENIED` on the failing path names the exact rule to fix.

## Constraints honored

- Workspace recovery logic (`workspace-membership-recovery.mjs`,
  `member-restoration.mjs`) is untouched.
- No automatic deletion/merge of records; the removal self-heal only removes
  memberships whose member doc verifiably no longer exists, transactionally.
- No Firebase deployment is performed from this repository.
