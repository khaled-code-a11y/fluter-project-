# SAYH V110 — manager/receptionist authorization fixtures

Adds seven local behavior tests for the existing manager-only gift recovery handler: authorized minimal read-only response, receptionist denial, role revocation, disabled gifts, stale gift manager, missing auth/App Check, and role-probe revocation. Fixtures use a dependency-injected in-memory Firestore stand-in; **they are not Firebase Emulator integration tests**. The V109 emulator runner remains available for testing on a development machine with Firebase CLI, Java, and dependencies. No production deployment, credentials, bank information, or external services used.

Run: `node --test gift-manager-fixtures-v110.test.cjs`.
