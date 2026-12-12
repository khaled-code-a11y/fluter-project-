# SAYH V154 — Read-only customer booking lookup

- Replaces simulated queue numbers on the Flutter home screen with a customer-only read-only lookup through existing `salonBookingView` callable.
- No new Flutter dependencies, no paid services, no direct Firestore reads, and no customer-provided identity; the backend verifies `request.auth.uid` and App Check.
- Requires Firebase native configuration, authenticated Firebase user, and App Check initialization in the deployed client. This version does NOT implement login, App Check bootstrap, booking creation UI, or automatic booking list discovery. Without those, lookup fails safely and does not expose fake data.
- Existing gift UI files and backend unchanged. Existing local queue preview utility retained as historical source but no longer displayed.
- No emulator, device, or Flutter compile run in this environment. Validate with Flutter analyzer, Firebase Emulator and real devices before release.
