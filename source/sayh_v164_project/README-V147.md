# SAYH V147 — authoritative employee/day ledger primitives

Added `functions/booking-ledger-v147.cjs` with transaction-compatible `reserveInterval` and `releaseInterval` helpers. The ledger is salon-scoped and employee/day-scoped, reads working windows and existing reservations from a server-owned Firestore document, and rejects missing ledgers, overlaps, duplicates, invalid windows, and cross-UTC-day intervals. Reservation writes are performed using the caller's Firestore transaction.

**Not yet wired into booking creation/amendment/cancellation endpoints.** Existing V145 exact-slot guard remains in place. All booking writers must use the same authoritative ledger before concurrency protection can be claimed; day ledger provisioning and safe backfill are pending. Multi-day/overnight shifts are not supported by this helper. No Firebase Emulator concurrency tests have been executed. Do not deploy as a complete scheduling system.

Run: `node --test booking-ledger-v147.test.cjs`.
