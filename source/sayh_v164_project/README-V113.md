# SAYH V113 — manager revocation checks

Six new local behavior tests in `gift-manager-revocation-v113.test.cjs` exercise the existing `salonGiftRecoveryStatus` handler, including manager revocation and disabling gifting between gift and salon reads, old/new manager mismatch, response minimization, and sequential access changes. These tests use an injected in-memory Firestore stand-in, **not** a real Firestore transaction or emulator. No production data, credentials, or deployment.

Run `node --test gift-manager-revocation-v113.test.cjs` in the project directory. The Firebase Emulator integration suite remains pending because Firebase CLI and dependencies are unavailable here. Real concurrency/transaction isolation must be validated in Firebase Emulator before deployment.
