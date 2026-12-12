# SAYH V96 — Gift session race hardening

V96 protects two asynchronous user flows against logout/login while a network request is pending:

- Recipient gift action now captures the initiating Firebase Auth UID, checks it after the fresh preflight callable and after submitting the action, and avoids displaying a result from a different signed-in session.
- Inbox-to-detail navigation captures the initiating UID and does not open the detail route after the account changes.
- Existing V94/V95 listener continues to fail closed on cached snapshots, listener errors and app backgrounding, with no polling.

**Important limitations:** These Node tests are source-contract checks, not behavioral Flutter/widget tests. There is still a theoretical race between the final local UID check and network submission; the Cloud Function must enforce recipient authorization transactionally. Offline listeners do not guarantee instantaneous revocation, and already-visible screen content may persist until a new event/lifecycle transition. No Flutter SDK, Firebase CLI/emulator, real device, deployment, or billing test was run.

Next: execute emulator tests and Flutter analyzer/widget tests in an environment with the required SDKs, and test account-switch / offline / reassignment races end-to-end.
