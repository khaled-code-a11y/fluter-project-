# SAYH V161 — Multi-service group cancellation reconciliation

On approval of a single-service cancellation, transactionally read remaining sibling bookings, compute the group state, count active/cancelled services and reconcile the total from **active services only**. A missing price produces `null` rather than a guessed sum. Rejection leaves the group untouched. Missing or mismatched siblings fail closed. No dependencies added.

Limitations: This does not cover every cancellation path, legacy group records, full refund handling or Firebase Emulator/device testing. `rejected` services are excluded from the active-price total; group `cancelled` represents no remaining active services.
