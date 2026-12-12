# SAYH V79 — Gift notification integration contract tests

Added five Node.js in-memory integration tests combining the V77 dispatcher and V78 retry sweep: recipient reassignment and revision invalidation; retry after transient failure; reassignment during retry; disabled device token; notification payload privacy.

These tests use an in-memory Firestore contract double, **not** Firebase Emulator, actual FCM, or Flutter. They cannot establish transactional correctness under real concurrency or delivery guarantees.

## Required before release
1. Install Firebase CLI and Java, configure an isolated Firebase project.
2. Run existing emulator tests and add Firestore-trigger tests with actual emulator transactions.
3. Verify region `me-central2`, indexes, billing and scheduled task costs.
4. Verify recipient app re-fetches current gift state after tapping push.
5. Test changing recipient during FCM send; impossible to revoke a push already accepted by FCM.
