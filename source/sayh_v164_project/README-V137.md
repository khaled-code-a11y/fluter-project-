# SAYH V137 — Firestore Emulator integration harness

Added `booking-emulator-v137.test.cjs` to exercise the real Firestore transaction backend (not a mocked transaction): staff authorization, cross-salon isolation, App Check adapter gate, concurrent approval/replay, queue number uniqueness, and revoked staff membership.

## Prerequisites and execution
Install dependencies inside `functions` (`npm ci` if lockfile available, otherwise `npm install`), and install Firebase CLI in the developer environment. From project root run:

`firebase emulators:exec --project demo-sayh-v137 --only firestore,auth,functions "node --test booking-emulator-v137.test.cjs"`

The integration test is intentionally skipped when `FIRESTORE_EMULATOR_HOST` is unset. It calls the callable adapter directly with synthetic auth/app contexts, so **it does not validate the Firebase Functions HTTP callable transport, actual Firebase ID-token verification, App Check token verification, or deployed IAM**. Those require separate end-to-end tests. Firestore Admin SDK bypasses security rules, so separate client-SDK rules tests are also required.

No deployment, paid service, production data, or external account was accessed.
