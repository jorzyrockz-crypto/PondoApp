# Member-first landing — shell 289

Regular organization members land on My Account (their personal dashboard), not the administrator's organization totals. School Fund Overview remains an explicit member navigation destination.

## Changes
- Central role-aware landing reconciliation runs when role UI and Team panels update.
- A new member workspace/role scope always starts on My Account, even if the prior workspace was showing School Fund Overview.
- While initial workspace selection or destination role resolution is pending, all workspace sections are hidden and a neutral loading message appears. Fund balance/sidebar and bottom navigation are withheld during this interval.
- Member-mode CSS defensively excludes admin workspace sections; existing switchTab member restrictions remain in place.
- Sign-in enables the pending guard before dismissing the authentication gate.
- Offline shell/cache references advanced together to 289; release remains 206.

This changes presentation/routing, not permissions, financial records, or Firestore rules. The shared snapshot is not a privacy boundary.

## Validation
- New synthetic member-landing browser suite passed at 320, 390 and 1200px in standard and experimental modes: pending sign-in, pending workspace role, member landing, blocked admin navigation, deliberate School Fund Overview navigation, second member workspace, owner dashboard and personal/offline dashboard. Finance snapshot unchanged.
- Experimental phone-port checks passed.
- Light bottom navigation checks passed.
- Offline guest/recovery workflow and mixed-version service-worker regression passed. The first offline regression exposed a stale recovery cache constant after the shell bump; corrected it and reran successfully.
- All 641 unit tests passed; diff whitespace check passed.

Live Firebase authentication/membership and physical devices were not exercised. No commit, push, deployment, or rules publication was performed.
