# SAYH V78 — automatic gift notification retry sweep

- Added `functions/gift-notification-retry-v78.cjs`: bounded collection-group query for due `retry` records and expired `sending` leases, then invokes the existing V77 transaction-fenced dispatcher. At most 40 documents per query per run, with errors isolated per item.
- Added Firebase Functions v2 `onSchedule` every 5 minutes in `functions/index.cjs`, region `me-central2`, maxInstances 1.
- Added five local tests.

## Deployment prerequisites and limitations

- **Not deployed**. Enable billing and Cloud Scheduler, verify the selected Firebase region and deploy only after emulator testing. Cloud Scheduler and function invocations may have costs, despite low frequency.
- Firestore collection-group queries may require indexes for `(status, nextAttemptAt)` and `(status, leaseUntil)`; create indexes when prompted by Firebase.
- Five-minute sweeps are not immediate; V77 backoff is respected by the dispatcher.
- FCM is at-least-once: duplicate delivery remains possible after crash between FCM acceptance and Firestore acknowledgement. Recipient reassignment can race after the last server check. Client must re-fetch authoritative gift state.
- `sending` leases can expire during a slow FCM send; V77 fencing protects acknowledgement, not exactly-once delivery.
- This version doesn't introduce a new paid notification provider.
