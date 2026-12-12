# SAYH V65 — Gift/booking/payment integration regression checks

Adds `gift-integration-v65.test.cjs` with nine cross-module regression tests covering payment status transitions, salon linkage, stale revisions, recipient privacy, and separation of gift approval from payment acknowledgement.

Run `node --test *.test.cjs` in this directory. Tests are local JavaScript tests; Firebase Emulator tests may be skipped and are **not** proof of live security. The V64 implementation remains unchanged. This release does **not** connect Flutter screens, deploy Cloud Functions, or validate real transfers. Before production, use real Firebase authentication, current server-side membership checks, Firestore rules and official Emulator tests, then end-to-end device tests.
