# SAYH V69 — Server callable handlers (scaffold)

Added `gift-callable-v69.cjs` implementing four callable contracts used by V68 Flutter: `recipientGiftView`, `recipientGiftAction`, `senderGiftBankDetails`, and `senderMarkGiftTransferred`. Authentication and App Check context are required, with strict request allowlists, server-side identity checks, Firestore transactions for mutations, and limited bank-data responses. Five local unit tests cover these contracts.

**Integration prerequisites:** Bind the exported handlers to Firebase Functions v2 `onCall` with `enforceAppCheck: true`; inject initialized Firebase Admin Firestore; configure the actual `gifts/{bookingId}` document schema and projection path; validate the account enablement field and secure audit rules; test official Firebase Emulator; run Flutter SDK checks. This scaffold is **not deployed** and its mocked tests are not evidence of live security.

**Security note:** App Check presence is checked by the handler; its authenticity must be enforced by the Firebase Functions runtime. Existing `authorizeSalonManager` dependency is reserved for future manager endpoints. Server-side bank view reads are not transactionally pinned to gift state, so review revocation/race semantics before production.
