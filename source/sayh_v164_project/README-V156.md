# SAYH V156 — Customer booking status display

- Existing V155 customer bookings component now fetches once when first displayed; the user can refresh explicitly.
- Maps booking states to customer-facing Arabic labels, including temporary skip, without exposing internal state codes.
- Preserves the most recent successfully loaded list if a subsequent refresh fails.
- No polling, realtime listener, new dependency, new Firebase function, or paid service introduced.
- Existing V155 server-side auth/App Check and ownership checks remain in place.
- **Not complete:** no automatic push-driven refresh, no full customer login/App Check configuration, no Firebase Emulator or Flutter-device integration validation.
