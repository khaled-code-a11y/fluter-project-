# SAYH V138 — Explicit booking Firestore rules and client-rule tests

Added explicit server-only Firestore rules for authoritative booking documents, per-service queue counters, and booking operation/replay records. These paths were already denied by the V137 catch-all; explicit rules make the intended boundary auditable and guard against future permissive catch-all edits.

Added `booking-rules-v138.test.cjs` (static contract checks) and `booking-rules-emulator-v138.test.cjs` (client SDK security-rules tests for anonymous, staff-a, staff-b; read/write/list denial).

For real security-rules integration tests, install `@firebase/rules-unit-testing` and `firebase` in a development/test environment, start Firestore Emulator and run:

`FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node --test booking-rules-emulator-v138.test.cjs`

Do not run these tests against production. Emulator tests skip without dependencies/host. Server-only rules mean the Flutter client must obtain authorized booking projections through callable endpoints; no client booking listing endpoint is introduced here. The existing booking callable still needs live end-to-end validation before production.
