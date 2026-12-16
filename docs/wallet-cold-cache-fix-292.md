# Pay routing with unloaded QR channels — shell 292

Root cause: member Pay used `available().length` to decide whether to skip the wallet dialog. An empty local cache (including while payment channels were loading) was treated as confirmed absence of an Owner QR.

Fix: always enter the wallet opening/checking flow when that module is present. The module reports successful channel checks explicitly. Only a successfully confirmed empty channel list falls back to the payment-report form; failed or unavailable settings reads show an error and Retry loading QR instead. A closed pending dialog is synchronously removed before displaying the actual QR dialog to avoid transient duplicate IDs.

Tests cover a cold cache with an uploaded QR and deferred server response, no premature proof/report controls, reuse of image requests, settings-read failure without fallback, successful retry, and confirmed-empty fallback. The member-account mock now explicitly provides a successful empty-channel response rather than relying on absent service behavior.

Wallet browser workflows passed in standard and experimental modes. Member-account, offline guest/recovery, mixed-version shell checks and all 642 local unit tests passed. Diff whitespace check passed. Synthetic transport was used; real Firebase/physical devices were not verified. Shell/cache references advanced to 292. No commit, push, deployment or rules publication performed.
