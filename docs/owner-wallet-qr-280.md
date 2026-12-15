# Owner-managed wallet QR payments — release 206 / shell 280

> Historical Storage implementation. QR saves are superseded by [the shell 283 Firestore-only fix](payment-qr-firestore-283.md); follow its rules requirements instead.

## Scope and behavior
- `organizations/{orgId}/settings/paymentChannels` is a dedicated protected document, not part of the AO-editable shared snapshot. Each channel has `id`, `provider`, `accountName`, `accountNumber`, `qrUrl`, `storagePath`, `instructions`, `updatedBy`, `updatedAt`. The document also carries server-stamped `updatedAt` and `updatedBy`.
- Up to eight GCash/Maya/QRPh/Bank destinations. QR images use `organizations/{orgId}/payment-qr/{channelId}`. For membership-enforced access, `qrUrl` is an authenticated storage locator equal to `storagePath`, NOT a public Firebase bearer download URL. The client downloads bytes through the authenticated Storage SDK and creates a temporary local blob URL. No `getDownloadURL`, external image URLs, public tokens or image data are written to the snapshot.
- Owner can add, replace, edit and remove destinations in Workspace → Payment QR / Wallet Channels. Upload form is collapsed by default. Other active roles get thumbnails/details and “Managed by Workspace Owner”, without edit/remove controls. The AO role in this codebase is `disbursing`, not `ao`.
- My Account shows Pay for eligible unpaid linked contributions and enforced Death Aid obligations when channels are available. The global Pay action allows selecting an obligation. The QR dialog refreshes metadata online on opening, offers channel pills, a permanently white padded QR surface (including dark/black modes), account details, selected amount, Owner UID/date attribution, Save QR, copy controls and Submit Proof.
- Submit Proof opens the existing claim form with obligation, amount and provider filled. Existing uncertain claim drafts are preserved rather than overwritten. The member still chooses a payment date/reference and optional proof image, then explicitly submits. A transfer is external to Pondo; Pondo does not process or verify wallet transfers.
- No channels: existing payment-report flow remains available. Offline/unconfirmed access fails closed. Workspace/role changes invalidate cached channel scope and close an open wallet dialog.
- Extended the existing immutable/idempotent claim workflow to Death Aid via optional `obligationType: 'deathAid'`; existing contribution claims retain their shape. Exact confirmed `deathAidMember` identity links are required. Pending submission never changes official arrays or fund cash. Owner/AO confirmation rechecks the current obligation/link/expected amount and atomically records a personal Death Aid installment plus audit entry. Unknown, duplicate/invalid, archived and overpaid Death Aid obligations are blocked by the client transaction. Rules, as before, cannot independently verify snapshot-array aggregate math; claims are assertions and an authorized approver must verify actual receipt.

## Security and lifecycle
- Firestore rules allow protected settings reads for active recognized members and allow create/update/delete only to Owner. Validate shape, provider, field lengths, scoped image path, bounded array and Owner attribution; document time uses `request.time`.
- Storage rules allow authenticated active-member get, no list, Owner-only create/update/delete. New/updated QR files must be nonempty PNG/JPEG/WebP and strictly smaller than 2 MiB. Existing immutable receipt-object rules are untouched.
- Upload replacement uses a new UUID path, then transactional metadata replacement, then best-effort deletion of the old image. Removal first removes metadata then best-effort deletes the image. An uncertain failed save/cleanup may leave an orphan image; it never removes a potentially referenced upload on an unknown transaction outcome. No financial record is changed by QR management.
- Saving channels re-stamps the array as verified by the saving Owner. Rules enforce the actor UID; Owner-provided per-channel display timestamps are ISO strings, with a separate authoritative document server timestamp.
- Storage rules validate MIME/size, not QR content or recipient ownership. Owner must verify uploaded QR/account details. UI decodes images and limits dimensions; Pondo cannot guarantee a bank/wallet will accept or scan any uploaded image.

## Files
- `index.html`: compact workspace form/list, My Account Pay trigger, claim copy, responsive wallet styles, Storage SDK/service integration, release/shell imports.
- `payment-wallet-ui.js` (new): scoped channel list and management, temporary image URLs, QR dialog, member export/copy/proof handoff.
- `organization-firestore.mjs`: protected metadata/Storage service and validation.
- `member-account-ui.js`: eligibility, stable per-row hooks, contribution/Death Aid selectors, scoped Pay/proof prefill, existing draft preservation and claim payload integration.
- `member-payment-claims.mjs`: Death Aid pending/confirm path and balance validation.
- `firestore.rules`, `storage.rules`: Owner-only destination writes, member reads, Death Aid claim link routing.
- `sw.js`, `refund-receipt-sync.mjs`, shell/release expectations: release 206 / shell 280, including offline-cached wallet UI helper. Root `firebase.json` intentionally remains unchanged: it does not silently opt existing receipt-storage candidate rules into an automatic deployment.
- Tests: new `tests/payment-channels.test.cjs`, `tests/payment-wallet.browser.cjs`; extended `tests/member-payment-claims.test.cjs` and `tests/member-account.browser.cjs`; coordinated about/PWA/recovery/shell/offline expectations.
- Emulator tests/config: `emulator-tests/payment-channels.test.cjs`, `payment-channels.firebase.json`, package script, preparation script, `.gitignore` for generated Storage rules.

## Verification results
- Full unit suite: **619 passed, zero failed**.
- Eight browser suites passed: payment-wallet, member-account, death-aid-modal, quick-share-card, quick-share-matrix, shell-version, offline-guest-workflow, experimental-ui-print.
- Wallet and member-account additionally passed in experimental UI.
- Wallet browser tests use mock services and synthetic QR pixels. Cover Owner add/edit/remove, AO read-only UI, member white-backed modal in light/dark/black at 320/390/820px, channel switch, copy fields, Save QR download, prefilled contribution and Death Aid Pending claim payloads, unchanged official arrays, and no-channel fallback.
- Unit service tests cover Owner management, authenticated bytes/path validation, AO/Member/reviewer/Project Manager read-only access, upload type/size guards and access changes. Claim tests cover Death Aid Pending separation, idempotence, approval and rejected invalid balances/links.
- Syntax and whitespace checks passed.
- **Emulator validation BLOCKED, not passed:** attempted `npm --prefix emulator-tests run test:payment-channels`; Firebase CLI exited before startup with `Could not spawn java -version`. This sandbox has no Java runtime. No Firestore/Storage rule compilation or live authorization assertions were executed. New emulator suite is ready to run once Java and emulator runtimes are available, and must pass before release.

## Deployment prerequisites — nothing deployed here
1. Run the new local Firestore + Storage emulator suite (and existing Firestore security suite) with a supported Java runtime. New tests cover Owner create/update/delete, AO/Member/reviewer/PM denied writes/deletes but allowed reads, removed/outsider denial, invalid upload size/type, metadata validation and exact Death Aid claim-link routing.
2. Publish the reviewed **`firestore.rules`** in the Firebase Firestore Rules Console. This includes the new protected settings and Death Aid claim schema. Publish rules before enabling uploads/proof submissions in the updated app.
3. Publish the reviewed **`storage.rules`** separately in the Firebase Storage Rules Console for the configured bucket. A Firestore-only rules update is insufficient. Root Firebase config still has no Storage deployment target; this work does not deploy either rules file or the app.
4. Ensure Cloud Storage is provisioned for `russapps-pondo.firebasestorage.app`, has the required billing/plan availability, and its service agent can perform Firestore membership lookups used by Storage rules. Configure bucket CORS for authenticated image reads from the actual app origin as required by the Storage getBytes API. No bucket, billing, IAM or CORS settings were changed here.
5. On actual devices, verify a real Owner-approved QR scans/imports correctly in the intended wallet, image download works in the browser, and recipients/amounts are correct. Test deployed membership removal, Owner transfer, clipboard and Storage access; these were not live-tested.

No commit, push, PR, merge, Firebase rules publication, hosting deployment, or production data changes performed. Earlier uncommitted Quick Share work remains in the branch; unrelated screenshots/draft obligation files remain untouched.
