# SAYH V104 — manager-only read-only gift recovery diagnostic

Adds App Check-protected `salonGiftRecoveryStatus` callable. Only the **current** authorized gift manager for the salon may read a narrow status projection: bookingId, workflowStatus, revision and requiresManualReview. Validates manager recorded on the gift *and* the live salon record, including giftsEnabled. Does not return recipient identity, phone, sender, prices, bank data, receipts or audit history. Performs no writes and cannot decide, reverse, approve or replay an old action. No periodic jobs or additional services.

This is a **backend foundation** for a future manager dashboard, not a complete interactive dashboard or resolution workflow. The manager must use an already-known bookingId. No client-side dashboard wired yet. Firebase Emulator and Flutter device tests remain outstanding. Local Node tests include contract and dependency-injected transaction checks; no deployment.
