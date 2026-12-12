# SAYH V109 — local emulator security test preparation

Adds `emulator-manager-gift-v109.test.cjs` and `emulator-run-v109.sh` for local Firebase Functions/Auth/Firestore emulator checks. The integration test exercises unauthenticated requests and authenticated requests missing App Check against both manager-only callables; the existing emulator security suite is included in the runner. It refuses non-loopback emulator endpoints and non-demo project identifiers. No production deployment or account access.

Run `./emulator-run-v109.sh` on a development machine with Firebase CLI, Java, and installed Firebase Functions dependencies. The test does **not** yet exercise an authenticated App-Check-passing manager, revoked manager, or receptionist via the real emulator; those require seeded emulator fixtures and a valid local App Check test setup. Local Node source-contract tests are not equivalent to emulator integration tests.
