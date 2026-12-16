# Consistent modal scrollbars — shell 295

Added a shared screen-only stylesheet for native dialogs, ARIA dialogs/alertdialogs and their nested scroll areas. It overrides conflicting legacy global scrollbar chrome and hard-coded per-form colors with slim rounded thumbs, transparent tracks/corners and light/dark/true-black theme tokens. Classic scrollbar panels reserve a stable gutter. No overflow owners, axes, keyboard behavior or finance workflows were changed. Forced-colors mode restores native scrollbar sizing/colors.

The preceding pending local change moves the My Account record-confirmation notice to a Record status footer (shell 294); it remains included in the current uncommitted work. Shell/cache references are now 295 and include the new scrollbar stylesheet.

Validation:
- New browser suite passed: all ARIA dialog computed scrollbar styles across standard/experimental modes, three themes and phone/desktop widths; nested Settings actual scrolling; native-dialog vertical/horizontal scrolling; forced-colors fallback.
- 468 phone-modal layout cases passed.
- Shared modal-theme and wallet/payment workflows passed.
- All 644 local unit tests passed (includes unrelated untracked draft tests outside this change).
- Diff whitespace check passed.

Physical Safari/iOS/Android scrollbar appearance and OS overlay-scrollbar preferences remain device-dependent and unverified. No commit, push, deployment or rules publication performed.
