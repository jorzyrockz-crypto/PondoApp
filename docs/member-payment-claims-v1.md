# Member role and personal payment claims (v1)

The member landing page uses confirmed identity links for contributions, Death
Aid payments, donations, and linked refunds. Pending personal contribution
claims are separate from the recorded paid and outstanding balances. Death Aid
has no authoritative per-member obligation ledger: the page displays linked
payments and handover status, not an invented unpaid amount. A name match is
never proof of identity. Links, receipts, and claims are stored separately and
are not included in tracker JSON exports; plan backups and retention accordingly.

Members can submit personal contribution claims only for confirmed linked,
non-fundraising obligations. Claims are assertions, not online transfers. The
client stores the claim ID, exact payload and optional compressed image locally
before sending; after an unknown outcome it checks or retries that same ID. Do
not create a second claim for the same payment while an earlier attempt may be
in flight. Owners and AOs can review, confirm, or reject. Confirmation writes
the personal payment, receipt reference, audit entry, snapshot revision and
claim decision in one revision-checked transaction; no fund cash is created.
Receipt images are stored separately with a verified digest and are accessible
to the claimant and managers under the candidate rules.

## Trust and privacy boundaries

This is a simplified role-based interface, **not financial data privacy**:
workspace members can still read the shared snapshot. Client transactions and
revision comparisons protect honest clients from accidental duplicate writes
and concurrent snapshot changes, but Firestore rules cannot iterate and
aggregate arbitrary snapshot arrays or prove the exact payment and audit append.
Existing authorized editors can write the snapshot. This is not a tamper-proof
ledger; stronger guarantees require a trusted backend and changes to all editor
snapshot writes. Rules cannot verify the image bytes or digest; clients verify
receipts. Pending claims are not evidence that funds were received.

## Before deployment

Do not deploy this branch or assign the role until the Firestore emulator suite
passes in CI or locally and checked-in rules have been compared with the actual
rules already deployed. Release the compatible app and rules together before
assigning `member`; old cached clients do not understand the role. Test with a
member and both Owner/AO accounts, including role removal, receipt access,
uncertain writes, revision conflicts and missing/overflow links. Confirm the
Firebase free-tier quotas and possible costs for the actual configuration; no
paid push service is required. Do not infer cloud confirmation from a local
cache. Preserve tracker backups and separately stored documents before recovery
or cleanup; never advise clearing site data as a first step.

## Member refund request visibility

My Account listens for the signed-in member's own refund submissions and
shows server-confirmed pending, approved and rejected statuses. A newly
confirmed submission can appear immediately while the listener catches up; an
unknown outcome is not shown as confirmed. Approval creates an unpaid payable,
not an immediate cash payment. Refunds never change contribution balances.

The own-request listener uses a single-field UID query to avoid a composite
index requirement. It reads the member's entire request history and displays
only the latest 100, with an overflow notice. Large histories can increase
Firestore reads and costs. Existing rules allow workspace members to read all
refund requests; filtering in this view is not a privacy boundary.
