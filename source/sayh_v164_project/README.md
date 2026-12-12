# SAYH V55 — Gift recipient view sync (backend scaffold)

Adds `gift-sync.cjs` and 9 local tests. Backend transaction publishes allowlisted recipient-only gift views, can revoke an old recipient view during reassignment, rejects older revisions for the *same destination view*, and can revoke a view. All other V54 code and tests retained.

Run: `node --test $(ls *.test.cjs | grep -v '^emulator-security.test.cjs$')`
Result: 94/94 local tests pass (85 prior + 9 new). Official Firebase emulator security tests have **not** run.

**Important security limitations:** The backend caller must verify Firebase Auth and authorization, validate the booking/gift documents from trusted Firestore reads, and control recipient reassignment. The helper does not itself authorize the actor. `previousRecipientUid` must be read from trusted state; if omitted during reassignment, the old view will remain. Revision checks apply only to the target document and do not provide complete event ordering across recipient changes. Do not expose this helper directly to clients. The fake Firestore tests do not prove production transaction behavior. The Firebase rules are isolated test fixtures and are not deployable production rules. No Firebase deployment, messaging, user data, or billing.

V61: see README-V61.md for server-only bank editor transaction and security limitations.

V62: see README-V62.md for gift-linked bank reader and remaining integration requirements.

V69: See README-V69.md for four callable server scaffolds and limitations.

See README-V70.md for latest Functions entrypoint and limitations.


V73: see README-V73.md for atomic gift/recipient projection updates.

V74: See README-V74.md for salon gift callable, contract, and deployment limits.


V79: See README-V79.md for integrated in-memory notification tests and emulator limitations.

V80: see README-V80.md for real Firestore Emulator test harness (not yet executed).


V81: see README-V81.md for forced-concurrency transaction tests and remaining emulator work.


V82: See README-V82.md for real Firestore emulator conflict test instructions.

Latest: V83 — see README-V83.md for role integration test coverage and limitations.

V84: see README-V84.md for Auth/Functions emulator security harness and limits.

## V85
See `README-V85.md` for the added gift-role matrix tests and execution limitations.

V86: see README-V86.md for authorized gift callable flow tests.


V87: see README-V87.md for the executable static security readiness audit and outstanding Firebase Emulator work.


## V88
See README-V88.md for live recipient ownership and revision read guard.

V89: see README-V89.md for gift projection get-only rule, explicit list denial, Flutter revision response fix and emulator scenario.


V90: See README-V90.md for bounded recipient gift inbox endpoint and testing limits.


## V94
See README-V94.md for optional live gift access guard.

V95: see README-V95.md for the injected recipient inbox entry and live-guard hardening.


## Latest: V99
See README-V99.md for explicit same-request retry and limitations.


## V134
See README-V134.md for server-side Firestore booking transaction adapter and limitations.
