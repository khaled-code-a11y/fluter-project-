# SAYH V76 — Gift amendment notification outbox

V75 salon gift reassignment/reschedule now writes a revision-bound, recipient-specific Firestore notification outbox record **in the same transaction** as the gift and recipient view. A Firebase Functions v2 Firestore trigger dispatches a minimal push only after checking current recipient, revision, salon and workflow state. Old-recipient and obsolete-revision events are skipped. No names, prices, bank account or phone numbers appear in push payloads.

## Limitations before deployment
- Firestore triggers are at-least-once; this simple dispatcher does **not** guarantee exactly-once delivery. Two concurrent triggers could send duplicates.
- A reassignment can race between the last verification and FCM delivery; client must re-fetch authoritative gift data and verify revision before opening. A device may briefly display a stale notification.
- Failed send attempts need a bounded retry / dead-letter policy and token cleanup.
- Ensure `privateDeviceTokens/{uid}` contains consented current FCM token and notification permission.
- Firebase Emulator and Flutter runtime tests are still required. No production deployment has occurred.
