# SAYH V57 — Firebase Admin transaction adapter (offline scaffold)

Adds `gift-firebase-adapter.cjs` and tests. This server-only adapter accepts an initialized Firebase Admin Firestore instance and a server-verified `auth` object; it does **not** verify a Firebase ID token itself. The actual callable/HTTPS endpoint must verify ID tokens with Firebase Admin, apply App Check as appropriate, rate limit, and construct auth from verified claims only. Never accept auth or role UIDs from the client.

`performAction` uses `runTransaction` to load a gift, require matching revision, enforce actor UID and state transitions, update status, and append an audit event atomically. `getSenderBankDetails` checks sender identity and approval status, then reads bank account details from trusted salon storage. Never write bank details into recipient projections or public documents.

## Not ready for production
- No Firebase project or emulator was accessed. Tests use a deterministic fake transaction store, **not** Firebase emulator tests.
- Authorization of salon managers must be maintained server-side, including manager revocation and salon ownership checks. Current actor check uses `salonManagerUid` on the stored gift; validate it against current salon membership before production.
- Authenticate caller by verifying ID tokens in a deployed Cloud Function/HTTPS endpoint; add App Check and abuse protections.
- Implement sender/recipient identity verification and change-of-recipient revocation, cancellation, rescheduling/reapproval, bank-change policy, payment receipt verification, gift/booking synchronization, and production-wide security rules.
- Firestore transactions may retry; avoid side effects in transaction callbacks except transaction writes. Audit IDs are generated inside the callback and committed with transaction.
- Run Firebase Emulator tests against integrated rules, indexes, endpoints and full workflow before deployment. Existing `firestore.rules` are isolated deny-by-default test rules, not production policy.

Run local tests: `node --test $(ls *.test.cjs | grep -v '^emulator-security.test.cjs$')`.
