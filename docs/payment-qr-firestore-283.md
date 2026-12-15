# Payment QR save fix — release 206 / shell 283

## Diagnosis and evidence
The previous Save Payment QR implementation awaited `uploadBytes` before writing the paymentChannels settings. A Storage failure therefore prevented the channel from saving, even when Firestore worked. Payment claim attachments already use compressed image data URLs in Firestore (member-account-ui.js prepares the receipt and member-payment-claims.mjs writes its image); refund receipts use the same general approach. Storage receipt rules/foundation files do not prove a provisioned or actively used production bucket.

The configured bucket is `russapps-pondo.firebasestorage.app`. The Storage rules look up Owner membership at `/databases/(default)/documents/organizations/{orgId}/members/{uid}`, consistent with the app's membership location. The previous upload already provided `{contentType:file.type}`. No missing MIME metadata or membership-path typo was established. firebase.json configures only Firestore rules, not Storage deployment.

**The exact live infrastructure cause of `storage/unknown` is NOT established.** No failing live serverResponse, bucket provisioning, deployed Storage rules, CORS or billing state was available to verify. The confirmed application failure point is the mandatory Storage upload. This patch removes it instead of guessing at live infrastructure changes.

## Implementation
- New PNG/JPEG/WebP inputs are decoded through Canvas; maximum output is 600 × 600 (aspect ratio preserved), with 480/360/256 fallbacks. PNG is preferred; maximum-quality WebP is the fallback. White background, no smoothing. Output must be PNG/WebP and at most 110,000 data-URL characters (about 82.5 KB binary, below 100 KB).
- Each channel stores that data URL with empty storagePath in `organizations/{orgId}/settings/paymentChannels`. Max eight channels leaves document-size headroom below 1 MiB. Owner-only writes and recognized active-member reads remain enforced by rules.
- New saves, inline reads, updates and removals require no Storage operation. Existing Storage-locator channels remain readable through a lazy authenticated SDK import. Re-uploading migrates a legacy channel; editing without a new file preserves its legacy locator. Old objects are deliberately not deleted, avoiding a Storage dependency and uncertain-save cleanup hazards. Legacy previews still require working Storage until replaced.
- Errors log code, message, serverResponse and customData in the browser console and show actionable permission/legacy-Storage guidance.
- Online membership/scope/concurrency guards remain in place. Financial ledgers are not changed by QR management.

## Changed files for this fix
`payment-qr-image.js`, `organization-firestore.mjs`, `payment-wallet-ui.js`, `firestore.rules`, `index.html`, `sw.js`; payment-channel/helper unit tests, new Canvas browser test, inline emulator test and npm script; shell expectations in about-release/pwa-isolation/recovery-offline tests; this report and the historical QR doc notice. Separate prior emerald/clay banner changes remain in the workspace.

## Verification
- Full `node --test tests/*.test.cjs`: **628 passed, 0 failed**.
- New browser test: real Canvas compression of a 1200px source to 600px, bounded encoded/decoded sizes, and actual service save/read/remove with every Storage API configured to throw: passed. This uses a Firestore transaction test double, not a live Firebase write.
- Browser regressions: payment-wallet, shell-version, offline-guest-workflow and branding-banner passed.
- Added emulator cases for Owner inline CRUD, non-Owner write/delete rejection, member reads, removed/outsider denial, invalid types/external URLs, size and channel limits, and forged attribution. Attempt failed before assertions because Java is absent (`Could not spawn java -version`). **Security emulator validation remains outstanding.** With Java installed: `npm --prefix emulator-tests run test:payment-channels-inline`. Existing Storage/Firestore coverage remains available through test:payment-channels.
- No live Firebase, physical wallet scanner or non-Chromium validation performed. Owner should check QR recipient and readability before sharing.

## Required publication — not performed
Publish the updated repository **firestore.rules** in Firebase Console before using the new client. The old path-only paymentChannels validation will reject inline images. Alternatively, when authorized, the CLI command is `firebase deploy --only firestore:rules` for the intended project. No Storage rule deployment, bucket setup or billing change is required for new inline QR saves. Legacy reads retain their existing Storage requirements.

No commit, push or deployment was performed for this fix.
