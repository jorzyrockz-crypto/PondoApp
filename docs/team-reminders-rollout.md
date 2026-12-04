# Owner-sent team reminders

Owners can send one of three fixed, non-sensitive messages in the notification panel. The recipient must be a current confirmed member and open the same workspace online. There is no push service and no delivery while the app is fully closed. A successful send confirms only the Firestore write, not delivery or reading.

Each workspace has at most three documents under `organizations/{orgId}/teamReminders` (one latest reminder per type). A later reminder replaces the earlier reminder of that type. Clients display only reminders from the last seven days, using the device clock; the documents themselves remain stored until overwritten. Read/deduplication state is device-local, so different devices or cleared browser storage may show a reminder again. A one-minute server-enforced cooldown applies per type. App notifications and reminder IDs are not a complete audit or delivery log.

Firestore listeners and writes consume normal project quota; this adds no third-party paid push service, but free-tier limits and billing depend on the actual Firebase project. Do not promise zero cost. No notification contains payment amounts or names, and templates cannot be customized. Existing workspace visibility and permissions are not changed.

## Deployment

The feature requires the matching `firestore.rules` to be deployed to the correct Firebase project. The checked-in rules must be compared against the currently published rules before any deployment; do not replace production rules blindly, and coordinate the app and rules rollout. Rules deployment is not performed by this change. If the new rules are missing, reminder reads and sends fail and the app reports an unavailable/error state. Admin SDK access bypasses Firestore rules. Existing clients can continue using the previous notification features; they will not receive these new reminders.

Verify an owner can send, an online viewer can receive in the same workspace, an offline viewer catches up on reconnect, and non-members/non-owners are denied. Check quota and billing settings separately; the emulator cannot validate live billing or device behavior.
