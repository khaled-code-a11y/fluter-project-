# SAYH V80 — Firestore Emulator security and recipient reassignment test harness

Added `emulator-recipient-reassignment-v80.test.cjs`, which runs **only** against a local Firestore Emulator and a `demo-*` project. It seeds an old recipient projection and authoritative gift, then uses the Firestore REST `documents:commit` endpoint to atomically delete the old projection, create the new recipient projection and update the authoritative gift. It checks the old recipient cannot read the new view, the new recipient can read their view, and neither recipient can modify server-owned data. This tests **Firestore rules and an explicit emulator REST commit**, not actual Cloud Function handler execution or FCM delivery.

`emulator-run-v80.sh` invokes three emulator tests with Firebase CLI's `emulators:exec`, using `demo-sayh-offline` and unsetting Google application credentials. Run from a developer machine with Java and Firebase CLI:

```bash
bash emulator-run-v80.sh
```

The tests cannot be considered passed until this script runs against the real Firestore Emulator. The five new `emulator-v80-contract.test.cjs` tests check the local test harness only, and do **not** substitute for emulator tests.

## Security caveat
Firestore rules alone do not revoke a projection that is still stored at the old recipient path. The backend must atomically delete that document when reassignment occurs. The test models the desired atomic outcome but does not prove all production mutation paths use it. Existing Firestore rules are isolated test rules, not the complete production app rules. Real FCM messages already accepted by FCM cannot be recalled. Before deployment, test actual callable handlers and transaction conflicts under the emulator, confirm index requirements and billing.
