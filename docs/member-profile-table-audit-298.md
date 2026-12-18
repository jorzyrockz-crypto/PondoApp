# Member profile table audit (shell 300)

Audit of member-facing tables for name/position display over **explicitly
confirmed** source→UID links, and the directory-name correction feature. The
rule throughout: links and directory corrections are metadata — financial
records, ledger names and printed names are never rewritten.

## What shipped

1. **Linked profile decoration** (`member-profile-ui.js`): rows carrying
   `data-profile-source` / `data-profile-id` (contribution member table, Death
   Aid member payment table) show the linked account's photo, name and position
   as a "Linked account" chip — **only** where exactly one confirmed link maps
   the record. Records with zero or multiple linked accounts are never
   decorated; names alone are never matched to accounts.
2. **Directory name/position corrections** (`member-directory-profile.mjs`):
   owners and Administrative Officers (plus a member for their own entry) can
   save a `directoryName` overlay and `position` per account. Corrections and
   their immutable `memberProfileHistory` event commit together; history is
   append-only (`update, delete: if false`). Reviewers and members cannot
   manage other members' profiles.
3. **Members Record directory** (`member-account-ui.js`): the member directory
   shows the directory name overlay and position, and offers a
   "Correct name / position" action to managers. UID/auth/ledger links and the
   existing statement/link actions are preserved unchanged.
4. **Paid action removal contract preserved**: fully paid contributors keep the
   table's dead placeholder ("—" / disabled button) and never show a live
   "Record payment" action; unpaid contributors do.

## Guarantees tested (`tests/member-profile.browser.cjs`,
`tests/member-directory-profile.test.cjs`)

- Linked photo/name/position decoration, including the exactly-one-link rule.
- Correction payload saves `directoryName`/`position` only.
- Reviewer guard: "Only owners and Administrative Officers can manage member
  profiles."
- Historical ledger and print names (`contributors[].name`,
  `contributionPayments[].receivedBy`, Death Aid payment names) are unchanged
  after corrections.

## Live display names (shell 300 update)

`directory/{uid}` is now streamed (`watch()` over `onSnapshot`): a correction
reaches every open tab and device without a reload. The display-name helper
`window.pondoMemberDisplayName(uid, fallback)` resolves
`directoryName → displayName → email → fallback`, and account labels use it:
the Members Record directory, Team member rows, the header profile box,
"Added by" badges, role-history names, and claims rows. **Excluded by design:**
historical ledger/print/statement names and pickers (member suggestions keep
the account's own name so link proof stays unambiguous). Every broadcast
re-renders via `renderAll()` and the statement view's `snapshotChanged()`.

## Rules note

`firestore.rules` adds `organizations/{orgId}/directory/{uid}` and `memberProfileHistory`
with the same commit-together pattern as identity links. The rules file is
local-only in this repo: republish it manually in the Firebase console (no
deployment is performed from this workspace).
