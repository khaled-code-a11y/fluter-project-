# SAYH V155 — Customer booking list

- Adds server-owned per-customer booking pointers written atomically with new single- and multi-service bookings.
- Adds App Check enforced `customerBookingList` callable: authenticates Firebase UID, bounds results to 30, verifies ownership against each booking before returning a minimal projection.
- Replaces manual booking/salon ID input in Flutter with a refreshable read-only list. No new dependencies or paid services.
- Legacy bookings created before V155 are **not** automatically indexed and will not appear until a separately reviewed safe migration is performed.
- No automatic login/App Check initialization; app still needs Firebase project configuration.
- Not a production-ready flow: emulator, Flutter compile, integration and device testing remain pending.
