# SAYH V114 — transaction conflict and revocation simulation

Adds `gift-manager-transaction-race-v114.test.cjs` with four deterministic local checks of the manager-only, read-only `salonGiftRecoveryStatus` handler. The test harness **simulates** Firestore optimistic transaction retries when a salon document changes between reads and commit. It checks revocation, gifts-disabled changes, authorized retries, and the distinction between the manager role probe and gift-specific authorization.

Run: `node --test gift-manager-transaction-race-v114.test.cjs`.

**Limit:** These tests are an in-memory simulation, not Firestore transaction isolation or Firebase Emulator tests. Real transaction races, security rules, and App Check must still be verified against Firebase Emulator before deployment. No production data or credentials are used; no deployment occurs.
