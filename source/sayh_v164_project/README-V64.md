# SAYH V64 — Firebase payment transaction adapter

Adds `gift-payment-firebase.cjs` with atomic Firestore transaction writes and audit records for sender report, salon confirmation, and salon rejection. The sender report does not prove funds received. Caller must inject **real verified** Firebase Authentication (`verifyAuth`, e.g. Admin SDK verifyIdToken with revocation checks) and a server-side **current** salon membership verifier. Do not expose this adapter or banking data to clients.

Run `node --test *.test.cjs`. Tests use an in-memory Firestore mock, **not** the official Firebase Emulator. No deployment or real bank transfer was performed. Ensure Firestore security rules, idempotency and reconciliation, concurrency, live membership updates, and official Emulator tests before production.
