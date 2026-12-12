# SAYH V112 — Firebase Emulator direct-access security tests

Added `emulator-firestore-manager-v112.test.cjs`: four actual Firestore REST integration scenarios using the **local** Auth and Firestore emulators. Tests check that unauthenticated clients, authenticated staff and authenticated manager-like clients cannot directly read or write authoritative gifts, banking records, device tokens or notification outbox; recipient projections cannot be listed or client-written. A manager must use the separately authorized callable, not direct Firestore access.

Run only in an isolated demo project with `./emulator-run-v112.sh` after installing Firebase CLI and Functions dependencies. Script refuses production credentials and checks prerequisites. Emulator tests have NOT been executed unless separately reported. This repo's `firestore.rules` are explicitly an isolated deny-by-default gift test policy, not a complete production application policy.

Four source-contract tests in `gift-manager-emulator-v112.test.cjs` can run with Node without emulator. No customer data or production credentials.
