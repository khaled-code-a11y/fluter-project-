# SAYH V83 — role-based gift callable integration tests

Added six **in-memory** integration tests exercising the real dependency-injected callable handlers across salon manager, recipient and sender. Coverage includes full approval/payment journey, bank data gating, cross-role denial, revoked manager, declined gifts, and recipient reassignment.

Run local suite: `node --test $(find . -maxdepth 1 -name "*.test.cjs" ! -name "emulator-*" -printf "%f ")` (Linux).

**Important:** These tests do not run the Firebase Functions/Auth/App Check emulators and do not prove Firestore concurrency. To test against real Firebase emulators run `bash emulator-run-v82.sh` on a development machine with Firebase CLI and Java. Future work: authenticated callable emulator tests, token revocation and Flutter device tests. No Firebase deployment performed.
