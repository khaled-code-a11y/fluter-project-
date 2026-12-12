# SAYH V144 — price consistency and schedule fail-closed guard

Builds on V143 without removing prior files. The existing `multiBookingServiceAmend` handler now updates the individual booking price and the booking-group total in the same Firestore transaction after customer approval. It rejects price changes if the trusted prior total or individual price is absent or invalid. Rejection leaves prices unchanged. Date/time amendments are intentionally blocked at acceptance until authoritative employee availability, slot reservation and queue ordering are implemented; proposals can be recorded but cannot be accepted yet.

Tests: `node --test booking-amend-v143.test.cjs booking-safety-v144.test.cjs` — 10/10 local tests passed. These use a mock Firestore transaction; Firebase Emulator and deployment tests are NOT complete. Production booking schema, concurrency, service changes and client UI still need integration review. No external services were called or deployed.
