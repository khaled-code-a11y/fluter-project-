# SAYH V85 — gift role permission matrix

Added `gift-role-matrix-v85.test.cjs` with five executable Node tests covering: (1) sender/manager/stranger denied recipient actions; (2) cross-role salon action denial; (3) bank visibility and transfer actions reserved for sender; (4) manager revocation blocking amendments; (5) reassignment revoking previous recipient view while keeping the new view restricted to non-sensitive fields.

Run offline tests: `node --test $(find . -maxdepth 1 -name '*.test.cjs' ! -name 'emulator-*' | sort)`.

Local results: **265/265 passed**, see `test-results-v85.txt`. These are **in-memory simulations**, not live Firebase Auth/App Check/Firestore rules tests. Existing V84 emulator denial tests are preserved but NOT executed here. Authorized success via real Firebase Functions emulator with App Check remains to be tested using a documented supported local debug token workflow. No production deployment, no Flutter device test, and no user data uploaded. The mock database is not a substitute for Firestore transaction semantics.
