# SAYH V122 — bounded manager gift status requests

- Authorization callable UI wait capped at 18 seconds (server callable timeout remains 15 seconds).
- Gift recovery status UI wait capped at 25 seconds.
- On timeout, fail closed: clear prior status and authorization; offer only user-initiated retry after fresh role check.
- Ignore late responses via existing generation and authorization guards; no automatic retry or background polling.
- `Future.timeout` does not cancel the underlying network operation. Server must still enforce permissions.
- Verification: local Node tests; no Flutter SDK or Firebase Emulator executed.
