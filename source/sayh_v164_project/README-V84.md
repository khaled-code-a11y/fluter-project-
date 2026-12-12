# SAYH V84 — Firebase callable authentication/App Check emulator harness

Added `emulator-functions-auth-v84.test.cjs` with 12 real HTTP denial assertions against six deployed-in-emulator callable endpoints: anonymous access and Firebase Auth-signed-in requests without App Check. The test creates an anonymous user in **Auth Emulator only** and refuses non-loopback addresses and non-`demo-` projects. All responses are checked for accidental disclosure of bank fields and internal traces. `emulator-run-v84.sh` starts Firestore, Auth and Functions emulators and runs prior Firestore emulator tests as well.

**Prerequisites:** Firebase CLI, Java, Node 22, and `npm install` inside `functions/` (dependencies not bundled). Run `bash emulator-run-v84.sh` from the package root. The emulator runner is deliberately **not** executed in this environment because Firebase CLI is not installed. No real Firebase resources are accessed or deployed.

**Scope limitation:** These are denial tests, not authenticated success-path tests. To test authorized success with `enforceAppCheck:true`, configure an appropriate App Check emulator/debug-token workflow and verify supported token behavior before adding acceptance assertions. Firebase Admin bypasses Firestore rules; server role checks still require review. A signed-in user without App Check is expected to be denied. Emulator behavior and error codes may vary with CLI version.

Local Node tests are static contract checks and in-memory tests only; they do not establish emulator behavior. No Flutter device testing or production deployment.
