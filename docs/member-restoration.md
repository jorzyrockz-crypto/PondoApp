# Restore a removed workspace member

## Enable

Publish the updated `firestore.rules` in Firebase Console before distributing
this app version. No Firebase deployment is performed by this change.
Older rules reject the new atomic removal checkpoint and target-bound restore
flow; failed operations must not be treated as successful.

## Owner workflow

1. Open Team → Restore removed members.
2. Select the access role (Member by default; Owner is never automatically restored).
3. Create a restore invite and privately send the selected link.
4. The recipient opens it, signs in using their original account, and explicitly
   accepts the displayed role. Forwarded links cannot restore a different account.

Restoring creates only membership and consumes one invite use. It does not copy,
merge, roll back, or rewrite financial records, refunds, identity links or history.
Existing links remain associated with the same account UID; previously unlinked
records still require manual review. Deleted financial records are not recovered.

## Removal checkpoints

New Owner removals atomically write a checkpoint under
`organizations/{orgId}/removedMembers/{uid}` alongside the existing removal notice
and membership deletion. The checkpoint stores UID, name, email, former role,
removing Owner, removal timestamp and removal ID. Only Owners can list them;
the removed account may read its own checkpoint to accept an invitation.
The next removal replaces the checkpoint and invalidates older restore invites.
Each invite is single-use and bound to UID, workspace, chosen role and removal ID.
These server access-management records are not part of financial JSON backups.

Removals made before this feature, and members who left voluntarily, have no
checkpoint. Send a normal invite and ask them to use the same original account.
There is no inferred restoration by name or email and no cross-account migration.

## Validation

- Unit: `node --test tests/member-restoration.test.cjs tests/team-removal-notifications.test.cjs`
- Browser: `node tests/member-restoration.browser.cjs` (requires Playwright Chromium)
- Rules: restoration case in `emulator-tests/firestore.test.cjs`, run with the
  repository's Firestore emulator suite. Never point that suite at production.
