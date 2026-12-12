# SAYH V146 — interval scheduling validation (standalone, fail-closed)

Adds a pure validation module for employee working windows, service durations, and overlapping reservations. It is **not connected to the V145 Firestore transaction**: no trusted, transactionally maintained employee schedule/day ledger exists yet. Enabling schedule amendments based only on a client-provided reservation list would be unsafe. V145's narrow exact-slot guard remains unchanged; production schedule amendments must stay disabled until a trusted server-side ledger, atomic reservation updates, and Firebase Emulator concurrency tests are in place.

Run `node --test booking-interval-v146.test.cjs`. No deployment, no external sharing, and no paid services added.
