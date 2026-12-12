# SAYH V162 — Firestore transaction read-before-write fix

Fixed a critical transactional ordering issue in multi-service cancellation: the employee-day ledger release previously performed a transaction write **before** reading sibling bookings. Firestore requires all reads to precede writes. V162 reads and validates every sibling first, then reads/releases the employee ledger and finally updates the group and target booking. No new packages, services or paid dependencies.

Scope: fixes the group service cancellation approval path. Other cancellation/rejection paths and Firebase Emulator/device integration still require audit. Local tests are not production verification.
