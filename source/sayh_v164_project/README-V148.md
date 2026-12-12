# SAYH V148 — employee ledger amendment integration

- Customer acceptance of a salon-proposed appointment change now calls `moveEmployeeReservation` inside the existing Firestore transaction.
- Reads both authoritative day-ledger documents before writes; verifies the original booking owns the prior reservation; checks employee working windows and overlaps; atomically releases old interval and holds the new one.
- Same-day moves update the day ledger only once. Missing ledgers and cross-midnight intervals fail closed.
- This is **partial integration**: creation, salon approval, cancellation and other booking writers must all use the same ledger before concurrency exclusion can be guaranteed. Existing legacy bookings without ledger entries cannot be rescheduled by this path.
- Local unit tests: `node --test functions/booking-ledger-move-v148.test.cjs` (5/5). Firebase Emulator and production tests not run.
- No deployment, network upload, or external sharing performed.
